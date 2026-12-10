import { createHmac, timingSafeEqual } from "node:crypto";
import { Router, type Request, type Response, type NextFunction } from "express";
import mongoose, { Schema } from "mongoose";
import { z } from "zod";
import { env } from "../config/env.js";
import { isSessionVersionCurrent } from "../session-version.js";

type Role = "owner" | "admin" | "recall_manager" | "warranty_manager" | "service_network_manager" | "analyst" | "viewer";
type Session = { userId: string; organizationId: string; role: Role };
type AuthRequest = Request & { session?: Session };
const model = <T>(name: string, schema: Schema<T>) => (mongoose.models[name] as mongoose.Model<T> | undefined) || mongoose.model<T>(name, schema);
const Recovery = model("AutoRecallWarrantyRecovery", new Schema({
  organizationId: { type: Schema.Types.ObjectId, required: true, immutable: true, index: true },
  recoveryCode: { type: String, required: true, uppercase: true, trim: true },
  claimId: { type: Schema.Types.ObjectId, required: true, immutable: true },
  partnerId: { type: Schema.Types.ObjectId, required: true, immutable: true },
  counterparty: { type: String, required: true, trim: true, maxlength: 160 },
  basis: { type: String, enum: ["manufacturer_warranty", "supplier_recovery", "goodwill_contribution", "other"], required: true },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  currency: { type: String, required: true, uppercase: true, minlength: 3, maxlength: 3 },
  requestedAmount: { type: Number, required: true, min: 0 },
  approvedAmount: { type: Number, default: 0, min: 0 },
  recoveredAmount: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ["submitted", "under_review", "approved", "rejected", "partially_recovered", "recovered"], default: "submitted" },
  decisionReason: { type: String, default: "" },
  reviewedBy: { type: Schema.Types.ObjectId },
  reviewedAt: { type: Date },
  lastRecoveredAt: { type: Date },
  evidence: [{ kind: { type: String, enum: ["invoice_reference", "credit_note_reference", "correspondence_reference", "other_reference"], required: true }, reference: { type: String, required: true, maxlength: 500 }, description: { type: String, maxlength: 300, default: "" } }]
}, { timestamps: true }).index({ organizationId: 1, recoveryCode: 1 }, { unique: true }).index({ organizationId: 1, status: 1, createdAt: -1 }).index({ organizationId: 1, claimId: 1 }, { unique: true }));
const RecoveryEvent = model("AutoRecallWarrantyRecoveryEvent", new Schema({
  organizationId: { type: Schema.Types.ObjectId, required: true, immutable: true, index: true },
  recoveryId: { type: Schema.Types.ObjectId, required: true, immutable: true, index: true },
  actorId: { type: Schema.Types.ObjectId, required: true, immutable: true },
  eventType: { type: String, required: true, immutable: true },
  fromStatus: { type: String, immutable: true },
  toStatus: { type: String, immutable: true },
  amount: { type: Number, immutable: true },
  reason: { type: String, required: true, immutable: true },
  at: { type: Date, default: Date.now, immutable: true }
}, { versionKey: false }));
const Claim = mongoose.models.AutoRecallWarrantyClaim as mongoose.Model<any> | undefined;
const Partner = mongoose.models.AutoRecallPartner as mongoose.Model<any> | undefined;
const Audit = mongoose.models.AutoRecallAudit as mongoose.Model<any> | undefined;
const fail = (res: Response, status: number, code: string, message: string) => res.status(status).json({ error: { code, message } });
const asyncRoute = (fn: (req: AuthRequest, res: Response, next: NextFunction) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => { void fn(req as AuthRequest, res, next).catch(next); };
const authenticate = asyncRoute(async (req, res, next) => {
  const raw = req.header("authorization")?.replace(/^Bearer\\s+/i, "");
  if (!raw) return fail(res, 401, "UNAUTHENTICATED", "Sign in is required");
  const [payload, signature] = raw.split(".");
  if (!payload || !signature) return fail(res, 401, "INVALID_TOKEN", "Access token is invalid");
  const expected = createHmac("sha256", env.JWT_SECRET).update(payload).digest();
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return fail(res, 401, "INVALID_TOKEN", "Access token is invalid");
  let claims: { sub: string; exp: number; ver?: number };
  try { claims = JSON.parse(Buffer.from(payload, "base64url").toString()) as { sub: string; exp: number }; }
  catch { return fail(res, 401, "INVALID_TOKEN", "Access token is invalid"); }
  if (!claims.sub || !Number.isFinite(claims.exp) || claims.exp < Date.now()) return fail(res, 401, "TOKEN_EXPIRED", "Access token has expired");
  const user = await mongoose.model("AutoRecallUser").findOne({ _id: claims.sub, active: true }).select("organizationId role sessionVersion");
  if (!user || !isSessionVersionCurrent(claims.ver, user.sessionVersion) || !["owner", "admin", "recall_manager", "warranty_manager", "service_network_manager", "analyst", "viewer"].includes(user.role)) return fail(res, 401, "SESSION_REVOKED", "Account is inactive or unavailable");
  req.session = { userId: String(user._id), organizationId: String(user.organizationId), role: user.role as Role };
  next();
});
const permit = (...roles: Role[]) => (req: AuthRequest, res: Response, next: NextFunction) => req.session && roles.includes(req.session.role) ? next() : fail(res, 403, "FORBIDDEN", "Your role cannot perform this action");
const oid = (value: string) => mongoose.isValidObjectId(value);
const routeParam = (value: string | string[] | undefined) => Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
const event = async (req: AuthRequest, recoveryId: mongoose.Types.ObjectId, eventType: string, fromStatus: string | undefined, toStatus: string, reason: string, amount?: number) => {
  await RecoveryEvent.create({ organizationId: req.session!.organizationId, recoveryId, actorId: req.session!.userId, eventType, fromStatus, toStatus, reason, amount });
  if (Audit) await Audit.create({ organizationId: req.session!.organizationId, actorId: req.session!.userId, action: "warranty_recovery." + eventType, resourceType: "warranty_recovery", resourceId: recoveryId, details: { fromStatus, toStatus, amount, reason } });
};
export const isValidRecoveryApproval = (requested: number, approved: number) => Number.isFinite(requested) && Number.isFinite(approved) && approved > 0 && approved <= requested;
export const nextRecoveryStatusAfterReceipt = (approved: number, recovered: number, receipt: number) => {
  if (![approved, recovered, receipt].every(Number.isFinite) || receipt <= 0 || recovered < 0 || recovered + receipt > approved) return null;
  return recovered + receipt === approved ? "recovered" : "partially_recovered";
};
const router = Router();
router.use(authenticate);

// M7 — manufacturer/supplier recovery ledger. A recovery can only reference a paid, tenant-owned warranty claim.
router.get("/warranty-recoveries", asyncRoute(async (req, res) => {
  const p = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(25), status: z.enum(["submitted", "under_review", "approved", "rejected", "partially_recovered", "recovered"]).optional() }).safeParse(req.query);
  if (!p.success) return fail(res, 400, "VALIDATION_ERROR", "Recovery filters are invalid");
  const filter: Record<string, unknown> = { organizationId: req.session!.organizationId };
  if (p.data.status) filter.status = p.data.status;
  const [data, total] = await Promise.all([Recovery.find(filter).sort({ createdAt: -1 }).skip((p.data.page - 1) * p.data.limit).limit(p.data.limit).lean(), Recovery.countDocuments(filter)]);
  res.json({ data, meta: { ...p.data, total, pages: Math.ceil(total / p.data.limit) } });
}));
router.post("/warranty-recoveries", permit("owner", "admin", "warranty_manager"), asyncRoute(async (req, res) => {
  const p = z.object({
    recoveryCode: z.string().trim().min(2).max(32).regex(/^[A-Za-z0-9_-]+$/),
    claimId: z.string().refine(oid), counterparty: z.string().trim().min(2).max(160),
    basis: z.enum(["manufacturer_warranty", "supplier_recovery", "goodwill_contribution", "other"]),
    description: z.string().trim().min(10).max(2000), requestedAmount: z.number().positive().max(10000000),
    currency: z.string().trim().length(3).optional(),
    evidence: z.array(z.object({ kind: z.enum(["invoice_reference", "credit_note_reference", "correspondence_reference", "other_reference"]), reference: z.string().trim().min(1).max(500), description: z.string().max(300).default("") })).max(20).default([])
  }).safeParse(req.body);
  if (!p.success) return fail(res, 400, "VALIDATION_ERROR", "Warranty recovery details are invalid");
  if (!Claim || !Partner) return fail(res, 503, "DEPENDENCY_UNAVAILABLE", "Warranty claim services are unavailable");
  const claim = await Claim.findOne({ _id: p.data.claimId, organizationId: req.session!.organizationId, status: "paid" }).select("partnerId approvedAmount currency claimCode");
  if (!claim) return fail(res, 409, "CLAIM_NOT_ELIGIBLE", "Recovery requires a paid warranty claim in your organization");
  const partner = await Partner.findOne({ _id: claim.partnerId, organizationId: req.session!.organizationId });
  if (!partner) return fail(res, 409, "PARTNER_NOT_FOUND", "The claim service partner is unavailable in your organization");
  if (p.data.requestedAmount > Number(claim.approvedAmount)) return fail(res, 400, "AMOUNT_EXCEEDS_CLAIM", "Requested recovery cannot exceed the paid approved claim amount");
  const claimCurrency = String(claim.currency ?? "USD").toUpperCase();
  if (p.data.currency && p.data.currency.toUpperCase() !== claimCurrency) return fail(res, 400, "CURRENCY_MISMATCH", "Recovery currency must match the linked paid claim currency");
  try {
    const recovery = await Recovery.create({ ...p.data, recoveryCode: p.data.recoveryCode.toUpperCase(), claimId: claim._id, partnerId: claim.partnerId, organizationId: req.session!.organizationId, currency: claimCurrency });
    await event(req, recovery._id, "submitted", undefined, "submitted", "Recovery case created");
    res.status(201).json({ data: recovery });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && (error as { code?: number }).code === 11000) return fail(res, 409, "RECOVERY_EXISTS", "A recovery already exists for this claim or recovery code");
    throw error;
  }
}));
router.get("/warranty-recoveries/:id/events", asyncRoute(async (req, res) => {
  const id = routeParam(req.params.id);
  if (!oid(id)) return fail(res, 400, "INVALID_ID", "Recovery identifier is invalid");
  const recovery = await Recovery.findOne({ _id: id, organizationId: req.session!.organizationId }).select("_id");
  if (!recovery) return fail(res, 404, "NOT_FOUND", "Warranty recovery not found");
  const data = await RecoveryEvent.find({ recoveryId: recovery._id, organizationId: req.session!.organizationId }).sort({ at: 1 }).lean();
  res.json({ data });
}));
router.patch("/warranty-recoveries/:id/decision", permit("owner", "admin", "warranty_manager"), asyncRoute(async (req, res) => {
  const id = routeParam(req.params.id);
  if (!oid(id)) return fail(res, 400, "INVALID_ID", "Recovery identifier is invalid");
  const p = z.object({ action: z.enum(["start_review", "approve", "reject", "record_recovery"]), reason: z.string().trim().min(8).max(1000), approvedAmount: z.number().positive().max(10000000).optional(), recoveredAmount: z.number().positive().max(10000000).optional() }).safeParse(req.body);
  if (!p.success) return fail(res, 400, "VALIDATION_ERROR", "A valid recovery action, reason and amount are required");
  const recovery = await Recovery.findOne({ _id: id, organizationId: req.session!.organizationId });
  if (!recovery) return fail(res, 404, "NOT_FOUND", "Warranty recovery not found");
  const from = recovery.status as string;
  if (p.data.action === "start_review") {
    if (from !== "submitted") return fail(res, 409, "INVALID_TRANSITION", "Only submitted recoveries can enter review");
    recovery.status = "under_review";
  } else if (p.data.action === "approve") {
    if (from !== "under_review" || p.data.approvedAmount === undefined || !isValidRecoveryApproval(recovery.requestedAmount, p.data.approvedAmount)) return fail(res, 409, "INVALID_APPROVAL", "Approval requires an under-review case and an amount no greater than requested");
    recovery.status = "approved"; recovery.approvedAmount = p.data.approvedAmount; recovery.decisionReason = p.data.reason;
  } else if (p.data.action === "reject") {
    if (!["submitted", "under_review"].includes(from)) return fail(res, 409, "INVALID_TRANSITION", "Only pending recoveries can be rejected");
    recovery.status = "rejected"; recovery.decisionReason = p.data.reason;
  } else {
    if (!["approved", "partially_recovered"].includes(from) || p.data.recoveredAmount === undefined || recovery.recoveredAmount + p.data.recoveredAmount > recovery.approvedAmount) return fail(res, 409, "INVALID_RECOVERY_AMOUNT", "Recorded recovery must be positive and cannot exceed the remaining approved amount");
    recovery.recoveredAmount += p.data.recoveredAmount;
    recovery.lastRecoveredAt = new Date();
    recovery.status = recovery.recoveredAmount === recovery.approvedAmount ? "recovered" : "partially_recovered";
  }
  if (["start_review", "approve", "reject"].includes(p.data.action)) { recovery.reviewedBy = new mongoose.Types.ObjectId(req.session!.userId); recovery.reviewedAt = new Date(); }
  await recovery.save();
  await event(req, recovery._id, p.data.action, from, recovery.status, p.data.reason, p.data.recoveredAmount ?? p.data.approvedAmount);
  res.json({ data: recovery });
}));

// M8 — explainable, tenant-scoped recovery performance and outstanding exposure.
router.get("/intelligence/warranty-recovery", asyncRoute(async (req, res) => {
  const organizationId = new mongoose.Types.ObjectId(req.session!.organizationId);
  const [summary, byCurrency, byStatus, recent] = await Promise.all([
    Recovery.aggregate([{ $match: { organizationId } }, { $group: { _id: null, cases: { $sum: 1 }, open: { $sum: { $cond: [{ $in: ["$status", ["submitted", "under_review", "approved", "partially_recovered"]] }, 1, 0] } }, rejected: { $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] } } } }]),
    Recovery.aggregate([{ $match: { organizationId } }, { $group: { _id: "$currency", cases: { $sum: 1 }, requested: { $sum: "$requestedAmount" }, approved: { $sum: "$approvedAmount" }, recovered: { $sum: "$recoveredAmount" } } }, { $sort: { _id: 1 } }]),
    Recovery.aggregate([{ $match: { organizationId } }, { $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Recovery.find({ organizationId }).sort({ updatedAt: -1 }).limit(10).select("recoveryCode claimId counterparty basis status currency requestedAmount approvedAmount recoveredAmount updatedAt").lean()
  ]);
  const counts = summary[0] ?? { cases: 0, open: 0, rejected: 0 };
  const currencyBreakdown = byCurrency.map((item: { _id: string; cases: number; requested: number; approved: number; recovered: number }) => ({ currency: item._id, cases: item.cases, requested: item.requested, approved: item.approved, recovered: item.recovered, outstandingApproved: Math.max(0, item.approved - item.recovered), recoveryRate: item.approved > 0 ? Math.round(item.recovered / item.approved * 100) : null }));
  res.json({ metrics: { ...counts, coverage: counts.cases ? "recorded_cases" : "no_data" }, byCurrency: currencyBreakdown, byStatus, recent });
}));
export const warrantyRecoveryRouter = router;
