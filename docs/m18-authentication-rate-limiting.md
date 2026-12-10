# M18 authentication endpoint rate limiting

- Registration and login requests share a per-client-IP sliding fixed window: at most 10 requests per 15 minutes.
- Rejected requests return HTTP 429, a stable `AUTH_RATE_LIMITED` error code and a `Retry-After` header.
- Forwarded IP headers are not trusted by default; deployments behind a reverse proxy must configure Express `trust proxy` only for their known proxy topology.
- The in-process limiter expires old windows and caps its key store at 10,000 entries, failing closed at capacity to prevent unbounded memory growth.
- This is a single-process safety control, not a distributed quota. Multi-instance production deployments must enforce equivalent or stronger shared rate limits at a trusted API gateway/load balancer before traffic is distributed. Process restarts reset this in-memory counter.
- Rate limits are deliberately applied to both registration and login; account-level lockouts are avoided so an attacker cannot trivially deny service to a known user.
