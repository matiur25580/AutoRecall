# AutoRecall

**Enterprise Automotive Warranty, Recall & Service Network Management Platform**

AutoRecall is designed for vehicle manufacturers, importers, dealer groups, authorized service centres and after-sales teams coordinating vehicle safety campaigns, warranty claims, repair execution and customer care.

## M1 foundation delivered
- npm workspaces TypeScript monorepo with React 19/Vite client and Express API.
- MongoDB/Mongoose connection lifecycle and Zod environment validation.
- Helmet, restricted CORS, bounded JSON parsing, generic centralized API errors and health endpoint.
- Responsive vehicle safety operations dashboard covering recall campaigns, affected vehicle populations, repair completion and warranty activity using illustrative sample data.
- Dockerfiles, Docker Compose, GitHub Actions CI, architecture/security documentation and product roadmap.

## Local development
Requirements: Node.js 22+, npm and MongoDB 7+.
1. Copy `.env.example` to `.env`.
2. Start MongoDB locally or run `docker compose up -d mongo`.
3. Run `npm install` and `npm run dev`.

Client: http://localhost:5174 · API: http://localhost:4100/api/v1 · Health: http://localhost:4100/api/v1/health

## Validation
`npm run typecheck` · `npm test` · `npm run build`

## Scope boundaries
M1 is a foundation and dashboard preview, not a live automotive safety system. All campaign identifiers, vehicle populations, repair completion, severity and warranty metrics shown in the UI are illustrative. Authentication, tenant-scoped vehicle/service partner registries, VIN population management, recall campaign execution, warranty claims and dealer repair workflows are planned for later milestones. No deployment, live VIN decoder, OEM recall feed or customer notification integration is included.

See `docs/architecture.md`, `docs/security.md` and `docs/roadmap.md`. Safety decisions and regulatory obligations require manufacturer and qualified engineering review.
