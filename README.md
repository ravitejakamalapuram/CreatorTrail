# CreatorTrail
Plan the next video, track where it went and remember what to try next.

[Execution blueprint and acceptance criteria](docs/BLUEPRINT.md) · [Architecture, contracts and operations](docs/ENGINEERING.md) · [Checks](../../actions)

## Try the offline pilot
Download [CreatorTrail.html](CreatorTrail.html) using GitHub’s Download raw file button. Open the saved file in Chrome on your Mac. No account, server, dependency install or API key required.

1. Select **Try examples** in an empty workspace or create a project.
2. Move a video through script, production and ready. After publishing elsewhere, mark each destination separately. These buttons only update your local record.
3. If you entered a test question, record a decision and evidence after logging all releases. The project keeps the result.
4. Export a JSON backup before moving or replacing the file. Restore replaces the current workspace after confirmation. Remove examples individually to start clean.

The top three actions prioritize pending distribution, then reviews, then more advanced production stages. Ties use creation order. Spend is a single INR amount per project. Counts are all-time. No live analytics, AI, publishing or server sync yet.

Use one tab and one browser profile. Data stays in browser local storage, which can be cleared or unavailable for local files. Export frequently. Backups are plain text. Keep them private and outside the repository.

## Develop
Use Node 24. Edit src, then regenerate the standalone file and commit both. The build strips TypeScript syntax. It does not type-check.

    node --test test/rules.test.mjs
    node build.mjs
    git diff --exit-code CreatorTrail.html

For the optional browser smoke test use a Python virtual environment with Playwright installed.

    python -m playwright install chromium
    python test/smoke.py

## Delivery status
M0 is the offline pilot. M1 starts with the React shell, local database, workspace boundaries and a repeatable import of version 1 exports. M2 introduces weekly review and memory. M3 proves read-only provider integrations. Further milestones depend on measured use and provider permission. No hosted deployment is configured.

## M1 Studio preview
The React dashboard runs locally. Use Node 24. Run npm ci, then npm run dev and visit http://127.0.0.1:3000. Run npm run preview for the self-contained CreatorTrail-Studio.html. The same preview and desktop and phone captures are in the studio artifact from Actions. Select Start empty before adding personal work, or import a v1 JSON file. Import replaces the studio copy after confirmation. The original pilot storage is untouched. Export before switching browsers, file paths or ports. No external publishing occurs.

The PostgreSQL foundation is separate from the browser store. To exercise the operator import on a Mac with Docker Compose, set POSTGRES_PASSWORD to a unique local value and DATABASE_URL to the matching local postgres connection string. Keep both out of Git. Then run:

    docker compose up -d --wait
    docker compose exec -T db psql -U postgres -d creatortrail -v ON_ERROR_STOP=1 < db/001.sql
    docker compose exec db psql -U postgres -d creatortrail -c "INSERT INTO workspace VALUES (gen_random_uuid(),'Studio') RETURNING id"
    node db/import.mjs backup.json
    node db/import.mjs backup.json WORKSPACE_UUID --commit

Replace WORKSPACE_UUID with the returned ID. A byte-identical backup imports once per workspace. A changed file containing an existing ID rolls back the entire import. Keep the source backup. Access control, worker processes, goal tracking and two-way database sync are pending. Do not expose the local service publicly.

## Verify a database backup

Only restore trusted backups into a fresh database. Keep dumps outside Git and encrypt real backups at rest. With the local Compose database running:

    umask 077
    docker compose exec -T db pg_dump -U postgres -d creatortrail -Fc > "$HOME/creatortrail-local.dump"
    docker compose exec -T db createdb -U postgres creatortrail_restore
    docker compose exec -T db pg_restore --exit-on-error -U postgres -d creatortrail_restore < "$HOME/creatortrail-local.dump"

Inspect the restored workspaces and project counts before adopting the restored database. CI separately checks that an isolated restore reproduces all four tables from its synthetic test data.
