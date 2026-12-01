export type CampaignSignals={repairOrders:number;completedRepairs:number;claims:number;resolvedClaims:number;communicationDrafts:number;approvedOrQueuedCommunications:number};
export function scoreCampaignEffectiveness(input:CampaignSignals){
 const components=[
  {key:"repairCompletion",weight:50,total:input.repairOrders,done:input.completedRepairs},
  {key:"claimResolution",weight:30,total:input.claims,done:input.resolvedClaims},
  {key:"communicationReadiness",weight:20,total:input.communicationDrafts,done:input.approvedOrQueuedCommunications}
 ].filter(x=>x.total>0);
 if(!components.length)return {score:null,coverage:"no_data",components:[] as Array<{key:string;rate:number;weight:number;contribution:number}>};
 const weight=components.reduce((n,x)=>n+x.weight,0);
 const scored=components.map(x=>{const rate=Math.round(Math.max(0,Math.min(x.total,x.done))/x.total*100);return {key:x.key,rate,weight:x.weight,contribution:Math.round(rate*x.weight/weight)};});
 const score=scored.reduce((n,x)=>n+x.contribution,0);
 return {score,coverage:components.length===3?"complete" as const:"partial" as const,components:scored};
}
export type PartnerSignals={repairs:number;completedRepairs:number;reopenedRepairs:number;claims:number;resolvedClaims:number;partsRecords:number;availableParts:number};
export function scorePartnerPerformance(input:PartnerSignals){
 const components=[
  {key:"repairCompletion",weight:50,total:input.repairs,done:input.completedRepairs},
  {key:"claimResolution",weight:25,total:input.claims,done:input.resolvedClaims},
  {key:"firstTimeQuality",weight:15,total:input.repairs,done:Math.max(0,input.repairs-input.reopenedRepairs)},
  {key:"partsAvailability",weight:10,total:input.partsRecords,done:input.availableParts}
 ].filter(x=>x.total>0);
 if(!components.length)return {score:null,coverage:"no_data",components:[] as Array<{key:string;rate:number;weight:number;contribution:number}>};
 const weight=components.reduce((n,x)=>n+x.weight,0);
 const scored=components.map(x=>{const rate=Math.round(Math.max(0,Math.min(x.total,x.done))/x.total*100);return {key:x.key,rate,weight:x.weight,contribution:Math.round(rate*x.weight/weight)};});
 return {score:scored.reduce((n,x)=>n+x.contribution,0),coverage:components.length===4?"complete" as const:"partial" as const,components:scored};
}
