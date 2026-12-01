# AutoRecall

**Enterprise Automotive Warranty, Recall & Service Network Management Platform**

AutoRecall is designed for vehicle manufacturers, importers, dealer groups, authorized service centres and after-sales teams coordinating vehicle safety campaigns, warranty claims, repair execution and customer care.

## Delivered milestones

### M1 — Enterprise foundation
- TypeScript npm-workspaces monorepo with React 19/Vite client and Express API.
- MongoDB/Mongoose lifecycle and Zod environment validation.
- Helmet, restricted CORS, bounded JSON parsing, generic centralized API errors and health endpoint.
- Responsive vehicle safety operations dashboard using clearly illustrative recall and warranty data.
- Dockerfiles, Docker Compose, GitHub Actions CI and architecture/security documentation.

### M2 — Identity and vehicle/service network registry
- Organization registration/login with scrypt password hashing and expiring HMAC access tokens.
- Persisted identity, organization-derived tenant isolation and owner/admin/recall-manager/warranty-manager/service-network-manager/analyst/viewer roles.
- Owner/admin member creation and role assignment.
- Tenant-scoped vehicle make/model/year catalogue with market, body-style and fuel metadata.
- Tenant-scoped service partner registry with partner type, location, contact, repair capabilities and daily capacity.
- Guarded partner lifecycle, search/pagination, dashboard metrics and append-only audit events.
- Authenticated React workspace for vehicle and service partner operations.

## Local development
Requirements: Node.js 22+, npm and MongoDB 7+.
1. Copy `.env.example` to `.env` and set a unique high-entropy `JWT_SECRET` (at least 32 characters).
2. Start MongoDB locally or run `docker compose up -d mongo`.
3. Run `npm install` and `npm run dev`.

Client: http://localhost:5174 · API: http://localhost:4100/api/v1 · Health: http://localhost:4100/api/v1/health

## Validation
`npm run typecheck` · `npm test` · `npm run build`

## Scope boundaries
M1 dashboard data is illustrative. M2 establishes identity and vehicle/service partner master data; it does not yet implement VIN decoding, individual vehicle records, recall campaign execution, warranty adjudication, repair evidence, customer notifications or OEM/government data feeds. No deployment is included. Vehicle safety and regulatory decisions require manufacturer and qualified engineering review.

See `docs/architecture.md`, `docs/security.md`, `docs/m2-identity-network.md` and `docs/roadmap.md`.
