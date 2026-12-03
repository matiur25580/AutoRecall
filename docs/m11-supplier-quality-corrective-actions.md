# M11 — Supplier quality corrective action governance

## Scope
Internal quality workflow for supplier-related issues discovered against tenant-owned part lots. A case snapshots its source lot, part number and service partner so later catalogue changes cannot rewrite provenance.

## Lifecycle
- Authorized quality/recall managers open a case against a tenant-scoped received lot.
- An active organization member with a quality-capable role is assigned; a due date, severity and reason are required.
- Assigned owner records containment actions, response summary and evidence references.
- A different authorized reviewer verifies the response or returns it for rework. Requester and response author cannot review their own response.
- State changes use conditional updates; append-only event snapshots and organization audit records capture transitions.
- Evidence metadata only: `vault://`, `s3://`, `gs://`. No evidence bytes are uploaded or served.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/supplier-corrective-actions?status=open&page=1&limit=25` | Tenant-scoped case register |
| POST | `/api/v1/supplier-corrective-actions` | Open case against a part lot |
| POST | `/api/v1/supplier-corrective-actions/:id/response` | Record containment and response |
| PATCH | `/api/v1/supplier-corrective-actions/:id/decision` | Independent verification or rework |

## Boundaries
This is an internal supplier-quality governance record. It does not contact suppliers, block or release inventory automatically, issue purchase orders, certify component authenticity or safety, or replace manufacturer/regulatory review.
