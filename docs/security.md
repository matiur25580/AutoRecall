# Security baseline

## M1 controls
- Helmet provides baseline HTTP security headers.
- CORS is restricted to the configured client origin.
- JSON request bodies are capped at 1 MB.
- Environment configuration is validated at startup; secrets must not be committed.
- MongoDB connection errors prevent API startup.
- Unexpected API errors return generic messages; diagnostic details remain server-side.

## M2 identity and tenant controls
- Passwords use scrypt with random per-user salts; password hashes are never returned.
- HMAC-SHA256 access tokens expire after eight hours and are verified with timing-safe signature comparison.
- Every protected request reloads the active user and role from MongoDB; role and organization are not trusted from client input.
- Vehicle catalogue, service partner and audit queries are constrained by the authenticated user's organization ID.
- Vehicle catalogue and partner codes are unique within an organization; partner lifecycle changes are validated and audited.
- Member administration is limited to owner/admin; assignable roles cannot create another owner.
- Audit event fields are immutable at the Mongoose schema layer; no mutation API is exposed.

## Production requirements still outstanding
Use a unique high-entropy JWT_SECRET, TLS, rate limiting, structured redacted logs, request correlation, secret rotation, backup/restore validation, MFA, refresh-token rotation, password recovery, VIN/PII protection and incident response before production. No live OEM, government recall, VIN decoder or customer notification integrations are part of M2.
