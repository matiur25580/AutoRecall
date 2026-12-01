# AutoRecall M2 — Identity and vehicle/service network registry

## Delivered
- Organization registration/login with scrypt password hashes and expiring HMAC-signed access tokens.
- Persisted user identity, role and organization resolution on each protected request; tenant IDs are never accepted from client payloads.
- Roles: owner, admin, recall manager, warranty manager, service-network manager, analyst and viewer. Owner/admin can add members with non-owner roles.
- Tenant-scoped vehicle catalog master with unique catalog code, make/model/model year, trim, body style, fuel type, market and vehicle class.
- Tenant-scoped service partner registry for authorized dealers, service centres, body shops, parts distributors and mobile service providers.
- Partner location/contact metadata, repair capabilities, daily service capacity and active/suspended/closed lifecycle.
- Searchable, paginated catalogue/partner endpoints, guarded partner status transitions, dashboard metrics and append-only audit events.
- Authenticated organization workspace for vehicle catalogue and service partner management.

## API outline
- POST /api/v1/auth/register · POST /api/v1/auth/login · GET /api/v1/auth/me
- GET/POST /api/v1/members
- GET/POST /api/v1/vehicles · PATCH /api/v1/vehicles/:id/status
- GET/POST /api/v1/service-partners · PATCH /api/v1/service-partners/:id/status
- GET /api/v1/dashboard · GET /api/v1/audit

## Security and scope boundaries
Passwords use scrypt with random per-user salts. Access tokens expire after eight hours; configure a unique high-entropy JWT_SECRET before shared environments. Tenant scope is derived from the authenticated database user. Vehicle catalogue and service partner codes are unique within an organization. Partner lifecycle changes are guarded and audited. M2 does not implement VIN decoding, individual vehicle records, recall campaign execution, warranty adjudication, repair evidence, customer notifications, OEM/government data feeds or production integrations. Vehicle safety and regulatory decisions require manufacturer and qualified engineering review.

## Validation
CI runs TypeScript checks, domain tests and production builds on Node.js 22. Tests cover catalogue reference validation, model year bounds and partner lifecycle transitions. No deployment is included.
