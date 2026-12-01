# M5/M6 — Campaign and service partner intelligence

## M5: Campaign effectiveness
`GET /api/v1/intelligence/campaign-effectiveness` returns up to 200 recent organization-scoped recall campaigns with campaign status/severity, eligible active VIN count, linked warranty claim count, repair completion and communication workflow readiness.

The deterministic score uses measurable signal groups:
- Repair completion: 50% weight.
- Claim resolution: 30% weight.
- Communication readiness: 20% weight.

For each group, the rate is completed/resolved/approved-or-queued records divided by the relevant recorded total. If a group has no records, its weight is excluded and the remaining weights are normalized. If no measurable groups exist, the score is `null` with `no_data` coverage; the service does not invent a score. Partial signal availability is labelled `partial`.

Eligible VIN counts use the tenant's active VIN registry and confirmed defect targeting (make/model, model years and markets). If the linked confirmed defect cannot be resolved, eligible count is zero rather than a broad all-vehicle count.

## M6: Service partner performance
`GET /api/v1/intelligence/service-partner-performance` returns up to 300 organization-scoped service partners with recorded claims, repair orders, reopened repairs and parts inventory availability.

The deterministic score uses repair completion (50%), claim resolution (25%), first-time repair quality (15%) and parts availability (10%). Missing groups are excluded and remaining weights normalized. Reopened repairs reduce first-time quality. No measurable records produce a `null` score with `no_data` coverage. Responses include component rates and contributions for explainability.

## Tenant and data boundaries
Both endpoints use the authenticated session's organization ID; callers cannot supply a tenant ID. Each underlying query includes that organization ID. The endpoints are read-only and do not mutate claims, repairs, inventory, VINs or campaigns. They use internal operational records only—no OEM/government data feeds, VIN decoding, external communications, vehicle control, contractual SLA verification or regulatory certification.

Scores are prioritization aids based on recorded data quality and coverage, not safety certification, legal conclusions or a guarantee of partner quality. Communication readiness is a count of workflow records marked approved, queued or sent; this does not mean this release transmits customer communications.

## Validation
From the repository root run `npm run typecheck`, `npm test` and `npm run build`. CI runs all three on pull requests and main-branch pushes.
