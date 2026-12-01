# M5/M6 — Campaign and service partner intelligence

## M5: Campaign effectiveness
`GET /api/v1/intelligence/campaign-effectiveness` summarizes each organization campaign using its linked defect targeting, current active VIN registry, warranty claims, repair orders and internal communication workflow records.

The score uses available signal groups: repair completion (50%), claim resolution (30%) and communication approval/queue readiness (20%). When a signal group has no records, remaining weights are normalized across available groups. When all groups have no records, score is null and coverage is `no_data` rather than an invented zero or success. Eligible VIN counts are derived from current registry records matching defect make/model/year/market criteria.

## M6: Service partner performance
`GET /api/v1/intelligence/service-partner-performance` summarizes each organization service partner using claims, repair orders and parts stock. Available score components are repair completion (50%), claim resolution (25%), first-time quality (15%; reopened repair orders reduce the rate) and parts availability (10%). Missing signal groups are reweighted; partners without operational records remain unscored.

## Security and interpretation
Both endpoints require an authenticated organization session and scope every query to that organization. Results are derived only from recorded AutoRecall data. Communication approval/queue records are not proof that owners received a message; no outbound delivery integration is added. Scores do not certify campaign effectiveness, partner quality, contractual SLA compliance or vehicle safety. Manufacturer and regulator decisions remain authoritative.
