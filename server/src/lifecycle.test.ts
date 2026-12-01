import { describe, expect, it } from "vitest";
import { availablePartQuantity, isCampaignTransitionAllowed, isValidVin } from "./routes/lifecycle.js";

describe("AutoRecall M3/M4 domain invariants", () => {
 it("validates VINs using the 17-character ISO 3779 alphabet (excluding I, O and Q)", () => {
  expect(isValidVin("1HGCM82633A004352")).toBe(true);
  expect(isValidVin("1HGCM82633A00435I")).toBe(false);
  expect(isValidVin("SHORT")).toBe(false);
 });
 it("requires approval before recall campaign activation and prevents terminal-state reopening", () => {
  expect(isCampaignTransitionAllowed("draft", "approved")).toBe(true);
  expect(isCampaignTransitionAllowed("approved", "active")).toBe(true);
  expect(isCampaignTransitionAllowed("draft", "active")).toBe(false);
  expect(isCampaignTransitionAllowed("completed", "active")).toBe(false);
 });
 it("calculates unreserved parts stock without allowing negative availability", () => {
  expect(availablePartQuantity(12, 5)).toBe(7);
  expect(availablePartQuantity(3, 9)).toBe(0);
 });
});
