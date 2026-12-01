# Architecture

AutoRecall is a TypeScript npm-workspaces monorepo with a React/Vite client and Express API. MongoDB persistence is accessed through Mongoose.

## Runtime
- Client: React 19 + TypeScript + Vite, development port 5174.
- API: Express 4 + TypeScript, port 4100, versioned under /api/v1.
- Persistence: MongoDB 7 via Mongoose 8.
- Configuration: dotenv loading and Zod validation at API startup.

## Planned operational domains
1. Manufacturer identity, vehicle makes/models/model years and VIN decoding boundary.
2. Recall campaigns, defect codes, affected VIN populations and repair instructions.
3. Warranty plans, claims, adjudication, labour/parts evidence and reimbursement.
4. Dealer/service-centre network, technician assignments and repair completion.
5. Parts availability, campaign cost, customer communication and after-sales performance.

M1 dashboard campaign, VIN population, repair completion and warranty metrics are illustrative only.
