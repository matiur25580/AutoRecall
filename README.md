# AutoRecall

**Enterprise Automotive Warranty, Recall & Service Network Management Platform**

AutoRecall supports manufacturers, importers, dealer groups, authorized service centres and after-sales teams coordinating vehicle safety campaigns, warranty claims and repair execution.

## M1 — Enterprise foundation
- TypeScript npm-workspaces monorepo with React/Vite and Express API.
- MongoDB/Mongoose lifecycle, Zod environment validation, Helmet, restricted CORS, bounded JSON parsing and centralized errors.
- Dockerfiles, Compose, CI and responsive operations dashboard shell.

## M2 — Identity and service network
- Organization registration/login with salted scrypt password hashes and expiring HMAC-signed access tokens.
- Tenant-aware RBAC and organization-scoped vehicle model and service partner registries.
- Searchable/paginated APIs, guarded lifecycle changes and append-only audit events.

## M3 — VIN, recall and warranty operations
- Organization-unique VIN registry linked to active vehicle catalogue entries; VINs are masked in audit details.
- Defect intake and review lifecycle; confirmed defects are required before a recall campaign can be created.
- Campaign approval before activation, controlled pause/completion/cancellation and reasoned audit decisions.
- Warranty claim intake with tenant-bound vehicle, partner and campaign references; amount-bounded adjudication and repair/payment lifecycle.
- Repair orders with service partner, work performed, parts used and secure evidence-reference metadata (no direct file upload).

## M4 — Recall response and after-sales intelligence
- Partner-scoped parts inventory with available/constrained/backordered readiness derived from stock.
- Campaign-linked customer/dealer communication drafts with explicit approval and queue lifecycle; no messages are transmitted.
- Tenant-scoped intelligence summary for VIN population, campaign, claim, repair, parts and queued communication metrics.

## M5 — Campaign effectiveness intelligence
- Tenant-scoped campaign analysis joins defect targeting, the current VIN registry, warranty claims, repair orders and communication workflow records.
- Explainable campaign effectiveness score uses repair completion (50%), claim resolution (30%) and communication approval/queue readiness (20%), reweighting available signal groups when records are absent.
- No-data campaigns remain unscored rather than receiving fabricated performance values.

## M6 — Service partner performance intelligence
- Partner-level score combines repair completion (50%), claim resolution (25%), first-time quality (15%) and parts availability (10%).
- Exposes component rates, record counts, reopened repairs and available stock counts for operational review.
- Scores are descriptive decision support, not contractual SLA certification or independent quality assurance.

## M7 — Warranty recovery operations
- Tenant-scoped manufacturer/supplier recovery cases linked to paid warranty claims, with approval limits, partial receipts, reasoned decisions and append-only event history.

## M8 — Warranty recovery cost intelligence
- Recovery exposure, realized amounts and recovery rates grouped by claim currency; no cross-currency aggregation.

## M9 — Recall remedy execution
- Campaign-targeted VIN remedy register with duplicate prevention, repair submission and independent completed-repair verification.

## M10 — Supplier part lot traceability
- Register received supplier lots in quarantine, review release/block decisions, track expiry and remaining quantity.
- Allocate only released, non-expired lot quantities to eligible partner repair orders that declare the part number.
- Conditional stock decrement and append-only allocation records preserve traceability.

## M11 — Supplier quality corrective action governance
- Open tenant-scoped corrective action cases against supplier part lots with severity, due date and an active internal assignee.
- Capture containment actions, response summaries and secure evidence references; require independent verification or rework.
- Preserve source-lot provenance, conditional lifecycle transitions and append-only audit events. Supplier communications and inventory blocking remain manual.

## M13 — Remedy verification and closeout integrity
- Reconciliation, verification decisions and campaign closeout are committed atomically with their audit records.
- Transactional reads keep campaign population, case decisions and verified repair evidence consistent within each operation.
- MongoDB replica-set capability is required and checked at API startup.

## M15 — Atomic supplier part-lot allocation
- Eligibility checks, conditional stock decrement, allocation ledger and audit event commit in one MongoDB transaction.
- Tenant, lot release/expiry, repair partner/status and declared-part checks are revalidated inside the transaction.
- Concurrent allocation and duplicate requests cannot leave stock, ledger and audit records partially committed.

## M16 — Development MongoDB authentication
- Local Compose enables MongoDB access control and replica-set internal authentication.
- A dedicated application user is restricted to `readWrite` on the `autorecall` database; the admin user is reserved for initialization/administration.
- Local secrets stay in the untracked `.env`; generate independent passwords with `openssl rand -hex 32`.
- The local MongoDB port binds to loopback only, and API connection configuration rejects credential-free MongoDB URIs.

## M17 — Production MongoDB TLS enforcement
- Production API startup rejects MongoDB URIs that do not enable TLS.
- Standard `mongodb://` URIs must include `tls=true` (or `ssl=true`); `mongodb+srv://` retains the MongoDB driver's TLS-by-default behavior.
- Production startup rejects insecure certificate/hostname verification overrides. The driver's normal certificate-chain and hostname checks remain enabled.
- Local Compose is explicitly development mode; this policy applies when the API runs with `NODE_ENV=production`.

## M18 — Authentication endpoint rate limiting
- Registration and login are rate-limited per client IP with bounded request windows and standard retry guidance.
- The current in-memory limiter is process-local; multi-instance production deployments require a shared store.

## M19 — Organization member account lifecycle
- Organization owners can deactivate and reactivate eligible members within their own tenant.
- Self-deactivation and owner-account deactivation are blocked; actual status changes are audited.

## M20 — Member session-version revocation
- Access tokens carry a persisted member session version checked by authenticated route groups.
- Deactivation and reactivation advance the version, invalidating tokens issued before the lifecycle change.

## Local development
Requirements: Node.js 22+, npm, Docker Compose and OpenSSL. Copy `.env.example` to `.env`, then replace the MongoDB root and application password placeholders with two independent outputs from `openssl rand -hex 32`. Keep the generated values in `.env` only. Set `MONGODB_URI` to use the same application username/password, database `autorecall`, `authSource=autorecall` and `replicaSet=rs0`. Set a unique high-entropy `JWT_SECRET`.

Start the authenticated local database with `docker compose up -d mongo`, then run `npm ci` and `npm run dev`. The Compose service creates a private replica-set keyfile in its ignored named volume and provisions the database-scoped application user on first initialization.

Client: http://localhost:5174 · API: http://localhost:4100/api/v1 · Health: http://localhost:4100/api/v1/health

**Existing local database volumes:** this security change does not automatically migrate an already initialized unauthenticated MongoDB volume. Back up existing local data and complete a credential/keyfile migration before starting the authenticated configuration; do not delete the volume as a shortcut.

## Validation
CI installs the committed workspace lockfile with `npm ci`, runs the high/critical vulnerability audit, then typechecks, tests and builds.

`npm run audit` · `npm run typecheck` · `npm test` · `npm run build`

## Safety, privacy and integration boundaries
VINs and owner references are sensitive. Restrict access, apply retention controls and obtain privacy/legal review before production use. Evidence fields store references only. Communication records are internal workflow metadata; there is no external delivery integration. No OEM/government data feed, VIN decoder, vehicle-control interface or regulatory certification is included. AutoRecall is not a substitute for manufacturer or regulator decisions. No deployment is included.

See `docs/m14-transactional-remedy-audit-integrity.md`, `docs/m7-m8-warranty-recovery-cost-intelligence.md`, `docs/m5-m6-campaign-partner-intelligence.md`, `docs/architecture.md`, `docs/security.md`, `docs/m2-identity-network.md` and `docs/roadmap.md`.

---

## Product brief and intended users
AutoRecall supports automotive manufacturers, importers, dealer groups, authorized service networks, warranty administrators, parts teams, quality leaders and after-sales operations. It coordinates defect review, recall campaign governance, VIN-level remedy execution, warranty claims, repair orders, supplier lot traceability and recovery intelligence.

## Enterprise capability map
- Tenant-scoped vehicle catalogue, masked VIN registry and service partner directory.
- Defect intake, confirmed-defect gate and approved recall campaign lifecycle.
- VIN-level remedy execution with independent repair verification.
- Warranty claim adjudication, repair orders and evidence-reference metadata.
- Partner parts readiness, supplier lot quarantine/release and allocation traceability.
- Campaign/partner performance indicators and currency-separated warranty recovery reporting.

## Architecture and quality
React/TypeScript/Vite, Express/TypeScript and MongoDB/Mongoose with tenant-aware authorization and validated API boundaries. Preserve masked identifiers, amount limits, guarded campaign states, independent verification and append-only inventory/recovery events. Run typecheck, tests and build; verify CI independently.

## Safety, privacy and integration boundaries
VIN and owner references are sensitive; use least privilege, retention controls and legal/privacy review. Message drafts are not transmitted. No OEM/government feed, VIN decoder, vehicle-control integration, payment settlement or regulatory certification is implied. Performance scores are descriptive operational signals, not independent quality assurance or contractual certification. Manufacturer/regulator decisions remain authoritative.

## Illustrative dashboard gallery
These 12 vertically arranged panels are **illustrative mockups** with fictional VINs, campaigns and amounts. They are not production captures or live OEM/vehicle data.

![AutoRecall twelve illustrative dashboard screens](docs/assets/dashboard-gallery.svg)

1. **Recall operations command center** — Campaign status, affected population and open remedy actions.
2. **Vehicle and VIN registry** — Masked VIN lookup, vehicle model and service network linkage.
3. **Defect intake and triage** — Reported defect evidence, severity and confirmed review.
4. **Campaign approval workspace** — Approval, activation, pause and completion lifecycle.
5. **Recall remedy execution** — VIN-targeted remedy records and independent repair verification.
6. **Warranty claim adjudication** — Claim intake, amount limits, decisions and payment lifecycle.
7. **Repair order management** — Partner assignment, work performed, parts and evidence references.
8. **Service partner performance** — Descriptive repair completion, claim resolution and quality signals.
9. **Parts inventory readiness** — Available, constrained and backordered partner stock.
10. **Supplier lot traceability** — Quarantined/released lots, expiry and repair-order allocation.
11. **Warranty recovery intelligence** — Recovery exposure, realized amount and currency-separated rates.
12. **Customer and dealer communication drafts** — Approved message drafts and queue state; no transmission.

## Roadmap and production readiness
Existing milestone sections remain the implementation source of truth. Future candidates include OEM/dealer integrations, approved customer notification delivery, secure evidence storage, advanced parts forecasting, observability, resilience testing and independent automotive safety/privacy review. These are not claimed as implemented.
