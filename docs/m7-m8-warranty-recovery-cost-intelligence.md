# M7/M8 — Warranty recovery and cost intelligence

## M7: Warranty recovery ledger

`POST /api/v1/warranty-recoveries` opens one tenant-scoped recovery case per paid warranty claim. The API resolves the claim and its service partner from persisted records; client-supplied organization or partner IDs are not accepted. The requested recovery amount cannot exceed the paid claim's approved amount, and the recovery currency is inherited from that claim.

Lifecycle:
- `submitted → under_review → approved → partially_recovered → recovered`
- Pending cases may be rejected with a substantive reason.
- Approval requires a positive amount no greater than requested.
- Each receipt must be positive and cannot exceed the remaining approved amount.
- Terminal rejected/recovered cases cannot be reopened or rewritten.

Evidence is typed reference metadata only. Recovery events are append-only and include actor, tenant, transition, amount, reason and timestamp. `GET /api/v1/warranty-recoveries/:id/events` returns the immutable history for a tenant-owned case.

## M8: Recovery cost intelligence

`GET /api/v1/intelligence/warranty-recovery` provides case counts, open exposure counts and rejected counts; requested, approved, recovered and outstanding amounts grouped by currency; recovery rate per currency; status distribution; and a small recent-case list. Amounts from different currencies are never added together. Empty portfolios return explicit `no_data` coverage.

## Permissions and boundaries

Creation, review, approval, rejection and receipt recording require owner, admin or warranty-manager access. Reads require an authenticated tenant session. The API derives tenant and actor from the persisted authenticated user. Unique recovery codes and one-case-per-claim constraints are organization-scoped.

This is an internal financial operations ledger, not a payment processor, accounts-receivable ledger, accounting system, legal entitlement determination or guarantee of manufacturer/supplier reimbursement. It does not contact counterparties, submit claims externally, reconcile bank feeds, apply FX conversion or upload documents. Finance/legal teams must validate contractual recovery rights and reconcile recorded receipts against source accounting evidence.

## Validation

Run `npm run typecheck`, `npm test` and `npm run build`. Tests cover approval caps and partial/final receipt invariants.
