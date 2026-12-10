# M17 — Production MongoDB TLS enforcement

## Policy
When `NODE_ENV=production`, the API requires MongoDB TLS:
- Standard `mongodb://` connection strings must set `tls=true` (or the `ssl=true` alias).
- `mongodb+srv://` uses the MongoDB driver's TLS-by-default behavior unless explicitly disabled.
- Conflicting, duplicated-with-different-values, malformed, or explicitly disabled TLS options are rejected.
- `tlsInsecure=true`, `tlsAllowInvalidCertificates=true` and `tlsAllowInvalidHostnames=true` are rejected.
- The MongoDB driver's normal CA-chain and hostname verification remain enabled. A private CA may be supplied with the driver's supported `tlsCAFile` option.

Development and test environments retain the ability to use a local non-TLS database. The checked-in Compose stack is explicitly development mode and is not a production deployment template.

## Examples
Standard URI:
`mongodb://APP_USER:APP_PASSWORD@db.example.com:27017/autorecall?authSource=autorecall&replicaSet=rs0&tls=true`

Atlas/SRV URI (TLS enabled by driver default):
`mongodb+srv://APP_USER:APP_PASSWORD@cluster.example.com/autorecall?authSource=autorecall`

For a private CA, add a correctly URL-encoded `tlsCAFile` path. Never use the insecure verification flags to work around an untrusted or mismatched certificate.

## Verification
Automated tests cover standard and SRV URI defaults, production-vs-development policy, SSL aliases, disabled/conflicting/malformed TLS options, insecure certificate overrides and CA-file configuration. CI validates typechecking, tests, audit and builds.

A live TLS handshake against the production database provider, certificate rotation, and deployment secret provisioning are environment-specific operational checks and are not claimed as executed by this change.
