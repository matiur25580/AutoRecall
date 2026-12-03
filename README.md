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

## M7 — Warranty recovery operations\n- Tenant-scoped manufacturer/supplier recovery cases linked to paid warranty claims, with approval limits, partial receipts, reasoned decisions and append-only event history.\n\n## M8 — Warranty recovery cost intelligence\n- Recovery exposure, realized amounts and recovery rates grouped by claim currency; no cross-currency aggregation.\n\n## M9 — Recall remedy execution
- Campaign-targeted VIN remedy register with duplicate prevention, repair submission and independent completed-repair verification.
- Masked VIN display and audit history; no customer communication is sent.

## M10 — Supplier part lot traceability
- Register received supplier lots in quarantine, review release/block decisions, track expiry and remaining quantity.
- Allocate only released, non-expired lot quantities to eligible partner repair orders that declare the part number.
- Conditional stock decrement and append-only allocation records preserve traceability.

## M11 — Supplier quality corrective action governance
- Open tenant-scoped corrective action cases against supplier part lots with severity, due date and an active internal assignee.
- Capture containment actions, response summaries and secure evidence references; require independent verification or rework.
- Preserve source-lot provenance, conditional lifecycle transitions and append-only audit events. Supplier communications and inventory blocking remain manual.

## Local development
Requirements: Node.js 22+, npm and MongoDB 7+. Copy `.env.example` to `.env`, configure a unique high-entropy `JWT_SECRET`, start MongoDB, then run `npm install` and `npm run dev`.

Client: http://localhost:5174 · API: http://localhost:4100/api/v1 · Health: http://localhost:4100/api/v1/health

## Validation
`npm run typecheck` · `npm test` · `npm run build`

## Safety, privacy and integration boundaries
VINs and owner references are sensitive. Restrict access, apply retention controls and obtain privacy/legal review before production use. Evidence fields store references only. Communication records are internal workflow metadata; there is no external delivery integration. No OEM/government data feed, VIN decoder, vehicle-control interface or regulatory certification is included. AutoRecall is not a substitute for manufacturer or regulator decisions. No deployment is included.

See `docs/m7-m8-warranty-recovery-cost-intelligence.md`, `docs/m5-m6-campaign-partner-intelligence.md`, `docs/architecture.md`, `docs/security.md`, `docs/m2-identity-network.md` and `docs/roadmap.md`.