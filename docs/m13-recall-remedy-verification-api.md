# API reference — M13 remedy verification

All endpoints require an authenticated bearer token; tenant scope is loaded from the active persisted user.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/campaigns/:id/remedy-verification/reconciliation` | Live reconciliation counts |
| POST | `/api/v1/campaigns/:id/remedy-verification/reconcile` | Create target cases and immutable snapshot |
| GET | `/api/v1/campaigns/:id/remedy-verification/cases?outcome=&page=&limit=` | Filtered case list, max page size 100 |
| PATCH | `/api/v1/remedy-verification/:id/decision` | Independent verified/rejected/follow-up decision |
| POST | `/api/v1/campaigns/:id/closeout/approve` | Internal closeout approval |
| PATCH | `/api/v1/campaigns/:id/decision` | Existing lifecycle; completion now requires approved closeout |

Decision body: `decision`, `reason` (12–1000 chars), `expectedVersion`. Closeout body: optional `exceptionReason`; required with 40+ characters when unresolved/follow-up cases remain and accepted only for owner/admin roles.
