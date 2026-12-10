# M19 organization member account lifecycle

Organization owners can deactivate or reactivate non-owner members within their own tenant.

- Only the authenticated `owner` role can change member status.
- The target is looked up using both its ID and the actor's authenticated organization ID.
- An owner cannot change their own status through this endpoint, and owner accounts cannot be deactivated through member management.
- Deactivation sets the existing `active` flag to false. All API authentication middleware already requires an active user, so existing access tokens stop authenticating on their next request.
- Every actual activation-state change increments the member's persisted `sessionVersion`. Access tokens carry the version issued at sign-in, and every API route compares it with the current database value. Deactivation therefore invalidates existing tokens immediately; reactivation does not make those older tokens valid again. The member must sign in again to receive a token at the new version.
- Tokens issued before this control existed remain compatible only while the account's version is still zero; the first lifecycle change invalidates them.
- Each actual state change writes an audit event. Repeated requests for the current state are idempotent and do not create duplicate events.
- This does not delete member data or transfer ownership.
