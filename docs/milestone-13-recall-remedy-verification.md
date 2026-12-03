# M13 — Recall Remedy Verification & Campaign Closeout

## Outcome
Require auditable verification of completed remedies before a recall campaign can be marked internally complete.

## Acceptance criteria
- Derive eligible remedy cases from tenant-scoped campaign target population and approved repair submissions.
- Record remedy verification outcome, reviewer, timestamp, reason, repair evidence references, and optional follow-up requirement.
- Enforce submitter/reviewer separation and controlled outcomes: verified, rejected, follow-up-required.
- Reconcile campaign population into explicit eligible, repair-submitted, verified, rejected, unresolved, and excluded-with-reason buckets.
- Block internal closeout while unresolved or follow-up-required cases remain unless a documented authorized exception applies.
- Preserve immutable reconciliation snapshots and append-only review events; guard duplicate VIN/campaign decisions.
- Add bounded APIs, closeout workspace, deterministic reconciliation tests, and tenant-isolation/security tests.

## Boundaries
No vehicle control, OEM/government feed, VIN decoding, owner communication, safety certification, or claim a vehicle is safe to operate.