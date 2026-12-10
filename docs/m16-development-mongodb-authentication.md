# M16 — Development MongoDB authentication

## Scope
This milestone removes anonymous access from the local Docker Compose MongoDB service while retaining the single-node replica set required by transactional workflows.

## Authentication model
- MongoDB authorization is enabled through a private replica-set keyfile.
- The keyfile is generated at container startup and persisted in the Docker named `autorecall_mongo_config` volume. It is not checked into the repository or mounted from the host.
- `MONGO_INITDB_ROOT_USERNAME` and `MONGO_INITDB_ROOT_PASSWORD` create the administrative account during first-time database initialization.
- The initialization script creates `MONGO_APP_USERNAME` with only `readWrite` on the `autorecall` database. The API receives this account, not the root account.
- The healthcheck authenticates with the administrative account and initializes/checks the replica set.
- Host port 27017 is published only on loopback.
- API configuration rejects credential-free MongoDB URIs.

## Local setup
1. Copy `.env.example` to `.env`.
2. Generate two independent secrets using `openssl rand -hex 32`; use one for `MONGO_INITDB_ROOT_PASSWORD` and the other for `MONGO_APP_PASSWORD`.
3. Keep the app username consistent with `MONGO_APP_USERNAME`. Set `MONGODB_URI` to the same app username/password with `authSource=autorecall` and `replicaSet=rs0`.
4. Set a separate high-entropy `JWT_SECRET`.
5. Run `docker compose up -d mongo`. The app user is provisioned only when the MongoDB data volume is first initialized.
6. Run `npm ci` and `npm run dev`.

Do not reuse the root password as the app password. Passwords must be hex-encoded so they can safely appear in a MongoDB URI without URL-escaping ambiguity.

## Verification checklist
- Confirm MongoDB reports authorization enabled and the replica set is initialized.
- Confirm unauthenticated `mongosh` access is rejected.
- Confirm the application account can read/write in `autorecall` but cannot access administrative databases or perform user administration.
- Confirm the API connects using the app account and transaction capability check still succeeds.
- Confirm a credential-free `MONGODB_URI` fails environment validation.
- Confirm the root password and generated keyfile are absent from tracked files and Git history.

These runtime checks require a local Docker environment and are not claimed as executed by this repository change. CI covers URI validation, typechecking, tests, dependency audit and builds.

## Existing local volumes
This change does not silently migrate a previously initialized unauthenticated MongoDB data volume. Back up existing local data and plan a controlled credential/keyfile migration before enabling authorization on that volume. Do not remove the volume to bypass migration; doing so deletes local database data.

## Deployment boundary
This is a local development Compose baseline. Production and shared environments must use managed secret storage, authenticated TLS connections, least-privilege database users, network restrictions, tested backups and an independently managed replica-set keyfile. Do not reuse local credentials or key material in deployed environments.
