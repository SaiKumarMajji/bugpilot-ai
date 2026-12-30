# BUILD-BE-002 — Database connection and shared infrastructure

Stage 3 — Build. **COMPLETE for approved BE002 scope**, pending human review: implementation, typecheck/build,44unit/regression tests and1real isolated integration test passed. No BE003 started. Actual application database/deployment verification is not claimed.

## Authority, scope and implementation

Actual prompt: current conversation attachment `285bdd59-48db-4aca-b43f-b722d3715f2d/Pasted text.txt`, titled BUILD-BE-002 — Database Connection and Shared Infrastructure. Full prompt, responses, tool commands/results, corrections and clarification approvals are referenced by this original transcript. Date: 2026-12-30 UTC. Actual model, reasoning effort, token usage and whole-session duration: not recorded. Checkpoints include 05:36:40.2152522Z, 05:43:53.6173668Z and 05:49:56.3776339Z.

User explicitly authorizes BE002. Root AGENTS, existing foundation source/tests/config/templates/package metadata, Understand/Plan scope/ADRs/database/schema/index/security/API/OpenAPI/roadmap and BE001 evidence reviewed. Prior BE001 typecheck/build and 23 tests actually re-run successfully before edits. No blocking foundation failure. Prompt assumes readiness existed in BE001; final roadmap assigns EP-H01/H02 to BE002, so those routes are implemented here, preserving the approved minimal response format.

Pre-edit concise plan provided in commentary: reuse existing Mongoose, HTTP/security/error/logger/shutdown seams and native tests; create manager, adapter, bounded policy, transactions/errors/ID utilities, health and lifecycle tests, isolated test helper and operational docs; change only relevant source/config template/scripts/docs/evidence. No business models/index deployment/auth/GitHub/Gemini/frontend work.

Implemented one explicit Mongoose connection with concurrent-open sharing, bounded failures/cleanup, no overlapping timed-out attempt, driver-managed recovery and cached fresh capability. Topology requires sessions plus replica set/mongos supported wire version, followed by an actual read-only transaction when explicitly started. No application database probe writes. Minimal health, startup-before-listen and drain-before-DB-close, forced cleanup, no import listeners/connections/signals.

Shared helper uses core session start/commit/abort/end, snapshot/majority/primary, bounded phases and zero application callback retries. Installed driver withTransaction timeoutMS is ineffective; no unsafe assumption that it enforces our deadline. Unknown commit never means proven rollback. Cooperative cancellation and sequential session-bearing operations required; no external side effects. No base models or generic ownership-bypassing repositories. Strict ID conversion and safe catalog-based database normalization integrated with central HTTP errors.

## Files and dependency approval

Created source: `src/config/database.ts`, `database-policy.ts`, `mongoose-adapter.ts`; `src/utils/database-error.ts`, `database-id.ts`, `transaction.ts`.

Modified source: `src/config/env.ts`, `app.ts`, `server.ts`, `routes/index.ts`, `middleware/errors.ts`, `utils/app-error.ts`, `utils/logger.ts`.

Created tests: `tests/database.test.ts`, `database-config.test.ts`, `health.test.ts`, `helpers/test-db.ts`, `integration/database.integration.test.ts`. Modified existing `config.test.ts`, `http.test.ts`, `lifecycle.test.ts` for production TLS, now-real health routes and DB import-side-effect regression coverage.

Created backend/DATABASE.md; updated backend/README.md, .env.example comments, .gitignore ignored caches/data, package.json test:integration/dev dependency, and package-lock.json. Production tsconfig and dependencies preserved. Prior source files not named above untouched.

New evidence: this record, test-setup proposal, requirements traceability overlay and Stage 4 verification; evidence README/session/model/decision logs updated. No actual environment/key file contents read or modified; no commit/push.

Human first requested a zero-cost setup proposal, then explicitly answered **“Approve this isolated test setup and download”** for dev-only mongodb-memory-server-core **12.1.0** and official MongoDB Community **8.3.16 Windows x64**. Proposal prepared before approval. Package installed with scripts disabled and no audit/billing; 34 new lock entries, zero changed/removed existing package entries. Engine >=20.19.0 matches local Node24.14.0. No production dependency addition, no mandatory Docker or service account.

## Checks, errors and security review

Actual commands/outcomes and final gates: [verification](../04-test/BUILD-BE-002-verification.md). Unit doubles never represented as real DB proof. Actual application database remains unaccessed; integration uses only generated local fixture URI if its binary/startup succeeds.

Corrections: command maxTimeMS belongs in hello command document for installed RunCommandOptions; typed mock read concern compared structurally; installed insertOne options lack signal, so cooperative checks precede writes; CommonJS Mongoose Connection named runtime import replaced with default import in tests; removed unused policy spread before runtime to avoid unsupported client options; preserved same-client session/collection in integration fixture. Late-open and stale-capability races guarded. Central error mapper avoids a runtime utility import cycle. No casts/suppressions used to bypass these errors.

Initial package install failed ENOTCACHED in restricted offline mode; authorized network install with workspace-local cache succeeded. A PowerShell pipe to a native command failed with named-pipe access denial; later non-piped/static checks used. Public registry JSON web endpoint unavailable; public npm metadata and installed package used. These are actual failures, not automatic approval-review rejections.

Security review scope: no raw URI/query/index/keyValue/cause/stack/config serialization; safe lifecycle categories; no debug query output; no implicit env loading; TLS certificate bypass rejected; no auto-index/auto-create, destructive index sync or business models; no raw request-to-query infrastructure; exact owner/parent/CAS/immutable DTO requirements documented for future modules. Import-safe regression and synthetic sensitive-canary tests. Caches/binaries/test data ignored. No database/collection drops or unapproved deployment/paid-service changes. No comprehensive security certification claimed.

## Remaining conditions and stop

Real isolated DB commit/rollback and standalone rejection gate **passed** via the separate integration command. This covers synthetic fixture writes/index only, not business models/indexes. Production/actual configured DB, authentication failure against a live account, sharded deployment, host TLS/ACL and native OS signal behavior remain unverified; mocks are clearly separated. Callback cancellation is cooperative; no claim of killing arbitrary JavaScript. No business owner isolation/collection/index/retention/auth implementation claimed.

Manual Windows CMD commands and architecture/tree policy: [DATABASE.md](../../backend/DATABASE.md), [backend README](../../backend/README.md). Suggested commit only: `feat(backend): add database lifecycle and safe readiness checks`. Git commit reference: not recorded; none performed. Ready for BE003 after human review and explicit authorization; no automatic start. Actual commands/results and evidence below distinguish the completed isolated gate from unverified deployment claims.

Final integration: `npm.cmd run test:integration` exit0,1test passed/0failed/skipped/cancelled; runner duration16304.5227ms, fixture test10668.2175ms. Real MongoDB8.3.16 loopback WiredTiger replica set: connection/read capability, two-document committed count2, rollback count0, duplicate constraint, ended sessions and HTTP200ready ->503not_ready after actual owned process stop; separate owned standalone rejected with TRANSACTIONS_REQUIRED. Both stopped, verified owned temporary data removed, no DB/collection drops. Download command completed exit0 with checkMD5 enabled; no version substitution. Observed completion checkpoint2026-12-30T05:59:57.7967908Z. No later behavioral source edit.
