#!/usr/bin/env bash
set -euo pipefail

: "${MONGO_INITDB_ROOT_USERNAME:?MongoDB root username is required}"
: "${MONGO_INITDB_ROOT_PASSWORD:?MongoDB root password is required}"
: "${MONGO_APP_USERNAME:?MongoDB application username is required}"
: "${MONGO_APP_PASSWORD:?MongoDB application password is required}"

case "$MONGO_APP_USERNAME" in
  ""|*[!a-zA-Z0-9_-]*)
    echo "MONGO_APP_USERNAME may contain only letters, digits, underscores and hyphens" >&2
    exit 1
    ;;
esac

if [[ ! "$MONGO_APP_PASSWORD" =~ ^[A-Fa-f0-9]{64,}$ ]]; then
  echo "MONGO_APP_PASSWORD must be a hex-encoded secret of at least 32 bytes" >&2
  exit 1
fi

mongosh --quiet \
  --username "$MONGO_INITDB_ROOT_USERNAME" \
  --password "$MONGO_INITDB_ROOT_PASSWORD" \
  --authenticationDatabase admin \
  --eval "db.getSiblingDB('autorecall').createUser({user: '$MONGO_APP_USERNAME', pwd: '$MONGO_APP_PASSWORD', roles: [{role: 'readWrite', db: 'autorecall'}]})"
