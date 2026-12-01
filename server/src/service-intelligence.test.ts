import {describe,expect,it} from "vitest";
import {scoreCampaignEffectiveness,scorePartnerPerformance} from "./service-intelligence.js";
describe("campaign effectiveness",()=>{
 it("weights available operational signals and reports partial coverage",()=>{
  expect(scoreCampaignEffectiveness({repairOrders:10,completedRepairs:8,claims:5,resolvedClaims:4,communicationDrafts:0,approvedOrQueuedCommunications:0})).toMatchObject({score:80,coverage:"partial"});
 });
 it("does not invent a score when no denominator exists",()=>{
  expect(scoreCampaignEffectiveness({repairOrders:0,completedRepairs:0,claims:0,resolvedClaims:0,communicationDrafts:0,approvedOrQueuedCommunications:0}).score).toBeNull();
 });
});
describe("service partner performance",()=>{
 it("penalizes rework and incorporates parts availability",()=>{
  const score=scorePartnerPerformance({repairs:10,completedRepairs:8,reopenedRepairs:2,claims:4,resolvedClaims:3,partsRecords:5,availableParts:4});
  expect(score).toMatchObject({score:79,coverage:"complete"});
 });
 it("returns no-data state when there are no operational records",()=>{
  expect(scorePartnerPerformance({repairs:0,completedRepairs:0,reopenedRepairs:0,claims:0,resolvedClaims:0,partsRecords:0,availableParts:0}).coverage).toBe("no_data");
 });
});
