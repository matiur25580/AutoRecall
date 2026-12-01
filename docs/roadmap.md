# Product roadmap

- **M1 — Enterprise foundation:** TypeScript MERN monorepo, environment/database lifecycle, security baseline, CI, containers, documentation and vehicle safety operations dashboard shell.
- **M2 — Identity and service network registry:** organization identity, tenant-scoped vehicle make/model catalogue, service partner master data, role permissions and audit history.
- **M3 — Warranty and recall campaign operations:** VIN-level vehicle population, confirmed-defect registry, approval-gated recall campaigns, warranty claim intake and reasoned adjudication, repair orders, evidence references and repair completion.
- **M4 — Recall response and after-sales intelligence:** parts inventory/readiness by service partner, approved communication queue, campaign/claim/repair/parts operational metrics and audit-backed decisions.

- **M5 — Campaign effectiveness intelligence:** target-population context, claim/repair progress, approved communication readiness and explainable campaign scoring.\n- **M6 — Service partner performance intelligence:** repair completion, claim resolution, reopened repair signals and parts availability with component score breakdowns.\n\n- **M5 — Campaign effectiveness intelligence:** explainable campaign response scores from VIN eligibility, claims, repair completion and approved communication workflow signals.
- **M6 — Service partner performance intelligence:** partner performance scores from repair completion, claim resolution, reopened repairs and available parts.

All VIN, claim, repair, defect, campaign, parts and communication records are tenant-scoped from the authenticated database user. Customer communications are metadata/queue workflows only: this release does not send email/SMS, contact owners, query OEM/government feeds, decode VINs, control vehicles or certify safety outcomes. Manufacturer and qualified regulatory review remains mandatory.