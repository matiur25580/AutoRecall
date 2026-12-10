# M15 — Atomic supplier part-lot allocation

## Risk addressed
The allocation endpoint previously decremented a lot's remaining quantity, inserted an allocation ledger row, and wrote an audit event as separate operations. A process failure between those writes could leave inventory and its ledger/audit inconsistent. Concurrent requests also needed a database-enforced all-or-nothing reservation boundary.

## Controls
- Start a MongoDB session and run eligibility reads, inventory decrement, allocation-ledger insert, and audit insert in one transaction.
- Keep tenant, released-state, expiry, repair partner/status, and declared-part checks inside the transaction.
- Decrement with a conditional update that requires the lot to remain released, unexpired, and to have at least the requested remaining quantity.
- Preserve the unique organization/lot/repair index as the idempotency/concurrency guard for duplicate allocation attempts.
- Roll back the decrement if allocation or audit persistence fails; no compensating out-of-transaction increment is used.
- Return a conflict when another transaction consumes the available quantity or wins the unique allocation key.

## Verification
CI validation must pass typecheck, lint, tests, build, and the locked dependency audit. Operational verification should exercise concurrent allocations against a replica-set MongoDB instance, including a quantity race, duplicate lot/repair allocation, expired/blocked lot, cross-tenant repair, and injected allocation/audit persistence failure. The API requires transaction-capable MongoDB as established by M14.

## Scope
This milestone changes only the part-lot allocation write path. It does not change lot receiving, quarantine/release decisions, repair lifecycle, or supplier quality workflows.
