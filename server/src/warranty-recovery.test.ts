import { describe, expect, it } from "vitest";
import { isValidRecoveryApproval, nextRecoveryStatusAfterReceipt } from "./routes/warranty-recovery.js";

describe("AutoRecall M7/M8 warranty recovery invariants", () => {
  it("caps approved recovery at the paid claim amount requested", () => {
    expect(isValidRecoveryApproval(900, 900)).toBe(true);
    expect(isValidRecoveryApproval(900, 901)).toBe(false);
    expect(isValidRecoveryApproval(900, 0)).toBe(false);
    expect(isValidRecoveryApproval(900, Number.NaN)).toBe(false);
  });
  it("tracks partial and final receipts without over-recovery", () => {
    expect(nextRecoveryStatusAfterReceipt(500, 0, 200)).toBe("partially_recovered");
    expect(nextRecoveryStatusAfterReceipt(500, 200, 300)).toBe("recovered");
    expect(nextRecoveryStatusAfterReceipt(500, 200, 301)).toBeNull();
    expect(nextRecoveryStatusAfterReceipt(500, 0, 0)).toBeNull();
  });
});
