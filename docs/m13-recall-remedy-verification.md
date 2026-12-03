# M13 — Recall remedy verification & campaign closeout

## Outcome
Reconcile an active recall campaign's target VIN population against submitted repair orders and independent remedy verification outcomes. Campaign completion in the lifecycle API is blocked until an approved internal closeout exists.

## APIs
- `GET /api/v1/campaigns/:id/remedy-verification/reconciliation` — current eligible, repair-submitted, verified, rejected, unresolved, follow-up and excluded counts.
- `POST /api/v1/campaigns/:id/remedy-verification/reconcile` — derive campaign target VINs from the campaign's confirmed defect (campaign year/market filters override defect defaults), create tenant-scoped review cases and an immutable reconciliation snapshot.
- `GET /api/v1/campaigns/:id/remedy-verification/cases?outcome=&page=&limit=` — bounded case list.
- `PATCH /api/v1/remedy-verification/:id/decision` — independently verify, reject or require follow-up with rationale and expected case version.
- `POST /api/v1/campaigns/:id/closeout/approve` — approve closeout only after reconciliation; an unresolved/follow-up population requires an owner/admin documented exception of at least 40 characters.
- `PATCH /api/v1/campaigns/:id/decision` with `decision=complete` — existing lifecycle endpoint; now requires approved closeout.

## Population and evidence
The eligible population is active tenant VIN records matching the campaign's confirmed defect make/model, model-year and market scope. Inactive matching VINs are excluded with reason. Target reconciliation is capped at 10,000 VINs per request to keep work bounded. Repair submission requires the existing VIN/campaign remedy link, a completed repair order and at least one typed evidence reference. Evidence references are metadata only; no binary upload is accepted.

## Review integrity
The repair submitter cannot review their own case. Decision writes use an expected case version and conditional update; source repair status, order, evidence and update timestamp are rechecked before decision. Decisions require a 12-character reason and append an audit event. Reconciliation snapshots are append-only and versioned.

## Closeout
The snapshot records eligible, repair-submitted, verified, rejected, unresolved, follow-up-required and excluded-with-reason counts. A campaign cannot transition to completed until a closeout approval is present. If unresolved or follow-up cases remain, only owner/admin may approve a documented exception with residual-risk and accountability rationale. This is an internal workflow decision, not a manufacturer/regulator recall completion or vehicle-safety certification.

## Boundaries
No vehicle control, VIN decoding, owner notification, OEM/government feed, external registry call, legal/regulatory determination or claim that a vehicle is safe to operate.
