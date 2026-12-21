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
M0 is the offline pilot. The [M1.1 local app foundation](app/README.md) starts the React shell, local database and migrations. Workspace authorization and a repeatable import of version 1 exports follow in M1.2. M2 introduces weekly review and memory. M3 proves read-only provider integrations. Further milestones depend on measured use and provider permission. No hosted deployment is configured.
