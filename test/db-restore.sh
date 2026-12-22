#!/usr/bin/env bash
# Uses only the ephemeral CI service container, after db/check.mjs seeds fixtures.
set -euo pipefail
container=${1:?Pass the ID of the CI PostgreSQL container}
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
docker exec "$container" pg_dump -U postgres -d postgres -Fc > "$scratch/creatortrail.dump"
docker exec "$container" createdb -U postgres creatortrail_restore
docker exec -i "$container" pg_restore -U postgres -d creatortrail_restore --exit-on-error < "$scratch/creatortrail.dump"

for table in workspace brand channel project destination pilot_import; do
  compare="COPY (SELECT row_to_json(t)::text FROM public.$table t ORDER BY 1) TO STDOUT"
  docker exec "$container" psql -X -U postgres -d postgres -v ON_ERROR_STOP=1 -c "$compare" > "$scratch/source"
  docker exec "$container" psql -X -U postgres -d creatortrail_restore -v ON_ERROR_STOP=1 -c "$compare" > "$scratch/restore"
  test -s "$scratch/source"
  diff -u "$scratch/source" "$scratch/restore"
done
echo 'Restored workspace, brand, channel, project, destination and import receipts match.'
