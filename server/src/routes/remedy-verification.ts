import {createHmac,timingSafeEqual} from "node:crypto";
import {Router,type Request,type Response,type NextFunction} from "express";
import mongoose,{Schema} from "mongoose";
import {z} from "zod";
import {env} from "../config/env.js";
import {isSessionVersionCurrent} from "../session-version.js";
import {calculateRemedyCloseoutCounts,isRemedyReviewIndependent,canApproveCampaignCloseout} from "../remedy-verification.js";
type Role="owner"|"admin"|"recall_manager"|"warranty_manager"|"service_network_manager"|"analyst"|"viewer";
type AuthRequest=Request&{session?:{userId:string;organizationId:string;role:Role}};
const model=<T>(name:string,schema:Schema<T>)=>(mongoose.models[name] as mongoose.Model<T>|undefined)||mongoose.model<T>(name,schema);
const User=model("AutoRecallUser",new Schema({organizationId:Schema.Types.ObjectId,role:String,active:Boolean,sessionVersion:{type:Number,default:0,min:0}}));
const Campaign=model("AutoRecallCampaign",new Schema({organizationId:Schema.Types.ObjectId,campaignCode:String,defectId:Schema.Types.ObjectId,title:String,status:String,markets:[String],modelYears:[Number]}));
const Defect=model("AutoRecallDefect",new Schema({organizationId:Schema.Types.ObjectId,affectedMake:String,affectedModel:String,modelYears:[Number],markets:[String]}));
const Vehicle=model("AutoRecallVehicleRecord",new Schema({organizationId:Schema.Types.ObjectId,vin:String,make:String,model:String,modelYear:Number,market:String,status:String}));
const Remedy=model("AutoRecallRecallRemedy",new Schema({organizationId:Schema.Types.ObjectId,campaignId:Schema.Types.ObjectId,vehicleId:Schema.Types.ObjectId,remedyCode:String,status:String,repairId:Schema.Types.ObjectId,repairOrder:String,createdBy:Schema.Types.ObjectId,verifiedBy:Schema.Types.ObjectId}));
const Repair=model("AutoRecallRepair",new Schema({organizationId:Schema.Types.ObjectId,vehicleId:Schema.Types.ObjectId,campaignId:Schema.Types.ObjectId,repairOrder:String,status:String,evidence:[{kind:String,reference:String,description:String}]}));
const Audit=model("AutoRecallAudit",new Schema({organizationId:{type:Schema.Types.ObjectId,required:true,immutable:true,index:true},actorId:{type:Schema.Types.ObjectId,required:true,immutable:true},action:{type:String,required:true,immutable:true},resourceType:{type:String,required:true,immutable:true},resourceId:{type:Schema.Types.ObjectId,required:true,immutable:true},details:{type:Schema.Types.Mixed,immutable:true},at:{type:Date,required:true,immutable:true}},{versionKey:false}));
const fail=(res:Response,status:number,code:string,message:string)=>res.status(status).json({error:{code,message}});
const asyncRoute=(fn:(req:AuthRequest,res:Response,next:NextFunction)=>Promise<unknown>)=>(req:Request,res:Response,next:NextFunction)=>{void fn(req as AuthRequest,res,next).catch(next);};
const inTransaction=async<T>(work:(session:mongoose.ClientSession)=>Promise<T>):Promise<T>=>{const session=await mongoose.startSession();try{return await session.withTransaction(()=>work(session)) as T;}finally{await session.endSession();}};
const authenticate=asyncRoute(async(req,res,next)=>{const raw=req.header("authorization")?.replace(/^Bearer\\s+/i,"");if(!raw)return fail(res,401,"UNAUTHENTICATED","Sign in is required");const [payload,signature]=raw.split(".");if(!payload||!signature)return fail(res,401,"INVALID_TOKEN","Access token is invalid");const expected=createHmac("sha256",env.JWT_SECRET).update(payload).digest(),actual=Buffer.from(signature,"base64url");if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return fail(res,401,"INVALID_TOKEN","Access token is invalid");let claims:{sub:string;exp:number;ver?:number};try{claims=JSON.parse(Buffer.from(payload,"base64url").toString()) as {sub:string;exp:number};}catch{return fail(res,401,"INVALID_TOKEN","Access token is invalid");}if(!claims.sub||!Number.isFinite(claims.exp)||claims.exp<Date.now())return fail(res,401,"TOKEN_EXPIRED","Access token has expired");const u=await User.findOne({_id:claims.sub,active:true}).select("organizationId role sessionVersion");if(!u||!isSessionVersionCurrent(claims.ver,u.sessionVersion)||!["owner","admin","recall_manager","warranty_manager","service_network_manager","analyst","viewer"].includes(u.role))return fail(res,401,"SESSION_REVOKED","Account unavailable");req.session={userId:String(u._id),organizationId:String(u.organizationId),role:u.role as Role};next();});
const permit=(...roles:Role[])=>(req:AuthRequest,res:Response,next:NextFunction)=>req.session&&roles.includes(req.session.role)?next():fail(res,403,"FORBIDDEN","Role cannot perform this action");
const oid=(value:string)=>mongoose.isValidObjectId(value);
const param=(value:string|string[]|undefined)=>Array.isArray(value)?(value[0]??""):(value??"");
const RemedyVerification=model("AutoRecallRemedyVerification",new Schema({
 organizationId:{type:Schema.Types.ObjectId,required:true,immutable:true},campaignId:{type:Schema.Types.ObjectId,required:true,immutable:true},campaignCode:{type:String,required:true,immutable:true},
 vehicleId:{type:Schema.Types.ObjectId,required:true,immutable:true},vinMasked:{type:String,required:true,immutable:true},remedyId:{type:Schema.Types.ObjectId,default:null,immutable:true},remedyCode:{type:String,default:"",immutable:true},repairId:{type:Schema.Types.ObjectId,default:null,immutable:true},repairOrder:{type:String,default:"",immutable:true},
 repairStatus:{type:String,default:"",immutable:true},repairEvidence:{type:[Schema.Types.Mixed],default:[],immutable:true},sourceUpdatedAt:{type:Date,default:null,immutable:true},submittedBy:{type:Schema.Types.ObjectId,default:null,immutable:true},
 outcome:{type:String,enum:["unresolved","pending_review","verified","rejected","follow_up_required"],required:true},decisionReason:{type:String,default:""},reviewedBy:{type:Schema.Types.ObjectId,default:null},reviewedAt:{type:Date,default:null},caseVersion:{type:Number,default:1}
},{timestamps:true}).index({organizationId:1,campaignId:1,vehicleId:1},{unique:true}).index({organizationId:1,campaignId:1,outcome:1,createdAt:-1}));
const CampaignReconciliation=model("AutoRecallCampaignReconciliation",new Schema({
 organizationId:{type:Schema.Types.ObjectId,required:true,immutable:true},campaignId:{type:Schema.Types.ObjectId,required:true,immutable:true},campaignCode:{type:String,required:true,immutable:true},snapshotVersion:{type:Number,required:true,immutable:true},
 eligible:{type:Number,required:true},repairSubmitted:{type:Number,required:true},verified:{type:Number,required:true},rejected:{type:Number,required:true},unresolved:{type:Number,required:true},followUpRequired:{type:Number,required:true},excluded:{type:Number,required:true},excludedReasons:{type:[Schema.Types.Mixed],default:[]},
 createdBy:{type:Schema.Types.ObjectId,required:true,immutable:true},createdAt:{type:Date,required:true,immutable:true}
},{versionKey:false}).index({organizationId:1,campaignId:1,snapshotVersion:1},{unique:true}).index({organizationId:1,campaignId:1,createdAt:-1}));
const CampaignCloseout=model("AutoRecallCampaignCloseout",new Schema({
 organizationId:{type:Schema.Types.ObjectId,required:true,immutable:true},campaignId:{type:Schema.Types.ObjectId,required:true,immutable:true},campaignCode:{type:String,required:true,immutable:true},reconciliationId:{type:Schema.Types.ObjectId,required:true,immutable:true},status:{type:String,enum:["approved"],required:true},exceptionApproved:{type:Boolean,default:false,immutable:true},exceptionReason:{type:String,default:"",immutable:true},approvedBy:{type:Schema.Types.ObjectId,required:true,immutable:true},approvedAt:{type:Date,required:true,immutable:true}
},{versionKey:false}).index({organizationId:1,campaignId:1},{unique:true}));
const router=Router();router.use(authenticate);
const snapshot=async(orgId:string,campaignId:string,session?:mongoose.ClientSession)=>{
 const campaign=await Campaign.findOne({_id:campaignId,organizationId:orgId,status:"active"}).session(session??null);if(!campaign)return {error:"ACTIVE_CAMPAIGN_NOT_FOUND" as const};
 const defect=await Defect.findOne({_id:campaign.defectId,organizationId:orgId}).session(session??null);if(!defect)return {error:"CAMPAIGN_DEFECT_NOT_FOUND" as const};
 const years=campaign.modelYears?.length?campaign.modelYears:defect.modelYears??[],markets=campaign.markets?.length?campaign.markets:defect.markets??[];
 const filter:Record<string,unknown>={organizationId:orgId,make:defect.affectedMake,model:defect.affectedModel};
 if(years.length)filter.modelYear={$in:years};if(markets.length)filter.market={$in:markets};
 const vehicles=await Vehicle.find(filter).session(session??null).select("_id vin status").sort({_id:1}).limit(10001).lean();
 if(vehicles.length>10000)return {error:"TARGET_POPULATION_TOO_LARGE" as const};
 const eligible=vehicles.filter(v=>v.status==="active"),excluded=vehicles.filter(v=>v.status!=="active");
 const remedies=await Remedy.find({organizationId:orgId,campaignId,vehicleId:{$in:eligible.map(v=>v._id)}}).session(session??null).sort({createdAt:-1}).lean();
 const remedyByVehicle=new Map<string,typeof remedies[number]>();for(const item of remedies)if(!remedyByVehicle.has(String(item.vehicleId)))remedyByVehicle.set(String(item.vehicleId),item);
 const repairIds=remedies.map(r=>r.repairId).filter(Boolean);
 const repairs=await Repair.find({organizationId:orgId,_id:{$in:repairIds},campaignId,vehicleId:{$in:eligible.map(v=>v._id)}}).session(session??null).lean();
 const repairById=new Map(repairs.map(r=>[String(r._id),r]));
 const excludedReasons=[{reason:"vehicle_not_active",count:excluded.length}].filter(x=>x.count>0);
 return {campaign,vehicles,eligible,excludedReasons,remedyByVehicle,repairById};
};
router.get("/campaigns/:id/remedy-verification/reconciliation",asyncRoute(async(req,res)=>{
 if(!oid(param(req.params.id)))return fail(res,400,"INVALID_ID","Campaign id is invalid");
 const data=await snapshot(req.session!.organizationId,param(req.params.id));if("error"in data){const code=data.error??"RECONCILIATION_FAILED";return fail(res,code==="ACTIVE_CAMPAIGN_NOT_FOUND"?404:409,code,code==="TARGET_POPULATION_TOO_LARGE"?"Target population exceeds the 10,000 VIN reconciliation limit":"Active campaign or confirmed defect not found");}
 const cases=await RemedyVerification.find({organizationId:req.session!.organizationId,campaignId:param(req.params.id)}).lean();
 const counts=calculateRemedyCloseoutCounts(data.eligible.length,cases as unknown as Array<{outcome?:string;repairId?:unknown}>);
 const {repairSubmitted,verified,rejected,unresolved,followUpRequired}=counts;
 res.json({data:{campaignCode:data.campaign.campaignCode,eligible:data.eligible.length,repairSubmitted,verified,rejected,unresolved,followUpRequired,excluded:data.excludedReasons.reduce((n,x)=>n+x.count,0),excludedReasons:data.excludedReasons,caseCoverage:cases.length}});
}));
router.post("/campaigns/:id/remedy-verification/reconcile",permit("owner","admin","recall_manager"),asyncRoute(async(req,res)=>{
 if(!oid(param(req.params.id)))return fail(res,400,"INVALID_ID","Campaign id is invalid");
 const data=await snapshot(req.session!.organizationId,param(req.params.id));if("error"in data){const code=data.error??"RECONCILIATION_FAILED";return fail(res,code==="ACTIVE_CAMPAIGN_NOT_FOUND"?404:409,code,code==="TARGET_POPULATION_TOO_LARGE"?"Target population exceeds the 10,000 VIN reconciliation limit":"Active campaign or confirmed defect not found");}
 const result=await inTransaction(async session=>{
  const current=await snapshot(req.session!.organizationId,param(req.params.id),session);if("error" in current)return {error:current.error};
  let createdCases=0;
  for(const vehicle of current.eligible){
   const existing=await RemedyVerification.findOne({organizationId:req.session!.organizationId,campaignId:param(req.params.id),vehicleId:vehicle._id}).session(session);if(existing)continue;
   const remedy=current.remedyByVehicle.get(String(vehicle._id));
   const repair=remedy?.repairId?current.repairById.get(String(remedy.repairId)):undefined;
   const evidence=repair?.evidence??[];
   const ready=!!remedy&&["repair_submitted","verified"].includes(remedy.status)&&!!repair&&repair.status==="completed"&&evidence.length>0;
   const outcome=ready?"pending_review":"unresolved";
   await RemedyVerification.create([{organizationId:req.session!.organizationId,campaignId:param(req.params.id),campaignCode:current.campaign.campaignCode,vehicleId:vehicle._id,vinMasked:"•••••••••••"+String(vehicle.vin).slice(-6),remedyId:remedy?._id??null,remedyCode:remedy?.remedyCode??"",repairId:repair?._id??null,repairOrder:repair?.repairOrder??"",repairStatus:repair?.status??"",repairEvidence:evidence,sourceUpdatedAt:repair?.updatedAt??null,submittedBy:remedy?.createdBy??null,outcome}],{session});createdCases++;
  }
  const cases=await RemedyVerification.find({organizationId:req.session!.organizationId,campaignId:param(req.params.id)}).session(session).lean();
  const counts={...calculateRemedyCloseoutCounts(current.eligible.length,cases as unknown as Array<{outcome?:string;repairId?:unknown}>),excluded:current.excludedReasons.reduce((n,x)=>n+x.count,0)};
  const previous=await CampaignReconciliation.findOne({organizationId:req.session!.organizationId,campaignId:param(req.params.id)}).session(session).sort({snapshotVersion:-1}).select("snapshotVersion");
  const [reconciliation]=await CampaignReconciliation.create([{organizationId:req.session!.organizationId,campaignId:param(req.params.id),campaignCode:current.campaign.campaignCode,snapshotVersion:(previous?.snapshotVersion??0)+1,...counts,excludedReasons:current.excludedReasons,createdBy:req.session!.userId,createdAt:new Date()}],{session});
  await Audit.create([{organizationId:req.session!.organizationId,actorId:req.session!.userId,action:"campaign.remedy_reconciled",resourceType:"campaign_reconciliation",resourceId:reconciliation._id,details:{campaignCode:current.campaign.campaignCode,...counts,snapshotVersion:reconciliation.snapshotVersion},at:new Date()}],{session});
  return {reconciliation,createdCases};
 });
 if("error" in result){const code=result.error??"RECONCILIATION_FAILED";return fail(res,code==="ACTIVE_CAMPAIGN_NOT_FOUND"?404:409,code,"Campaign or confirmed defect changed during reconciliation; retry with a fresh snapshot");}
 const {reconciliation,createdCases}=result;
 res.status(201).json({data:reconciliation,createdCases});
}));
router.get("/campaigns/:id/remedy-verification/cases",asyncRoute(async(req,res)=>{
 if(!oid(param(req.params.id)))return fail(res,400,"INVALID_ID","Campaign id is invalid");
 const p=z.object({outcome:z.enum(["unresolved","pending_review","verified","rejected","follow_up_required"]).optional(),page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(100).default(25)}).strict().safeParse(req.query);if(!p.success)return fail(res,400,"VALIDATION_ERROR","Invalid filters");
 const f:Record<string,unknown>={organizationId:req.session!.organizationId,campaignId:param(req.params.id)};if(p.data.outcome)f.outcome=p.data.outcome;
 const [rows,total]=await Promise.all([RemedyVerification.find(f).sort({createdAt:-1,_id:1}).skip((p.data.page-1)*p.data.limit).limit(p.data.limit).lean(),RemedyVerification.countDocuments(f)]);
 res.json({data:rows,meta:{page:p.data.page,limit:p.data.limit,total,pages:Math.ceil(total/p.data.limit)}});
}));
router.patch("/remedy-verification/:id/decision",permit("owner","admin","recall_manager"),asyncRoute(async(req,res)=>{
 if(!oid(param(req.params.id)))return fail(res,400,"INVALID_ID","Verification case id is invalid");
 const p=z.object({decision:z.enum(["verified","rejected","follow_up_required"]),reason:z.string().trim().min(12).max(1000),expectedVersion:z.coerce.number().int().min(1)}).strict().safeParse(req.body);if(!p.success)return fail(res,400,"VALIDATION_ERROR","Decision, reason and expected version are required");
 const result=await inTransaction(async session=>{
  const item=await RemedyVerification.findOne({_id:param(req.params.id),organizationId:req.session!.organizationId}).session(session);if(!item)return {error:"NOT_FOUND" as const};
  if(item.outcome!=="pending_review")return {error:"INVALID_TRANSITION" as const};
  if(!isRemedyReviewIndependent(req.session!.userId,item.submittedBy?String(item.submittedBy):null))return {error:"INDEPENDENT_REVIEW_REQUIRED" as const};
  const [remedy,repair]=await Promise.all([Remedy.findOne({_id:item.remedyId,organizationId:req.session!.organizationId,campaignId:item.campaignId,vehicleId:item.vehicleId}).session(session),Repair.findOne({_id:item.repairId,organizationId:req.session!.organizationId,campaignId:item.campaignId,vehicleId:item.vehicleId}).session(session)]);
  if(!remedy||!repair||repair.status!=="completed"||repair.repairOrder!==item.repairOrder||JSON.stringify(repair.evidence??[])!==JSON.stringify(item.repairEvidence)||new Date(repair.updatedAt).getTime()!==new Date(item.sourceUpdatedAt??0).getTime())return {error:"SOURCE_CHANGED" as const};
  const updated=await RemedyVerification.findOneAndUpdate({_id:item._id,organizationId:req.session!.organizationId,outcome:"pending_review",caseVersion:p.data.expectedVersion},{$set:{outcome:p.data.decision,decisionReason:p.data.reason,reviewedBy:req.session!.userId,reviewedAt:new Date()},$inc:{caseVersion:1}},{new:true,runValidators:true,session});
  if(!updated)return {error:"CONCURRENT_DECISION" as const};
  await Audit.create([{organizationId:req.session!.organizationId,actorId:req.session!.userId,action:"remedy.verification_"+p.data.decision,resourceType:"remedy_verification",resourceId:updated._id,details:{campaignCode:item.campaignCode,repairOrder:item.repairOrder,reason:p.data.reason,caseVersion:updated.caseVersion},at:new Date()}],{session});
  return {updated};
 });
 if("error" in result){const errors={NOT_FOUND:[404,"NOT_FOUND","Verification case not found"],INVALID_TRANSITION:[409,"INVALID_TRANSITION","Only pending verification cases can be decided"],INDEPENDENT_REVIEW_REQUIRED:[403,"INDEPENDENT_REVIEW_REQUIRED","Repair submitter cannot verify their own remedy"],SOURCE_CHANGED:[409,"SOURCE_CHANGED","Repair or evidence changed after reconciliation; create a fresh snapshot"],CONCURRENT_DECISION:[409,"CONCURRENT_DECISION","Another reviewer changed this case; refresh and retry"]} as const;const [status,code,message]=errors[result.error as keyof typeof errors]??[409,"RECONCILIATION_FAILED","The operation could not be completed; retry after refreshing the record"];return fail(res,status,code,message);}
 const updated=result.updated;
 res.json({data:updated});
}));
router.post("/campaigns/:id/closeout/approve",permit("owner","admin","recall_manager"),asyncRoute(async(req,res)=>{
 if(!oid(param(req.params.id)))return fail(res,400,"INVALID_ID","Campaign id is invalid");
 const p=z.object({exceptionReason:z.string().trim().max(1500).optional()}).strict().safeParse(req.body);if(!p.success)return fail(res,400,"VALIDATION_ERROR","Invalid closeout request");
 const result=await inTransaction(async session=>{
  const campaign=await Campaign.findOne({_id:param(req.params.id),organizationId:req.session!.organizationId,status:"active"}).session(session);if(!campaign)return {error:"ACTIVE_CAMPAIGN_NOT_FOUND" as const};
  const latest=await CampaignReconciliation.findOne({organizationId:req.session!.organizationId,campaignId:campaign._id}).session(session).sort({snapshotVersion:-1});if(!latest)return {error:"RECONCILIATION_REQUIRED" as const};
  const cases=await RemedyVerification.find({organizationId:req.session!.organizationId,campaignId:campaign._id}).session(session).lean();
  const counts=calculateRemedyCloseoutCounts(latest.eligible,cases as unknown as Array<{outcome?:string;repairId?:unknown}>);
  const {verified,rejected,unresolved,followUpRequired:followUp}=counts;
  const exceptionReason=p.data.exceptionReason??"",exceptionRequired=unresolved>0||followUp>0;
  if(exceptionRequired&&!["owner","admin"].includes(req.session!.role))return {error:"CLOSEOUT_EXCEPTION_ROLE_REQUIRED" as const};
  if(!canApproveCampaignCloseout({unresolved,followUpRequired:followUp},exceptionReason))return {error:"CLOSEOUT_BLOCKED" as const};
  const fresh=await snapshot(req.session!.organizationId,String(campaign._id),session);if("error"in fresh)return {error:"POPULATION_CHANGED" as const};
  if(fresh.eligible.length!==latest.eligible)return {error:"POPULATION_CHANGED" as const};
  const verifiedCases=cases.filter(x=>x.outcome==="verified");
  for(const verification of verifiedCases){const repair=await Repair.findOne({_id:verification.repairId,organizationId:req.session!.organizationId,campaignId:campaign._id,vehicleId:verification.vehicleId}).session(session);if(!repair||repair.status!=="completed"||repair.repairOrder!==verification.repairOrder||JSON.stringify(repair.evidence??[])!==JSON.stringify(verification.repairEvidence)||new Date(repair.updatedAt).getTime()!==new Date(verification.sourceUpdatedAt??0).getTime())return {error:"VERIFIED_SOURCE_CHANGED" as const};}
  const item=await CampaignCloseout.findOneAndUpdate({organizationId:req.session!.organizationId,campaignId:campaign._id},{$set:{campaignCode:campaign.campaignCode,reconciliationId:latest._id,status:"approved",exceptionApproved:exceptionRequired,exceptionReason,approvedBy:req.session!.userId,approvedAt:new Date()}},{upsert:true,new:true,runValidators:true,setDefaultsOnInsert:true,session});
  await Audit.create([{organizationId:req.session!.organizationId,actorId:req.session!.userId,action:"campaign.closeout_approved",resourceType:"campaign_closeout",resourceId:item._id,details:{campaignCode:campaign.campaignCode,reconciliationId:latest._id,verified,rejected,unresolved,followUp,exceptionApproved:exceptionRequired,exceptionReason},at:new Date()}],{session});
  return {item,counts:{verified,rejected,unresolved,followUpRequired:followUp}};
 });
 if("error" in result){const errors={ACTIVE_CAMPAIGN_NOT_FOUND:[404,"ACTIVE_CAMPAIGN_NOT_FOUND","Active campaign not found"],RECONCILIATION_REQUIRED:[409,"RECONCILIATION_REQUIRED","Run a campaign reconciliation before closeout"],CLOSEOUT_EXCEPTION_ROLE_REQUIRED:[403,"CLOSEOUT_EXCEPTION_ROLE_REQUIRED","Only organization owners or admins may approve an exception closeout"],CLOSEOUT_BLOCKED:[409,"CLOSEOUT_BLOCKED","Unresolved or follow-up-required cases remain; an authorized documented exception of at least 40 characters is required"],POPULATION_CHANGED:[409,"POPULATION_CHANGED","Campaign target population changed; run a new reconciliation"],VERIFIED_SOURCE_CHANGED:[409,"VERIFIED_SOURCE_CHANGED","A verified repair or evidence record changed; rerun reconciliation and review"]} as const;const [status,code,message]=errors[result.error as keyof typeof errors]??[409,"CLOSEOUT_FAILED","Campaign closeout could not be completed; retry after refreshing"];return fail(res,status,code,message);}
 const {item,counts}=result;const {verified,rejected,unresolved,followUpRequired:followUp}=counts;
 res.json({data:item,counts:{verified,rejected,unresolved,followUpRequired:followUp}});
}));
export const remedyVerificationRouter=router;
