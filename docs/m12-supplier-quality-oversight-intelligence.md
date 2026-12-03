# M12 — Supplier quality oversight intelligence

## Purpose
Give tenant operators a deterministic view of supplier corrective-action workload and due-date exposure using the M11 case register. This is operational oversight, not a product-safety or regulatory conclusion.

## API
- `GET /api/v1/supplier-quality-oversight`
- Requires the existing bearer-authenticated session.
- Organization scope is derived from the active database user; no organization identifier is accepted from the client.
- Returns an `asOf` timestamp, a fixed seven-day `dueSoonThrough` timestamp, lifecycle counts, and up to 50 overdue case summaries.
- Overdue and due-soon calculations include only `open` and `rework_required` cases. `response_submitted`, verified, and closed cases are not counted as supplier-response overdue.
- Overdue detail is sorted by earliest due date first, with a stable ID tie-breaker, and bounded to 50 records.
- Overdue age is whole elapsed days, floored and never negative.

## Dashboard
The Supplier Quality Oversight workspace presents lifecycle counts, critical active cases, due-soon exposure, and the oldest overdue cases. It includes explicit no-data handling and states the calculation boundary.

## Controls and limitations
- Read-only aggregate and detail queries; no case status is mutated.
- All queries include the authenticated organization scope.
- Uses operator-entered case severity and due dates; does not infer supplier fault, containment effectiveness, recall risk, safety status, or regulatory compliance.
- Does not send supplier notifications, make external calls, or create automated escalation.
- Case detail is capped to avoid unbounded response payloads.

## Validation
Pure calculation tests cover the seven-day horizon, whole-day overdue age, and eligible active statuses. Repository CI remains the final gate for typecheck, test, and build validation.
