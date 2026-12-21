# CreatorTrail • Execution blueprint
21 Dec 2026 • Product direction v2 • Local pilot → hosted product

## Decision and scope
Serve a solo creator producing repeatable short-form series across several accounts. The first screen should answer “What should I finish today, why, and what did I learn last time?” Keep the underlying project independent of any platform. A creator can record work before signing into a network. Use read-only integrations first. No paid service, compulsory inference, cloud account or scheduled job is required for the initial pilot. Name is provisional pending clearance.

Start with one weekly commitment, one reusable project, one entry per intended publication and one decision after review. A production goal counts distinct finished projects. A distribution goal counts distinct releases. Never silently substitute one for the other. Keep external outcomes such as subscribers separate from creator-controlled commitments. A task is complete when the creator confirms it, even if a network is unavailable.

## A concrete week
On Monday choose three original videos. Open a project for a story, record the hook and estimated effort, choose YouTube and Instagram, and link a question about the opening. Tuesday record a generation attempt including failed spend. Wednesday mark the master ready, record each release separately and attach its URL. A remaining release becomes a suggested action, never an automatic post. On Sunday look at each network separately, record a decision with supporting examples, schedule the next test and carry unresolved work forward once. A repeatable lesson can be surfaced on the next brief after confirmation.

## Screens and acceptance
| Screen | Critical path | Failure to design for |
|---|---|---|
| Today | Choose brand, review up to three priorities, inspect reason, act, defer or dismiss, see remaining queue | Empty workspace offers first project. No duplicate suggestions on reload |
| Studio | Idea → script → production → ready → archived, versions, language, prompts, model and assets by reference | Reopening a master preserves release history. No raw video storage by default |
| Distribution | Link many platform posts to one master by explicit choice. Inspect pending, published and removed | Ambiguous matches require confirmation. Same external ID cannot attach twice per account |
| Goals | Choose output or outcome, timezone, target and period. Check in or revise | A correction supersedes an event. No double count on retries |
| Review | Inspect work, evidence, cost and open tests. Save repeat, revise, stop or inconclusive | Missing evidence stays unknown. Closing twice has no side effects |
| Memory | Search lessons by series, language and topic, inspect source, expire or override | Conflicting findings remain visible. No automatic universal rule |
| Accounts | Connect, select assets, inspect scope, freshness, last error, reconnect or purge | Partial access works. Revocation blocks cached reads immediately |
| Business | Expense ledger per attempt and subscription, manually entered income, separate currencies | No ambiguous mixed-currency sums or implicit allocation |
| Settings | Backup, restore, delete, privacy, optional AI and spending controls | Restore preview counts and validates before change |

## Execution backlog
Read top to bottom within each milestone. Each row is a pull request or a small epic to split at the listed boundaries. Dependencies are IDs. MVP ends at M3. M4 onward is conditional on the pilot. Existing SM numbers reference the December 19 planning set, not completed code.

| ID | Depends | Deliverable | Acceptance and regression check |
|---|---|---|---|
| M0.1 | — | Offline vertical slice, Today rules, project stages, manual destinations, INR spend, experiment note and JSON backup | Create, advance, distribute twice, reload and restore without duplicate projects. Reject corrupt backup |
| M0.2 | 0.1 | Test rules with synthetic fixtures and browser smoke, empty and mobile states | No remote calls. Reload survives. Escape user text. CI runs domain checks |
| M1.1 | 0.2 | React/Next.js TypeScript shell, local Compose Postgres, SQL migrations, application and worker entry points (SM005–009) | Clean boot with no provider secrets. Database restore rehearsed. Local binding only |
| M1.2 | 1.1 | Workspace, owner, account grants, session and access checks. Import v1 JSON through a validated transaction | Repeat import identical. Foreign workspace IDs denied on every route, including background work |
| M1.3 | 1.2 | Projects, versions, series, language, brief, assets, publication links, archive and restore | One project can link two platforms and multiple accounts. Remove a link without losing master |
| M1.4 | 1.3 | Expense ledger in minor units including retries, refunds and subscriptions. CSV import with preview | Duplicate upload safe. Refund reconciles. Preserve currency. CSV export neutralizes formulas |
| M1.5 | 1.3 | Weekly goals, dated check-ins, due tasks and revisions (SM029–033) | Test Sunday boundary in Asia/Kolkata, time change elsewhere, corrections and reopened tasks |
| M1.6 | 1.5 | Today rules v2, explicit reasons, snooze, inbox and reminders (SM034–035) | Deduplicate by workspace, object, action and period. Resume after sleep without alert storm |
| M2.1 | 1.3 | Experiment hypothesis, changed variable, comparison, project arms, observation window and decision | Cannot close without outcome or explicit inconclusive reason. No statistical claims from uncontrolled comparisons |
| M2.2 | 2.1,1.6 | Weekly review with carryover, editable lessons and provenance (SM045) | One review per workspace/week. Superseded lesson disappears from future recommendations |
| M2.3 | 2.2 | Start 30-day pilot, record time and accepted/deferred actions locally | User can export weekly decisions and delete events. Compare with baseline below |
| M3.1 | 1.2 | Prove YouTube read-only access first, Instagram professional second (SM001–002,004) | Verify real account, current scope, supported fields, retention, quotas, pagination, denial and reconnect. Block only unsupported capability |
| M3.2 | 3.1 | OAuth, encrypted credential storage, account selection, resumable job worker, unlink and purge (SM010–013,016–019,028,036–037) | Token refresh race, worker crash, 429 and revoke during sync cannot leak or duplicate data |
| M3.3 | 3.2 | YouTube catalog, source-labelled native reports and project linking (SM020–021,024–027) | Match ten records and three totals to actual API responses. Unknown format stays unknown |
| M3.4 | 3.3 | Instagram connector and equivalent reports (SM014,022) | Repeat parity checks. Unsupported account gets clear fallback. No blended view count |
| M3.5 | 3.4,2.3 | Native outcome targets, read-only weekly evidence and local pilot review (SM043) | Separate target and source value, no inferred threshold. Continue manual workflow offline |
| M4.1 | 3.5 | Optional local model or user-supplied key for creator-owned notes (SM046–047) | Preview exact inputs, default off, schema-validate output, no tools, secrets or provider data. Timeout returns deterministic plan |
| M4.2 | 4.1 | Draft hooks, scripts, reusable prompt presets and production handoff | Export versioned brief with asset references. Import generated attempt with idempotency key. Never spend automatically |
| M4.3 | 3.5 | Manual income and monthly business review, optional approved native revenue (SM051) | Reconcile manual entries per currency. Never double count imported payout |
| M5.1 | 3.5 | Facebook Pages adapter, then other networks only on demand (SM003,015,023,049) | Contract suite passes per network, denied capability leaves other adapters working |
| M5.2 | 4.2 | Calendar and publishing preview, one approved network at a time (SM050) | Separate write consent, rights confirmation, immutable approved version and destination. Edit invalidates approval |
| M5.3 | 5.2 | Durable schedule, receipts, cancellation, reconciliation and emergency stop | Simulate timeout after provider acceptance. Unknown result requires reconciliation before retry. Sleeping Mac shows missed job |
| M6.1 | 3.5 | Hosted readiness, privacy, deletion, observability, load, accessibility and incident drills (SM038–044) | Restore backup, test tenant isolation, policy approvals, keyboard and mobile QA, performance gate. No unresolved critical defects |
| M6.2 | 6.1 | Private hosted beta, then roles and client workspaces (SM048) | Invite expiry, role downgrade, client switching and immediate revocation tested. No cross-client pooling |
| M6.3 | 6.2 | Opt-in paid plans after willingness-to-pay test, quotas and billing audit | Replay billing callbacks safely. Downgrade preserves export and delete. Cap spend before paid operations |
| M7.1 | 6.2 | Optional compliant public research (SM052), integrations and template sharing | Allowlisted sources only, provenance and removal supported. No scraping or sharing private history |

## Sequencing and scope control
Start M3.1 as soon as M1.2 is ready so provider delays do not block the manual pilot. Start with one account before enabling many. Maintain one deployable application until measured contention warrants a split. Defer public hosting, native mobile apps, competitor intelligence and direct video rendering. End the roadmap at reviewed automation and reusable templates. Expand only when a recurring pilot need supports it.

## Validation and stopping rules
Before onboarding, time five comparable planning sessions and count manual updates. Track planning minutes, updates, weekly reviews, completed experiments and ignored suggestions without recording provider metrics in telemetry. Over 30 days aim for median planning under five minutes, at least 50% fewer manual updates per comparable release, four reviews and five documented tests. If the review loop fails, simplify capture before adding AI. If suggestions are mostly dismissed, collect reason codes and compare a plain due-date list. Before hosting, ask five independent creators to use it for two weeks. Seek three repeat users and two explicit commitments to pay before billing work. These are proposed decision thresholds, not forecasts.
