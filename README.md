# AutoRecall

**Enterprise Automotive Warranty, Recall & Service Network Management Platform**

AutoRecall is designed for vehicle manufacturers, importers, dealer groups, authorized service centres and after-sales teams coordinating vehicle safety campaigns, warranty claims, repair execution and customer care.

## M1 — Enterprise foundation
- npm workspaces TypeScript monorepo with React 19/Vite client and Express API.
- MongoDB/Mongoose lifecycle and Zod environment validation.
- Helmet, restricted CORS, bounded JSON parsing, generic centralized API errors and health endpoint.
- Responsive vehicle safety operations dashboard with illustrative campaign, vehicle population, repair completion and warranty metrics.
- Dockerfiles, Docker Compose, GitHub Actions CI and engineering documentation.

## M2 — Identity and service network registry
- Organization registration/login with salted scrypt password hashes and eight-hour HMAC-signed bearer tokens.
- Tenant-scoped user identity and RBAC: owner, admin, recall_manager, warranty_manager, service_network_manager, analyst and viewer.
- Organization-scoped vehicle model catalogue with unique codes, make/model/year, trim, body style, fuel type, market and class.
- Organization-scoped service partner registry with partner type, address, contact, capabilities, daily capacity and lifecycle status.
- Searchable, paginated catalogue and partner endpoints; guarded partner status transitions.
- Dashboard metrics, append-only audit history and authenticated React workspace.

## Local development
Requirements: Node.js 22+, npm and MongoDB 7+.
1. Copy `.env.example` to `.env`.
2. Set a unique high-entropy `JWT_SECRET` before using shared environments.
3. Start MongoDB locally or run `docker compose up -d mongo`.
4. Run `npm install` and `npm run dev`.

Client: http://localhost:5174 · API: http://localhost:4100/api/v1 · Health: http://localhost:4100/api/v1/health

## Validation
`npm run typecheck` · `npm test` · `npm run build`

## Scope boundaries
All M1 campaign, VIN population, repair completion and warranty metrics are illustrative. M2 delivers master data and identity only; VIN-level records, recall campaign execution, warranty adjudication, repair evidence, parts workflows, customer notifications and OEM/government feeds are future work. AutoRecall is not a certified safety system and does not replace manufacturer or regulatory review. No deployment is included.

See `docs/architecture.md`, `docs/security.md`, `docs/m2-identity-network.md` and `docs/roadmap.md`.