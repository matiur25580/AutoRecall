# M19 organization member account lifecycle

Organization owners can deactivate or reactivate non-owner members within their own tenant.

- Only the authenticated `owner` role can change member status.
- The target is looked up using both its ID and the actor's authenticated organization ID.
- An owner cannot change their own status through this endpoint, and owner accounts cannot be deactivated through member management.
- Deactivation sets the existing `active` flag to false. All API authentication middleware already requires an active user, so existing access tokens stop authenticating on their next request.
- Reactivation restores access for that member; existing unexpired access tokens can authenticate again. If immediate session invalidation across reactivation is required, add token/session versioning in a future milestone.
- Each actual state change writes an audit event. Repeated requests for the current state are idempotent and do not create duplicate events.
- This does not delete member data or transfer ownership.
