# M9/M10 — Recall remedy execution and supplier lot traceability

## M9 — VIN-level remedy execution
- Create a remedy only for an active same-tenant campaign and active VIN that matches defect make/model/year/market targeting.
- One remedy per campaign/VIN and organization-unique remedy codes prevent duplicate work.
- Lifecycle: open, scheduled, repair_submitted, verified, rejected or cancelled.
- Repair submission must reference the same VIN and campaign and a repair in quality-check/completed state. Final verification requires completed repair and a reviewer other than the proposer.
- VINs are masked in remedy responses and audit details retain only the VIN suffix.

## M10 — Supplier part lot traceability
- Register a received lot against an existing tenant part and its service partner. Lots begin quarantined.
- Owner/admin/service-network roles release or block lots with a reason.
- Only released, non-expired quantities can be allocated to an in-progress/quality-check repair at the same partner when that repair declares the part number.
- Conditional quantity decrement prevents oversubscription; allocation ledger records are immutable and unique per lot/repair.
- APIs: GET/POST /api/v1/parts/lots, PATCH /api/v1/parts/lots/:id/decision, POST /api/v1/parts/lots/:id/allocations.

## Boundaries
No customer messages are sent; no supplier authenticity or component safety is certified. Remedy verification is an internal workflow check, not a manufacturer/regulator safety certification. All records derive organization scope from authenticated persisted identity. No deployment is included.
