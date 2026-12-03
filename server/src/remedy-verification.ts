export type RemedyOutcome="unresolved"|"pending_review"|"verified"|"rejected"|"follow_up_required";
export type CloseoutCase={outcome:RemedyOutcome;repairId?:unknown};
export const calculateRemedyCloseoutCounts=(eligible:number,cases:Array<{outcome?:string;repairId?:unknown}>)=>{
 const verified=cases.filter(item=>item.outcome==="verified").length;
 const rejected=cases.filter(item=>item.outcome==="rejected").length;
 const followUpRequired=cases.filter(item=>item.outcome==="follow_up_required").length;
 return {eligible,repairSubmitted:cases.filter(item=>Boolean(item.repairId)).length,verified,rejected,unresolved:Math.max(0,eligible-verified-rejected-followUpRequired),followUpRequired};
};
export const isRemedyReviewIndependent=(reviewerId:string,submitterId:string|null|undefined)=>!submitterId||reviewerId!==submitterId;
export const canApproveCampaignCloseout=(counts:{unresolved:number;followUpRequired:number},exceptionReason:string)=>counts.unresolved===0&&counts.followUpRequired===0||exceptionReason.trim().length>=40;
