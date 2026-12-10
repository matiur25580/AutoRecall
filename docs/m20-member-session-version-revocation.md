# M20 — Member session-version revocation

## Problem

The M19 member lifecycle endpoint already rejected requests from inactive accounts. However, reactivating an account made its still-unexpired access token usable again because authentication checked only the current `active` flag. That meant a token issued before deactivation could regain access after reactivation.

## Control

- Add a persisted, non-negative `sessionVersion` to the organization member record; existing records resolve to version zero.
- Newly issued access tokens include the current version in the signed `ver` claim.
- Every authenticated API route reloads the member and compares the token claim with the persisted version before creating the request session.
- Every actual owner-authorized deactivation or reactivation increments the version before saving the member. Repeated requests that do not change status remain idempotent and do not increment it.
- A deactivated account is still rejected by the existing active-account filter. After reactivation, its earlier token remains stale because its signed version no longer matches. The member must sign in again to obtain a token at the new version.
- Legacy tokens without `ver` are accepted only while the persisted version remains zero; once the version is incremented, they cannot become valid again.

## Coverage

The version check is applied consistently to operations/authentication, lifecycle, warranty recovery, recall remedy execution, supplier quality and remedy verification. Unit tests cover current/stale versions, legacy claims, malformed values, incrementing, deactivation/reactivation behavior and integer exhaustion.

## Operational notes

- This uses a database read on authenticated requests, consistent with the existing active-member check.
- No background migration is required for existing members; absent values are treated as version zero.
- This does not add refresh-token rotation, MFA, distributed session storage or organization-wide session administration.
- Validation is provided by the repository's CI workflow; deployment-level session behavior still requires verification against the production MongoDB deployment.
