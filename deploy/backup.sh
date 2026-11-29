#!/bin/sh
# Tag Tracker - consistent local backup.
# Run on the VPS host (cron). Writes into /opt/tag-tracker/data/backups/,
# which lives on the persistent ./data bind mount.
#
# What is backed up:
#   tracker-<timestamp>.db   consistent SQLite snapshot (online backup API)
#   google_secrets.json      Google auth tokens (KEEP THIS PRIVATE, chmod 600)
#   session_secret.txt       web session signing key
#   rclone.conf              only if Google Drive backup is used
#
# Rotation: keeps the newest 14 database snapshots.
set -eu

APP_DIR=/opt/tag-tracker
cd "$APP_DIR"

TS=$(date +%Y%m%d-%H%M%S)

docker compose exec -T tracker python - "$TS" <<'PY'
import os
import shutil
import sqlite3
import sys

ts = sys.argv[1]
out_dir = "/data/backups"
os.makedirs(out_dir, exist_ok=True)

src = sqlite3.connect("/data/tracker.db")
dst_path = os.path.join(out_dir, f"tracker-{ts}.db")
dst = sqlite3.connect(dst_path)
src.backup(dst)  # consistent copy even while the poller is writing
dst.close()
src.close()
os.chmod(dst_path, 0o600)
print(f"snapshot: {dst_path}")

# Auth/config files needed to restore on a fresh machine.
for name in ("google_secrets.json", "session_secret.txt", "rclone.conf"):
    src_p = f"/data/{name}"
    if os.path.exists(src_p):
        dst_p = os.path.join(out_dir, name)
        shutil.copy2(src_p, dst_p)
        os.chmod(dst_p, 0o600)
        print(f"copied:  {name}")
PY

# Rotate: delete all but the 14 newest snapshots.
ls -1t "$APP_DIR"/data/backups/tracker-*.db 2>/dev/null | tail -n +15 | while read -r f; do
    rm -f "$f"
    echo "rotated: $f"
done

echo "backup done: $TS"
