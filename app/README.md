# CreatorTrail local application (M1.1)

This is the start of the Next.js / PostgreSQL app. The offline pilot in the repository root still works separately. The app currently has a landing screen and a database readiness endpoint only. No authentication, user data entry, imports, OAuth, background jobs, third-party API calls, or hosting setup. Do not expose it online.

## Run locally

Use Node 24 and Docker Compose (or a local PostgreSQL database).

```sh
cd app
docker compose up -d --wait
npm ci
npm run db:migrate
npm run dev
```

Visit http://127.0.0.1:3000. The web process and Compose database port bind to loopback. The bundled credentials are for the disposable local database only. To use a different local database set `DATABASE_URL` in the shell that runs the web process, migration, and worker. No external secrets are needed. The worker command checks database setup once and exits; it does not start a job loop.

```sh
npm run typecheck
npm run build
npm run worker
```

## Database backup drill

Stop the app if taking a backup as part of maintenance. Dump to a private, user-controlled path outside the repo; keep real backups encrypted at rest. Restore only to a **fresh** database using a trusted dump. These commands illustrate the stock Compose configuration.

```sh
umask 077
docker compose exec -T db pg_dump -U creatortrail -d creatortrail -Fc > /tmp/creatortrail-local.dump
docker compose exec -T db createdb -U creatortrail creatortrail_restore
docker compose exec -T db pg_restore --exit-on-error -U creatortrail -d creatortrail_restore < /tmp/creatortrail-local.dump
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U creatortrail -d creatortrail_restore -c 'TABLE public.creatortrail_migrations;'
```

Compare workspace counts with the backup source before considering a restore verified. Never use a restore as a substitute for an M0 JSON import. For the check script (`bash test/db-smoke.sh`), build first and set `DATABASE_URL` to a fresh test database. It deliberately checks the uninitialized state and applies migrations.

## Next increment

M1.2 adds a local owner session, workspace authorization and an idempotent, validated v1 backup import. Add a workspace-bound API only after that boundary exists. Project CRUD and goals follow.
