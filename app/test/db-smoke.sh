#!/usr/bin/env bash
# Run against a fresh PostgreSQL database; never point this at real data.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${DATABASE_URL:?Set DATABASE_URL to a fresh test database}"
base=http://127.0.0.1:3120
log=$(mktemp)
npm run start -- --port 3120 >"$log" 2>&1 &
server=$!
trap 'pkill -P "$server" 2>/dev/null || true; kill "$server" 2>/dev/null || true; rm -f "$log"' EXIT
for attempt in {1..30}; do
  if curl -fsS "$base/" > /dev/null 2>&1; then break; fi
  sleep 1
done
page=$(curl -fsS "$base/")
grep -F 'Make the next thing count.' <<<"$page" > /dev/null
test "$(curl -sS -o /dev/null -w '%{http_code}' "$base/api/health")" = 503
if npm run worker; then echo 'Unexpected worker readiness before migration'; exit 1; fi
npm run db:migrate
npm run db:migrate
npm run worker
test "$(curl -fsS "$base/api/health")" = '{"status":"ready"}'
node --input-type=module <<'CHECK'
import assert from "node:assert/strict";
import { pool } from "./db/connection.mjs";
try {
  const { rows } = await pool.query("SELECT filename FROM public.creatortrail_migrations");
  assert.deepEqual(rows, [{ filename: "001_workspaces.sql" }]);
} finally {
  await pool.end();
}
CHECK
echo 'CreatorTrail database smoke passed.'
