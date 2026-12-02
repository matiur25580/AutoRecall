# Security baseline and M3/M4 controls

- Helmet, configured CORS, bounded JSON request parsing and generic centralized API errors.
- Passwords use scrypt with random salts; bearer tokens are HMAC-SHA256 signed and expire after eight hours.
- Lifecycle routes verify the same signed token and re-load the active user from MongoDB on each request. Organization and role are always sourced from that persisted identity; client-supplied tenant identifiers are not accepted.
- VIN records, defects, campaigns, claims, repairs, parts and communication records are scoped by organization ID. Unique VINs and operational codes are organization-scoped.
- Role gates separate recall, warranty and service-network operations. Defect/campaign/claim/repair/communication transitions are explicitly constrained and decisions require reasons.
- Audit events record actor, tenant, resource and decision metadata. VIN audit details retain only the final six characters.
- Repair evidence stores typed references and descriptions only; the API does not accept binary uploads.
- Customer/dealer communication records require campaign activation and explicit approval before queueing. No external delivery is performed.

## Production hardening still required
Add refresh-token rotation/revocation, MFA/SSO, email verification and invitations, rate limiting, login abuse monitoring, organization suspension enforcement, managed secrets, TLS, backup/restore tests, privacy retention workflows, access auditing and independent tenant-isolation/security review. Encrypt sensitive VIN/owner data at rest and in transit in deployed environments. Validate recall eligibility and all safety decisions with the vehicle manufacturer and qualified regulatory/legal personnel.
## M7/M8 warranty recovery controls
- Recovery creation resolves paid claims and their partners by authenticated organization; request bodies cannot choose tenant or partner IDs.
- Recovery currency is inherited from the linked claim. Requested/approved/received amounts are bounded; each receipt is capped at the remaining approved amount.
- Recovery event records are append-only and tenant-filtered on reads. All decisions require a reason and role authorization.
- Monetary intelligence is grouped by currency; no implicit conversion or cross-currency totals are produced.
