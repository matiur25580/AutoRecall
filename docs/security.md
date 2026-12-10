# Security baseline and M3/M4 controls

- Helmet, configured CORS, bounded JSON request parsing and generic centralized API errors.
- Passwords use scrypt with random salts; bearer tokens are HMAC-SHA256 signed and expire after eight hours.
- Lifecycle routes verify the same signed token and re-load the active user from MongoDB on each request. Organization and role are always sourced from that persisted identity; client-supplied tenant identifiers are not accepted. Access tokens include a session version checked against the persisted member version on every authenticated API route; changing member activation status increments the version and permanently invalidates prior tokens, including after reactivation.
- VIN records, defects, campaigns, claims, repairs, parts and communication records are scoped by organization ID. Unique VINs and operational codes are organization-scoped.
- Role gates separate recall, warranty and service-network operations. Defect/campaign/claim/repair/communication transitions are explicitly constrained and decisions require reasons.
- Audit events record actor, tenant, resource and decision metadata. VIN audit details retain only the final six characters.
- Repair evidence stores typed references and descriptions only; the API does not accept binary uploads.
- Customer/dealer communication records require campaign activation and explicit approval before queueing. No external delivery is performed.

## Production hardening still required
Add refresh-token rotation/revocation, MFA/SSO, email verification and invitations, rate limiting, login abuse monitoring, organization suspension enforcement, managed secrets, backup/restore tests, privacy retention workflows, access auditing and independent tenant-isolation/security review. Encrypt sensitive VIN/owner data at rest and in transit in deployed environments. Validate recall eligibility and all safety decisions with the vehicle manufacturer and qualified regulatory/legal personnel.

## M7/M8 warranty recovery controls
- Recovery creation resolves paid claims and their partners by authenticated organization; request bodies cannot choose tenant or partner IDs.
- Recovery currency is inherited from the linked claim. Requested/approved/received amounts are bounded; each receipt is capped at the remaining approved amount.
- Recovery event records are append-only and tenant-filtered on reads. All decisions require a reason and role authorization.
- Monetary intelligence is grouped by currency; no implicit conversion or cross-currency totals are produced.

## M13 remedy verification and closeout controls
- Campaign target VIN population is derived server-side from the same-tenant confirmed defect and campaign scope; request bodies cannot choose the tenant or eligible VIN population.
- Reconciliation snapshots and VIN-level verification cases are tenant-scoped. Target population is bounded to 10,000 VINs per reconciliation; inactive matching VINs are counted as excluded with reason.
- Verification requires a completed repair order linked to the exact campaign and VIN, plus typed evidence metadata. The repair submitter cannot verify their own case.
- Decisions require rationale and expected case version; source repair/evidence drift and concurrent decisions are rejected. Decision metadata is audit logged.
- Campaign lifecycle completion requires an approved internal closeout. Unresolved/follow-up exceptions require owner/admin authority and a documented rationale; internal closeout is not regulatory or manufacturer safety certification.

## Dependency security
- The committed npm workspace lockfile is installed with `npm ci` in CI and Docker builds.
- CI runs `npm audit --audit-level=high` against the lockfile-resolved dependency tree.
- The current validated lockfile audit reported zero vulnerabilities. Re-run the audit on dependency updates; this is not a guarantee against newly disclosed advisories.

## Dependency integrity and audit
- The npm workspaces are pinned by the committed root `package-lock.json` (lockfile v3).
- CI and both Docker build paths use `npm ci` so they install the exact reviewed dependency tree rather than resolving floating ranges.
- CI runs `npm audit --audit-level=high` against the lockfile-resolved tree and fails on high/critical findings.
- Mongoose 9.13.4 with MongoDB driver 7.9.1, Vitest 4.1.12 and Zod 4.6.7 are recorded in the reviewed lockfile and passed the high/critical dependency audit. The Zod v4 upgrade is validated by typecheck, tests and build in CI.

## M14 transactional remedy and audit integrity
- Reconciliation case creation, snapshot version creation and its audit event share one MongoDB transaction.
- Reviewer decision compare-and-set updates and their audit events share one transaction; a failed audit insert rolls back the decision.
- Campaign closeout reads the latest reconciliation, verification cases, current campaign population and verified repair evidence in a transaction, then writes the closeout and audit event together.
- The API refuses to start against standalone MongoDB because standalone deployments cannot provide the required multi-document transaction guarantees.
- Local Compose starts MongoDB as a single-node `rs0` replica set; managed MongoDB deployments must use a replica set or sharded cluster.

## M15 atomic part-lot allocation
- Allocation eligibility reads, conditional remaining-quantity decrement, allocation ledger insert and audit event insert run in one MongoDB transaction.
- The decrement is conditional on tenant, released state, unexpired lot and sufficient remaining quantity; concurrent requests cannot reserve the same stock balance.
- A unique organization/lot/repair index rejects duplicate allocation attempts. Any ledger or audit write failure aborts the transaction, so inventory is not left decremented without its corresponding records.
- This workflow depends on the replica-set/sharded transaction capability enforced at startup by M14.

## M16 development MongoDB authentication
- Local Compose starts MongoDB with access control enabled and a generated replica-set keyfile stored only in the ignored Docker named volume; the keyfile is not committed or bind-mounted from the host.
- The MongoDB root account is provisioned only for initialization/administration. The API uses a separate application account with `readWrite` on the `autorecall` database only.
- The MongoDB application username/password and root credentials are supplied through the untracked local `.env`; example values are placeholders and must be replaced with independently generated secrets.
- The local MongoDB port is bound to loopback only. The Compose healthcheck authenticates as the admin user before checking or initializing the single-node replica set.
- Server environment validation rejects MongoDB URIs without both username and password. Managed deployments must use a least-privilege database user and authenticated TLS connection.
- Existing unauthenticated local volumes are not silently migrated. Back up existing data and perform a credential/keyfile migration before switching an initialized volume to this authenticated Compose configuration.

## M17 production MongoDB TLS enforcement
- When `NODE_ENV=production`, the API accepts only MongoDB URIs with TLS enabled. Standard `mongodb://` URIs must explicitly set `tls=true` (or `ssl=true`); `mongodb+srv://` uses the driver's TLS-by-default behavior unless explicitly disabled.
- Production URIs that enable `tlsInsecure`, `tlsAllowInvalidCertificates` or `tlsAllowInvalidHostnames` are rejected. Conflicting or malformed TLS/SSL options are rejected.
- The MongoDB driver's normal CA-chain and hostname verification remain enabled. Supply a trusted CA file through the driver's supported `tlsCAFile` URI option when a private CA is used; do not disable verification.
- The local Compose stack is explicitly development mode and continues to use its isolated local database network. Production deployment configuration is not provided by this local Compose file.


## M18 authentication endpoint rate limiting
- Registration and login share a per-client-IP fixed window of 10 requests per 15 minutes and return HTTP 429 with `Retry-After` when exceeded.
- The in-process limiter bounds its key store, expires windows, and does not trust forwarded IP headers unless an operator explicitly configures Express proxy trust.
- This limiter is process-local. Multi-instance deployments must enforce a shared equivalent or stronger limit at a trusted gateway; restarts reset local counters. It avoids account lockouts that could be abused to deny service to another user.


## M19 organization member account lifecycle
- Only organization owners can deactivate/reactivate non-owner members; target lookup is tenant-scoped and self-deactivation/owner deactivation are blocked.
- Deactivation flips the existing active flag checked by API authentication on every request. Changes are audit-recorded; member data is retained.


## M20 member session revocation
- Access tokens issued at registration/login carry the member's persisted session version (`ver`). All authenticated route groups compare the signed token version to the current database value on every request.
- Every actual owner-controlled member status transition increments the session version. Deactivation invalidates existing tokens immediately; reactivation does not restore those old tokens. A fresh login issues a token at the new version.
- Legacy tokens without a version remain usable only for untouched version-zero accounts. Once a member's version increments, a legacy token cannot match again.
- The check is database-backed and applies across operations, lifecycle, warranty recovery, remedy execution, supplier quality and remedy verification routes. Refresh-token rotation and distributed session management remain separate future work.


## Production JWT signing secret
- Production must provide a unique, high-entropy `JWT_SECRET` of at least 32 characters.
- Development defaults and recognizable placeholder values (for example `replace-with-...`, `change-me`, or `example-secret`) are rejected at startup in production.
- Keep secrets in the deployment secret manager or an untracked local `.env`; never commit real credentials.
