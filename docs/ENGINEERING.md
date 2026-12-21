# Engineering decisions and operations

## Boundaries
M0 is a disposable offline UI around reusable typed rules and a versioned export. Browser storage is single-user, unencrypted, last writer wins. Use one tab and export regularly. No secrets or sensitive data. M1 replaces storage via an import adapter. Keep the original backup until reconciliation. Never deploy M0 as a multiuser service.

Target a modular monolith. Next.js App Router, strict TypeScript, accessible components, PostgreSQL, reviewed SQL migrations and Prisma for common queries. One web process and one worker from the same commit, one database. No network calls inside transactions. UI → authenticated route → use case → workspace-scoped repository. The worker calls the same use cases under explicit workspace and job context. Only adapters understand provider payloads. Keep planning pure and independent of providers.

## Data contracts
Use UUIDs, UTC instants, timezone for calendar boundaries and optimistic revision on mutable aggregates. Every owned row includes workspace_id. Composite foreign keys include that boundary. Index workspace first. Separate provider material so its purge cannot destroy creator-authored projects. Reconcile the earlier SQL and OpenAPI against this model at M1, do not apply the old draft blindly.

| Aggregate | Key invariants |
|---|---|
| Workspace, membership, account_access | Unique user and workspace membership. Check account ACL as well as workspace membership |
| Series, project, project_version, asset_ref | Immutable version per project and sequence. Current version pointer. Assets are references with rights notes |
| Destination, publication, external_link | Destination binds project, account and variant. Unique external post within account. Detach external references on purge |
| Expense, income, allocation | Signed integer minor units, currency, incurred date, source and unique import key. Allocation never exceeds expense |
| Goal, revision, checkin, action | Immutable unit and period semantics. Link correction to predecessor. Recompute only manual progress |
| Experiment, arm, observation, decision, lesson | Project version per arm, review date and confounders. Supersede rather than overwrite decisions |
| Review, recommendation, notification | Unique period and workspace review. Stable reason code and source reference per suggestion. Snooze expiry |
| Grant, account, capability, content, metric_definition, observation_native | Versioned unit, period, scope, dimensions and provider timezone. Store source coverage and expiry, no invented zeros |
| Job, outbox, receipt, audit | Unique operation key, next run, lease owner, fence, attempt count. Audit identifiers only |

## API increments
Version under /api/v1/workspaces/{workspaceId}. Start with GET today?date=, GET/POST projects, PATCH projects/{id}, POST projects/{id}/destinations, POST expenses, POST imports/preview and POST imports/commit. Next add goals, actions, experiments, reviews and lessons. Then add accounts, jobs, content and native reports. Use cursor pagination with stable ID tie-breakers. Writes take a client operation ID, scoped to actor and workspace, and store request digest and result atomically. Same ID and different body returns 409. PATCH uses If-Match, stale version returns 412. Validate payloads server-side. Use 422 for invalid fields and 404 for inaccessible objects. Publish contract examples and negative cases before each UI integration.

## Decisions and AI
Today v2 candidates come from due commitments, missing distributions, review dates and work in progress. Remove dismissed, blocked and snoozed items. Sort overdue first, then due date, then ready distribution, review and production, then stable ID. Keep one per project and show three with a reason and direct action. Retain full queue. A lesson must cite a creator decision. AI may rewrite a suggestion or propose a draft, never mutate work, authorize spending or infer causality. Keep provider data out until separately approved. Treat imported content as untrusted. Validate structured responses against known IDs.

## Provider and failure model
Per-adapter contract covers discover, capabilities, pageContent, pageReport and disconnect. Record API version, required scope, consent, field semantics, refresh interval, expiry and approved uses per capability before enabling. Separate sign-in from provider grants. Use established OAuth libraries, session-bound single-use state, PKCE where supported, server-held encrypted tokens and key rotation. Recheck permission on reads and before commits. On unlink increment generation, block reads, cancel jobs and purge dependent rows. Maintain deletion ledger for backup recovery.

Commit business writes and outbox in one transaction. Claim due jobs using SKIP LOCKED. Lease, heartbeat and validate fence on commit. Upsert a page and its checkpoint together. Honor provider retry delays, use capped jitter and dead-letter after bounded retries. Pause on revoked access. Full reconciliation only after complete pagination. External writes require separate consent and immutable approval. Never blindly retry a publication with ambiguous status.

## Free-first operations and release
| Stage | Resources | Cost controls |
|---|---|---|
| M0 | Browser and optional Node 24 | No network, no build service, no accounts |
| M1–M3 | Mac, local containers or native Postgres, local disk, optional local worker | Bind loopback, cap concurrency and API usage. Catch up on wake. Encrypted backups on user-controlled storage |
| M4–M5 | Optional local inference, explicit external keys | Default external spend zero. Per-job estimate, hard budget reservation, receipt and release on failure |
| M6 | Choose hosting only after profiling | Compare one small host plus managed DB against split hosting for background work, egress, backups and sleep. Set approved budget and alerts before provisioning |

Measure queue age, sync lag, quota, error class, read p95 and backup age. Never log credentials, prompts or raw responses. Test 10 accounts, 10k posts and 90 days on 4 CPU/8 GB. Target cached p95 below 1.5 s. Profile queries before adding caches. Increase worker replicas on sustained lag within quota. Add object storage only for approved asset hosting. Move to a broker only after measured database queue contention.

Before each release run type checks, rules, migrations on clean and prior schema, API authorization matrix, fixture replays, browser flows and keyboard/mobile checks as applicable. Use expand → migrate → contract. Disable new writes by flag, roll back application, replay idempotent jobs and verify counts. Rehearse encrypted restore to an isolated DB and reapply deletion ledger before reconnecting. Hosted targets are 24h recovery point and 4h recovery time. No uptime guarantee from a sleeping Mac.
