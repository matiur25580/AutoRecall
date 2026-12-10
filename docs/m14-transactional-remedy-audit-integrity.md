# M14 — Transactional remedy and audit integrity

## Problem
Reconciliation previously created VIN-level verification cases, a reconciliation snapshot and an audit event as separate writes. Reviewer decisions and campaign closeout also wrote their business state before writing the corresponding audit event. A failure between those writes could leave an un-audited business change or a partial reconciliation.

## Controls
- Reconciliation runs in a MongoDB transaction. Its campaign/defect/VIN/remedy/repair snapshot is read in the transaction; verification cases, versioned reconciliation snapshot and audit event commit together.
- Review decisions re-read the case and its source remedy/repair inside a transaction. The expected case version remains a compare-and-set guard. The decision and its audit event commit or roll back together.
- Closeout evaluates the latest reconciliation, current VIN population, case outcomes and verified repair evidence inside a transaction. The closeout upsert and audit event commit together.
- Transaction sessions are always ended in a `finally` block.
- The API checks the MongoDB `hello` response at startup and rejects standalone deployments, which do not support multi-document transactions.
- Docker Compose initializes MongoDB as a single-node `rs0` replica set; production must use a replica set or sharded cluster.

## Operational notes
- MongoDB transactions require a replica set or sharded cluster and appropriate transaction-capable storage configuration.
- Existing standalone local MongoDB instances must be converted to a replica set or replaced with the provided Compose service before starting the API.
- Existing volumes are preserved; operators should back up data before changing MongoDB topology.
- Audit events remain application-level immutable records; access to the audit collection should be restricted to the application role and controlled operators.

## Validation
CI validates TypeScript, tests and builds. The MongoDB capability unit tests cover replica-set/mongos acceptance and standalone rejection. A deployment-level test against a real replica set is still required before production rollout.
