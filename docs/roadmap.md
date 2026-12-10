# Product roadmap

- **M1 — Enterprise foundation:** TypeScript MERN monorepo, environment/database lifecycle, security baseline, CI, containers, documentation and vehicle safety operations dashboard shell.
- **M2 — Identity and service network registry:** organization identity, tenant-scoped vehicle make/model catalogue, service partner master data, role permissions and audit history.
- **M3 — Warranty and recall campaign operations:** VIN-level vehicle population, confirmed-defect registry, approval-gated recall campaigns, warranty claim intake and reasoned adjudication, repair orders, evidence references and repair completion.
- **M4 — Recall response and after-sales intelligence:** parts inventory/readiness by service partner, approved communication queue, campaign/claim/repair/parts operational metrics and audit-backed decisions.
- **M5 — Campaign effectiveness intelligence:** explainable campaign response scores from confirmed-defect targeting, eligible active VINs, linked claims, repair completion and approved communication workflow signals. Missing signals are reweighted; no-data campaigns remain unscored.
- **M6 — Service partner performance intelligence:** explainable partner scores from repair completion, claim resolution, reopened repairs and parts availability, with explicit partial/no-data coverage.
- **M7 — Warranty recovery operations:** paid-claim-linked manufacturer/supplier recovery cases, approval limits, partial receipts, append-only event history and tenant-scoped decisions.
- **M8 — Recovery cost intelligence:** recovery exposure and realization metrics grouped by currency, with explainable coverage and no cross-currency aggregation.
- **M9 — VIN-level recall remedy execution:** campaign-targeted remedy register, repair submission and independent completion verification.
- **M10 — Supplier part lot traceability:** quarantine/release/block decisions, batch provenance, expiry control and repair-linked stock allocation ledger.
- **M11 — Supplier quality corrective action governance:** lot-linked supplier quality cases, containment response, evidence references, independent verification/rework and append-only audit.
- **M12 — Supplier quality oversight intelligence:** tenant-scoped lifecycle and due-date oversight, fixed seven-day due-soon exposure, oldest overdue case visibility, and bounded read-only operational summaries.
- **M13 — Recall remedy verification & campaign closeout:** defect-derived campaign target reconciliation, tenant-scoped remedy verification cases, independent completed-repair evidence review, append-only reconciliation snapshots, documented exception control and campaign completion gate.
- **M14 — Transactional remedy and audit integrity:** atomically commit reconciliation cases/snapshots/audit records, reviewer decisions/audit records and campaign closeout/audit records; require MongoDB replica-set transaction support and fail fast on standalone deployments.
- **M15 — Atomic supplier part-lot allocation:** transact eligibility reads, conditional inventory decrement, allocation ledger insertion and audit persistence; enforce quantity and duplicate-allocation concurrency controls.
- **M16 — Development MongoDB authentication:** enable local MongoDB access control and replica-set internal authentication, provision a least-privilege application user, authenticate health checks, keep secrets out of source control and require credential-bearing API connection URIs.
- **M17 — Production MongoDB TLS enforcement:** require TLS for production database connections, preserve certificate and hostname verification, reject insecure TLS overrides and test URI option handling.
- **M18 — Authentication endpoint rate limiting:** bound registration and login attempts per client IP, return retry guidance, cap in-process state and document the shared-gateway requirement for horizontally scaled deployments.
- **M19 — Organization member account lifecycle:** allow owners to deactivate/reactivate tenant members, prevent self-lockout and owner deactivation, and audit status changes.
- **M20 — Member session revocation:** version access tokens against persisted member state and invalidate previously issued sessions across deactivation/reactivation on every authenticated API surface.

All VIN, claim, repair, defect, campaign, parts and communication records are tenant-scoped from the authenticated database user. Customer communications are metadata/queue workflows only: this release does not send email/SMS, contact owners, query OEM/government feeds, decode VINs, control vehicles or certify safety outcomes. Manufacturer and qualified regulatory review remains mandatory.

- **M20 — Member session revocation:** include a persisted session version in newly issued access tokens, compare it on every authenticated route, and increment it on member deactivation/reactivation so pre-existing tokens remain revoked after reactivation.
