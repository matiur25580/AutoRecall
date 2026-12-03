import { describe, expect, it } from "vitest";
import { isSupplierQualityOverdue, supplierQualityDaysOverdue, supplierQualityDueSoonThrough } from "./supplier-quality-oversight.js";

describe("AutoRecall M12 supplier quality oversight calculations", () => {
  const now = new Date("2026-12-03T12:00:00.000Z");
  it("uses a fixed seven-day due-soon horizon", () => {
    expect(supplierQualityDueSoonThrough(now).toISOString()).toBe("2026-12-10T12:00:00.000Z");
  });
  it("counts overdue whole days without negative values", () => {
    expect(supplierQualityDaysOverdue("2026-12-01T11:00:00.000Z", now)).toBe(2);
    expect(supplierQualityDaysOverdue("2026-12-03T13:00:00.000Z", now)).toBe(0);
  });
  it("only treats open and rework-required cases past due as overdue", () => {
    expect(isSupplierQualityOverdue("open", "2026-12-02T12:00:00.000Z", now)).toBe(true);
    expect(isSupplierQualityOverdue("rework_required", "2026-12-02T12:00:00.000Z", now)).toBe(true);
    expect(isSupplierQualityOverdue("response_submitted", "2026-12-02T12:00:00.000Z", now)).toBe(false);
    expect(isSupplierQualityOverdue("closed", "2026-12-02T12:00:00.000Z", now)).toBe(false);
  });
});
