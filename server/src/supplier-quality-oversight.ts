export const SUPPLIER_QUALITY_ACTIVE_STATUSES = ["open", "rework_required"] as const;
export const supplierQualityDueSoonThrough = (now: Date, days = 7): Date =>
  new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
export const supplierQualityDaysOverdue = (dueAt: Date | string, now: Date): number =>
  Math.max(0, Math.floor((now.getTime() - new Date(dueAt).getTime()) / 86_400_000));
export const isSupplierQualityOverdue = (status: string, dueAt: Date | string, now: Date): boolean =>
  (SUPPLIER_QUALITY_ACTIVE_STATUSES as readonly string[]).includes(status) &&
  new Date(dueAt).getTime() < now.getTime();
