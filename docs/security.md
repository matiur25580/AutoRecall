# Security baseline and M2 controls

- Helmet provides baseline HTTP security headers; CORS is restricted to the configured client origin; JSON request bodies are capped at 1 MB.
- Passwords are stored as scrypt hashes with random per-password salts.
- Access tokens are HMAC-SHA256 signed and expire after eight hours. Configure a unique high-entropy `JWT_SECRET` before using shared environments.
- Protected API requests resolve the user from the verified token and use the persisted user's organization and role. Client-supplied organization IDs are ignored.
- Vehicle catalogue and service partner records are organization-scoped; unique catalogue/partner codes are enforced per organization.
- Role checks guard member administration, vehicle catalogue writes and service partner writes/status changes.
- Audit events use immutable fields and are exposed through a read-only, role-protected endpoint.
- Partner status transitions are constrained; closed partners cannot be reactivated.

## Production hardening still required
Add refresh-token rotation/revocation, MFA/SSO, email verification and invitation acceptance, rate limiting, login abuse monitoring, strict session revocation, organization suspension enforcement, secrets management, TLS, database backup/restore tests, security review and tenant-isolation penetration tests. VINs and customer information are sensitive data; implement privacy controls, retention and access auditing before adding them in M3. This project is not a certified safety system and does not replace manufacturer or regulatory review.