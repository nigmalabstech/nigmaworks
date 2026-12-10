#!/bin/sh
# Nightly backup of the database and uploaded photos. Keeps KEEP_DAYS days (default 7).
# Run from cron on the server (see docs/DEPLOY.md); copy BACKUP_DIR off the server too.
set -eu
cd "$(dirname "$0")"

DEST=${BACKUP_DIR:-/var/backups/nigmaworks}
KEEP_DAYS=${KEEP_DAYS:-7}
STAMP=$(date +%Y-%m-%d_%H%M)
compose() { docker compose -f docker-compose.prod.yml --env-file production.env "$@"; }

mkdir -p "$DEST"
compose exec -T postgres pg_dump -U nigmaworks --format=custom nigmaworks > "$DEST/db_$STAMP.dump"
compose exec -T api tar -czf - -C /data uploads > "$DEST/uploads_$STAMP.tar.gz"

find "$DEST" -name 'db_*.dump' -mtime +"$KEEP_DAYS" -delete
find "$DEST" -name 'uploads_*.tar.gz' -mtime +"$KEEP_DAYS" -delete
echo "Backed up to $DEST ($STAMP)"
