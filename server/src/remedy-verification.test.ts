import {describe,expect,it} from "vitest";
import {calculateRemedyCloseoutCounts,canApproveCampaignCloseout,isRemedyReviewIndependent} from "./remedy-verification.js";
describe("M13 remedy verification and campaign closeout policy",()=>{
 it("reconciles eligible population into repair, verified, rejected, unresolved and follow-up buckets",()=>{
  expect(calculateRemedyCloseoutCounts(6,[
   {outcome:"verified",repairId:"r1"},{outcome:"rejected",repairId:"r2"},{outcome:"pending_review",repairId:"r3"},
   {outcome:"follow_up_required",repairId:"r4"},{outcome:"unresolved"},{outcome:"unresolved"}
  ])).toEqual({eligible:6,repairSubmitted:4,verified:1,rejected:1,unresolved:4,followUpRequired:1});
 });
 it("does not permit closeout with unresolved or follow-up cases without a documented exception",()=>{
  expect(canApproveCampaignCloseout({unresolved:0,followUpRequired:0},"")).toBe(true);
  expect(canApproveCampaignCloseout({unresolved:1,followUpRequired:0},"")).toBe(false);
  expect(canApproveCampaignCloseout({unresolved:0,followUpRequired:1},"")).toBe(false);
  expect(canApproveCampaignCloseout({unresolved:1,followUpRequired:1},"A documented exception with accountable owner and residual risk.")).toBe(true);
 });
 it("requires a reviewer different from the repair submitter",()=>{
  expect(isRemedyReviewIndependent("reviewer","submitter")).toBe(true);
  expect(isRemedyReviewIndependent("submitter","submitter")).toBe(false);
  expect(isRemedyReviewIndependent("reviewer",null)).toBe(true);
 });
});
