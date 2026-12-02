# AutoRecall architecture

AutoRecall is a TypeScript npm-workspaces monorepo with a React 19/Vite client and Express API. MongoDB persistence is accessed through Mongoose.

## Runtime
- Client: React 19 + TypeScript + Vite, development port 5174.
- API: Express 4 + TypeScript, versioned under `/api/v1`.
- Persistence: MongoDB 7 via Mongoose 8.
- Configuration: dotenv loading and Zod validation at API startup.

## M2 identity and organization tenancy
The M2 operational API is mounted at `/api/v1` in `server/src/routes/operations.ts`.
- Organizations are created during registration; users belong to one organization and receive a role.
- Roles: owner, admin, recall_manager, warranty_manager, service_network_manager, analyst and viewer.
- Passwords use salted scrypt hashes. Signed HMAC-SHA256 bearer tokens expire after eight hours.
- Middleware resolves the active user from the verified token and derives the organization identifier and role from the persisted user record.
- Vehicle and service partner list/create/status queries include the authenticated organization identifier; client-supplied tenant IDs are not accepted.
- Vehicle catalogue records describe make/model/model year, trim, body style, fuel type, market and vehicle class. VIN-level records are deferred to M3.
- Service partner records capture type, location, contact, capabilities, daily capacity and lifecycle status.
- Vehicle and partner lifecycle changes, organization creation, member creation and other operations are recorded in an immutable audit collection.
- Owner/admin manage members; recall/warranty managers maintain vehicle catalogue; service-network managers maintain partner status and registry; viewer access is read-only.

## M2 API outline
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- `GET/POST /api/v1/members`
- `GET/POST /api/v1/vehicles`, `PATCH /api/v1/vehicles/:id/status`
- `GET/POST /api/v1/service-partners`, `PATCH /api/v1/service-partners/:id/status`
- `GET /api/v1/dashboard`, `GET /api/v1/audit`

M1 dashboard campaign, VIN population, repair completion and warranty metrics are illustrative only. M2 does not implement VIN decoding, campaign execution, warranty adjudication, customer notifications or external OEM/government feeds.
## M7/M8 warranty recovery
- The warranty recovery router re-verifies the signed bearer token and reloads the active user, then derives organization and role from that persisted record.
- Recovery cases reference paid, tenant-owned warranty claims and inherit the linked claim's currency. Organization-scoped unique indexes prevent duplicate recovery codes and duplicate recovery cases for one claim.
- Recovery transitions are reasoned and bounded by the paid claim amount. Immutable recovery events and the shared audit stream record each state change and receipt.
- Recovery intelligence groups all monetary values by currency; it never sums unlike currencies or performs FX conversion.
