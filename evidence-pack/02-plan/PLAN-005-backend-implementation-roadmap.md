# PLAN-005 — Final backend implementation roadmap

Stage2 — Plan, **18 future tasks, no task started**. Adopt PLAN-001 file/module conventions; below files are expected future responsibility, not a requirement to create empty boilerplate. Approved active42API operations only; no tasks for uploads/formal schemas/graphs/analytics/account extras. Existing DOD/MVP/DBT/TP/T4/TH4 plans govern acceptance. Tests accompany every module; BE017 integrates/hardens rather than postpones all testing.

## Entry and evidence rules

Human explicitly authorizes Build separately. BUILD-BE-001 may establish trusted local foundation on synthetic configuration; affected later tasks remain blocked until auth lifetimes/hash/replay/audience, deletion/retention/backup and applicable actual target/service settings reviewed. This session approved P4 design amendments, P3-VC01, finite P4 policies and frontend test direction (record actual answer in decision log); no contract/source/env edits in Plan. BE001/003 synchronize approved DTO/schema/OpenAPI changes before dependent implementation.

Dependencies are lower BE numbers below, still execute backend sequence before any frontend features. All tasks include validation/central errors/ownership/typed bounds and relevant prior AC-FR/DOD, even if short cell emphasizes another risk. No arbitrary connected-repo code execution. Manual checks use synthetic data/mocks unless a separate explicit live integration task authorizes eligible nonconfidential accounts/data; no real DB/provider access authorized by this roadmap. Suggested commit message is not permission to commit/push.

Each task evidence: prompt ID/stage/original transcript, known model/effort/time/tokens or not recorded, exact files/commands/actual results/failures/corrections, human decisions/limitations and commit if separately authorized. Save in03-build and link04-test/05-review artifacts plus central logs. Gate never accepts “not run” as pass.

## BUILD-BE-001 — Backend foundation and configuration

| Attribute | Planned contract |
| --- | --- |
| Objective | Backend foundation and configuration |
| Dependencies | Explicit Build authorization + foundation decision review |
| Requirements / endpoints | FR-SYS-001, FR-AI-003 / No new public endpoint; shared contribution only |
| Expected source/doc files | src/app.ts,server.ts,config/env.ts,limits.ts,utils/app-error.ts,response.ts; package scripts; safe templates/docs only when authorized |
| Database operations | No live target by default; typed database capability interface. |
| Security | Preserve17names plus design-approved callback addition; validate secrets by presence/type without logging; no key read in Plan. |
| Edge cases | Invalid config/core startup vs disabled external capability; shutdown/clock/NodeNext import and startup side effects. |
| Automated tests | Config boundary/shutdown/request factory unit tests; trusted Node24/tsx/TS7 runner fixture, no provider. PLANNED / NOT RUN |
| Manual verification | Verify scripts on synthetic config; check startup errors redacted and no listener when core invalid. NOT RUN |
| Acceptance | Build/typecheck/test command foundation works with actual recorded results; contract amendment worklist/approvals captured before downstream model/API use. |
| Evidence deliverables |03-build/BUILD-BE-001 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | chore(backend): establish typed configuration and test foundation |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-002 — Database lifecycle and health/readiness

| Attribute | Planned contract |
| --- | --- |
| Objective | Database lifecycle and health/readiness |
| Dependencies | BUILD-BE-001 |
| Requirements / endpoints | FR-SYS-001, FR-WORK-001 / EP-H01, EP-H02 |
| Expected source/doc files | src/config/database.ts,routes/index.ts; tests/helpers/test-db.ts |
| Database operations | Approved isolated transaction-capable MongoDB connect/probe/disconnect; no silent standalone fallback. |
| Security | No production URI/test cleanup target; minimal public health, provider outage separate. |
| Edge cases | Unavailable DB/unsupported topology/restart/shutdown, transaction abort, optional provider down. |
| Automated tests | DBT-01;TP-EP-H01/H02; timeout/rollback/readiness tests on explicitly approved isolated target. PLANNED / NOT RUN |
| Manual verification | Check minimal200live and503notready using controlled local fixtures; inspect safe logs. NOT RUN |
| Acceptance | Real isolated transaction commit/rollback evidence and graceful failure; no infrastructure secret in health. |
| Evidence deliverables |03-build/BUILD-BE-002 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(backend): add database lifecycle and safe readiness checks |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-003 — Bounded models, indexes and wire contract amendments

| Attribute | Planned contract |
| --- | --- |
| Objective | Bounded models, indexes and wire contract amendments |
| Dependencies | BUILD-BE-001, BUILD-BE-002 |
| Requirements / endpoints | FR-WORK-001, FR-SYS-001, FR-DELETE-001, FR-EVID-003 / No new public endpoint; shared contribution only |
| Expected source/doc files | modules/users/user.model.ts;auth/session.model.ts;github/*model.ts;investigation/*model.ts;execution-controls.model.ts; synchronized OpenAPI/docs |
| Database operations | Nine collections/23index designs, bounded embedded result, approved snapshot/consent/generation fields; strict purged branches. |
| Security | Select:false sensitive fields; owner-scoped queries/model validation, no raw document DTOs. |
| Edge cases | Unique conflicts/BSON/UTF8/unsafe props; source path uniqueness, result128KiB, purge removes approved payload. |
| Automated tests | DBT-02..08 and index/schema/purge tests, P4 amendment DTO/sample/reference parity. PLANNED / NOT RUN |
| Manual verification | Review schema/OpenAPI diff against human approvals; create only synthetic isolated records. NOT RUN |
| Acceptance | All approved amendments synchronized; actual validator/index evidence, no undeclared fields/enlarged bounds. |
| Evidence deliverables |03-build/BUILD-BE-003 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(backend): define bounded owned models and approved contracts |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-004 — Authentication, sessions and safe account view

| Attribute | Planned contract |
| --- | --- |
| Objective | Authentication, sessions and safe account view |
| Dependencies | BUILD-BE-001, BUILD-BE-002, BUILD-BE-003 |
| Requirements / endpoints | FR-AUTH-001, FR-AUTH-002, FR-AUTH-003, FR-SET-001, FR-WORK-001 / EP-A01, EP-A02, EP-A03, EP-A04, EP-A05, EP-A06 |
| Expected source/doc files | modules/auth/*;modules/users/user.service.ts,validation.ts;middleware/authenticate.ts,security.ts |
| Database operations | User registration uniqueness; session hashes/CAS rotation/revoke, no plaintext tokens. |
| Security | Approved bearer/cookie/Origin-CSRF contract; explicit reviewed hash/lifetimes/reuse policy required before this task. |
| Edge cases | Duplicate registration generic200, bad login, parallel refresh409notclearwinner, DB failure logout unconfirmed, expiry/revoke. |
| Automated tests | TP-A*;DBT auth/session;T4-06 relevant; cross-user/token/CSRF/cookie races, established library functional checks. PLANNED / NOT RUN |
| Manual verification | Synthetic local register/login/refresh/logout/revoked access; no email/reset claims. NOT RUN |
| Acceptance | Auth/rotation/revocation/origin/owner tests pass; safe identity DTO and actual supported deployment cookie assumptions documented. |
| Evidence deliverables |03-build/BUILD-BE-004 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(auth): implement session-aware authentication and rotation |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-005 — GitHub user authorization and memory credential custody

| Attribute | Planned contract |
| --- | --- |
| Objective | GitHub user authorization and memory credential custody |
| Dependencies | BUILD-BE-004 |
| Requirements / endpoints | FR-GITHUB-001, FR-GITHUB-004, FR-EVID-003 / EP-G01, EP-G02, EP-G03, EP-G04 |
| Expected source/doc files | modules/github/github.routes.ts,controller.ts,service.ts,validation.ts;integrations/github/github.client.ts |
| Database operations | Owned github_connections metadata/epochs only, no persisted user credentials; one-time OAuth flow in bounded memory. |
| Security | State/cookie/PKCE/session bound; trusted callback config/read-only permissions, memory tokens/reconnect; no key contents exposed. |
| Edge cases | Callback replay/denial/unknown exchange/token expiry/restart/logout/foreign installation, fixed303. |
| Automated tests | TP-G01..04;T4-05/06/23; mocked exact protocol/egress/cache-key/state race. PLANNED / NOT RUN |
| Manual verification | Mocked flow first; later separate approved synthetic live authorization and safe credential provisioning. NOT RUN |
| Acceptance | No browser/DB credential leak; disconnected metadata not authority, auth flow fail-closed and bounded. |
| Evidence deliverables |03-build/BUILD-BE-005 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(github): add read-only user authorization and memory tokens |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-006 — Repository selection and bounded immutable source reads

| Attribute | Planned contract |
| --- | --- |
| Objective | Repository selection and bounded immutable source reads |
| Dependencies | BUILD-BE-003, BUILD-BE-005 |
| Requirements / endpoints | FR-GITHUB-001, FR-GITHUB-002, FR-GITHUB-003, FR-GITHUB-004 / EP-G05, EP-G06, EP-G07, EP-G08, EP-G09 |
| Expected source/doc files | modules/github/github.service.ts,repository.model.ts;integrations/github/github.client.ts,types.ts;source helpers |
| Database operations | connected_repositories owner/external unique association/accessEpoch; case snapshots use immutable commit. |
| Security | Fresh user/app/repo intersection, configured installation is not a grant, fixed origins/paths, no arbitrary URLs/clone/exec. |
| Edge cases | Renamed/deleted repo/branch, empty/truncated tree, token renew/rate/timeout/private/revoked/source cache. |
| Automated tests | TP-G05..09;T4-04/05/06; bounded pagination/bytes/symlink/import/redirect negative fixtures. PLANNED / NOT RUN |
| Manual verification | Synthetic two-user repo/branch choices; separately authorized real read/revoke probe before live gate. NOT RUN |
| Acceptance | Pinned SHA/line provenance correct, access checked every sensitive stage/view, bounded read-only network allowlist. |
| Evidence deliverables |03-build/BUILD-BE-006 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(github): validate repositories and retrieve bounded commit source |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-007 — Owned investigation drafts, lifecycle and history base

| Attribute | Planned contract |
| --- | --- |
| Objective | Owned investigation drafts, lifecycle and history base |
| Dependencies | BUILD-BE-003, BUILD-BE-004, BUILD-BE-006 |
| Requirements / endpoints | FR-INV-001, FR-INV-002, FR-HIST-001, FR-HIST-002, FR-DELETE-001, FR-SYS-001 / EP-I01, EP-I02, EP-I03, EP-I04, EP-I05, EP-I06 |
| Expected source/doc files | modules/investigation/investigation.routes.ts,controller.ts,service.ts,validation.ts |
| Database operations | Owned case create key/cap/version/context/nextAttempt; status/date cursor queries; deletion barrier/tombstones. |
| Security | Allowlisted updates/current session/ownership, no client statusverified or arbitrary filter; retention policy before purge behavior. |
| Edge cases | No-repo draft, duplicate key/body/time, stale revision, concurrent edits, missing/foreign, pending deletion vs tombstone expiry. |
| Automated tests | TP-I01..06;DBT case/history;two-user/list/cursor/state/race/transaction abort. PLANNED / NOT RUN |
| Manual verification | Create/read/edit/no-repo/history/reopen/delete synthetic cases, truthful receipt/error. NOT RUN |
| Acceptance | Durable draft/history/revisions correct, owned barrier no content; later children connect same cascade contract and re-test. |
| Evidence deliverables |03-build/BUILD-BE-007 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(investigation): add owned drafts and guarded lifecycle |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-008 — Text evidence and dependent deletion

| Attribute | Planned contract |
| --- | --- |
| Objective | Text evidence and dependent deletion |
| Dependencies | BUILD-BE-007 |
| Requirements / endpoints | FR-EVID-001, FR-DELETE-001, FR-EVID-003 / EP-E01, EP-E02, EP-E03, EP-E04 |
| Expected source/doc files | modules/investigation/evidence.service.ts,model.ts,validation.ts,routes;purge helpers |
| Database operations | Text evidence insert/case counters/context TX; immutable replacement/ref invalidation/purge. |
| Security | 32KiB/count10/128KiB caps, owner/live-parent, unsafe text blocked, no multipart/URL/file storage. |
| Edge cases | Duplicate digest/multibyte/counter race/failed insert/remove-support while run/deletionpending. |
| Automated tests | TP-E*;DBT evidence/purge;T4-02/07/18; no orphan/late resurrection. PLANNED / NOT RUN |
| Manual verification | Paste/remove/reconcile evidence, current revision and dependent-content warnings. NOT RUN |
| Acceptance | Safe text owner/read/remove, parent counters atomic, pending purge truthful; no upload surface. |
| Evidence deliverables |03-build/BUILD-BE-008 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(evidence): manage bounded text and deletion dependencies |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-009 — Deterministic JSON response comparison

| Attribute | Planned contract |
| --- | --- |
| Objective | Deterministic JSON response comparison |
| Dependencies | BUILD-BE-008 |
| Requirements / endpoints | FR-API-001, FR-API-002, FR-EVID-001 / EP-C01 |
| Expected source/doc files | modules/api-analyzer/comparison.service.ts,validation.ts,routes;synthetic parser fixtures |
| Database operations | Two owned api_response refs -> existing comparison evidence/counters/context TX after checksum recheck. |
| Security | Approved fixed precision/duplicate-aware bounded parser, no AI/HTTP/schema/externalref; dependency review if safe parser unproven. |
| Edge cases | Missing/null/type/arrays/escapedkeys/decimal/unsafeinteger/depth/duplicate/truncated/duplicatesave. |
| Automated tests | TP-C01;T4-22/EV4-02; raw-token corpus/TXabort/deletion dependency/no-egress. PLANNED / NOT RUN |
| Manual verification | Synthetic pair save/compare/detail/remove, invalid/unsupported schema rejected. NOT RUN |
| Acceptance | Exact supported numeric/strict semantics and bounded artifact/truncation verified, formal validation deferred. |
| Evidence deliverables |03-build/BUILD-BE-009 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(api-analyzer): compare bounded owned JSON responses |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-010 — AI transport seam and deterministic mock

| Attribute | Planned contract |
| --- | --- |
| Objective | AI transport seam and deterministic mock |
| Dependencies | BUILD-BE-001, BUILD-BE-003 |
| Requirements / endpoints | FR-AI-002, FR-AI-003, FR-SYS-001 / No new public endpoint; shared contribution only |
| Expected source/doc files | integrations/ai/ai.types.ts,gemini.client.ts,investigation-output.validation.ts;tests/helpers/mock-ai.ts |
| Database operations | No external send solely to test adapter; safe usage/state values only later run-owned persistence. |
| Security | Native fixed-origin client/no tools/hidden reasoning/no SDK retries, approved data policy; configuredmodel unknown until verified. |
| Edge cases | Credentials/model/quota/safety/network/timeout/oversized/malformed/missingusage/unknowncompletion. |
| Automated tests | T4-11/12/21/23, deterministic transport responses/zero forbidden calls. PLANNED / NOT RUN |
| Manual verification | Exercise mock successes/failures with synthetic payload; live call requires later explicit account/data authorization. NOT RUN |
| Acceptance | Normalized safe errors/nullusage, bounded response/one dispatch, no live fallback hidden as mock success. |
| Evidence deliverables |03-build/BUILD-BE-010 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(ai): add bounded provider adapter and deterministic mock |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-011 — Ranked context, sanitization and data eligibility

| Attribute | Planned contract |
| --- | --- |
| Objective | Ranked context, sanitization and data eligibility |
| Dependencies | BUILD-BE-006, BUILD-BE-008, BUILD-BE-009, BUILD-BE-010 |
| Requirements / endpoints | FR-GITHUB-003, FR-EVID-003, FR-AI-001, FR-AI-003 / No new public endpoint; shared contribution only |
| Expected source/doc files | modules/investigation/context.service.ts,relevance.ts,redaction.ts,data-policy.ts;context fixtures |
| Database operations | Read owned evidence/source snapshots, no unapproved prompt/secret logs. |
| Security | Approved public nonconfidential/synthetic-only; private/confidential/personal/credentials/unknown blocked, no consent bypass. |
| Edge cases | Missingfacts/contradiction, secret file before fetch, tree/file/window/globalbytes, line mapping/omission aggregation. |
| Automated tests | T4-01..08/20/EV4-05..07;deterministic score/tie/policy/provider-spy checks. PLANNED / NOT RUN |
| Manual verification | Inspect exact synthetic source/evidence selections/omissions and blocked private case; no external AI. NOT RUN |
| Acceptance | Deterministic reviewable bounded context; nopreliminary AI/dataexpansion; actual limits enforced. |
| Evidence deliverables |03-build/BUILD-BE-011 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(context): build bounded eligible and redacted investigation context |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-012 — Exact preview and single-use consent

| Attribute | Planned contract |
| --- | --- |
| Objective | Exact preview and single-use consent |
| Dependencies | BUILD-BE-003, BUILD-BE-007, BUILD-BE-011 |
| Requirements / endpoints | FR-EVID-003, FR-INV-003 / EP-I07 |
| Expected source/doc files | modules/investigation/context-preview.service.ts,validation.ts,routes;memory store |
| Database operations | Temporary bounded memory only; approved schema fields ready for next task durable admission. |
| Security | Five-minute owner/session/case/SHA/revision/config binding; exact canonical JSON/answers/exclusions and explicit consent; no Redis/newcollection. |
| Edge cases | Concurrent prepares/claims/expiry/restart/config/evidence/revocation/unknowncommit, pool limit and byte accounting. |
| Automated tests | TP-I07;T4-08/09/10/23;clock/claims/hash/DTOparity/zero pre-consent sends. PLANNED / NOT RUN |
| Manual verification | Prepare/exclude/regenerate/expire synthetic preview; inspect exact JSON and provider binding. NOT RUN |
| Acceptance | Exact payload/derivedviews agree; singleuseclaim semantics ready, no provider send merely preparing. |
| Evidence deliverables |03-build/BUILD-BE-012 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(consent): add exact expiring context previews |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-013 — Durable execution, clarification and guarded publication

| Attribute | Planned contract |
| --- | --- |
| Objective | Durable execution, clarification and guarded publication |
| Dependencies | BUILD-BE-010, BUILD-BE-012 |
| Requirements / endpoints | FR-INV-003, FR-AI-001, FR-AI-002, FR-AI-003, FR-SYS-001 / EP-R01, EP-R02, EP-R03, EP-R04, EP-R05, EP-R06 |
| Expected source/doc files | modules/investigation/investigation-run.service.ts,coordinator.ts,routes;process recovery helpers |
| Database operations | Admission/run/case/control reservation TX, frozen approved payload/receipt/generation;terminal publication/release once. |
| Security | Revalidate access before send/publish;0automatic generation retries, no external side effect in TX callback, no deletedcaseupsert. |
| Edge cases | Duplicatekey/consumedpreview/unknownsend/cancel/delete/restart/lateoutput/questionbatch2rounds/quotacaps. |
| Automated tests | TP-R01..06;DBT controls;T4-09..14/17/21;barrier races/crash matrix/fake provider. PLANNED / NOT RUN |
| Manual verification | Accepted/status/questions/cancel/retry/restart using synthetic fake responses; no fabricatedprogress. NOT RUN |
| Acceptance | One logical run/one approved dispatch, exact consentreceipt/payload, restart ambiguity honest and no stale publication; R04 validates usable candidates before exposing. |
| Evidence deliverables |03-build/BUILD-BE-013 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(execution): run consented investigations with durable fences |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-014 — Validated findings and reviewable fixes

| Attribute | Planned contract |
| --- | --- |
| Objective | Validated findings and reviewable fixes |
| Dependencies | BUILD-BE-013 |
| Requirements / endpoints | FR-REF-001, FR-CAUSE-001, FR-FIX-001, FR-AI-003 / EP-R07 |
| Expected source/doc files | modules/investigation/findings.validation.ts,result.mapper.ts,fix-review.service.ts |
| Database operations | Bounded embedded validated result<=128KiB; run revision review metadata only, no repository modifications. |
| Security | Captured-only refs/quotes/SHA/range, hypothesisnotfact, unverified minimal diff, inert output no hiddenreasoning. |
| Edge cases | Forged/excludedrefs, invalidpatch/dependencyclosure, validpartial/insufficient/stale/sourceaccesslost. |
| Automated tests | TP-R04/R07;T4-12..15/EV4-01/03/04/08;patch/ref negative corpus. PLANNED / NOT RUN |
| Manual verification | Inspect synthetic hypothesis/ref/patch/risks and reviewed/rejected/userapplied metadata, no Applybutton. NOT RUN |
| Acceptance | No unsupported reference/cause promoted, partial explicit, review cannot resolve or write source. |
| Evidence deliverables |03-build/BUILD-BE-014 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(findings): validate evidence-linked hypotheses and fix drafts |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-015 — Regression drafts and actual verification lifecycle

| Attribute | Planned contract |
| --- | --- |
| Objective | Regression drafts and actual verification lifecycle |
| Dependencies | BUILD-BE-008, BUILD-BE-014 |
| Requirements / endpoints | FR-TEST-001, FR-VERIFY-001, FR-VERIFY-002, FR-HIST-001 / EP-V01, EP-V02, EP-V03, EP-V04 |
| Expected source/doc files | modules/investigation/regression.validation.ts,verification.service.ts,model.ts,routes |
| Database operations | Append/supersede check+case fail/reopen/explicitresolve TX; current-base/historicalorigin binding. |
| Security | Unrun drafts, actual userreported observations/support/env/time/changecontext, no AI resolution/serverexecution. |
| Edge cases | Frameworkunknown/code null, not_run/incomplete/stale/failedsupport, fixed commit differs, concurrentfail/resolve. |
| Automated tests | TP-V*;T4-16/19;verification state/TXsupersede/ref checks and I06 crossintegration. PLANNED / NOT RUN |
| Manual verification | Record incomplete/fail/pass synthetic actual-report fixtures, explicit qualified resolution/reopen; label no actual test execution. NOT RUN |
| Acceptance | Drafts initiallynot_executed, qualified current pass only explicitresolve; old checks not rebound, failurepreserved. |
| Evidence deliverables |03-build/BUILD-BE-015 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(verification): separate unrun drafts from reported checks |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-016 — History projections and isolated static demo

| Attribute | Planned contract |
| --- | --- |
| Objective | History projections and isolated static demo |
| Dependencies | BUILD-BE-007, BUILD-BE-009, BUILD-BE-015 |
| Requirements / endpoints | FR-HIST-001, FR-HIST-002, FR-DEMO-001, FR-DASH-001 / EP-D01, EP-D02 |
| Expected source/doc files | modules/investigation/history projections;modules/demo/demo.routes.ts,service.ts,fixtures/cart-quantity.ts |
| Database operations | Owned indexed pagedhistory; staticdemo no userDB/provider/guest collection. |
| Security | No real source/customerdata in sample, persistent prerecorded/simulated/not_run labels, no dashboard/search scope. |
| Edge cases | Emptyvsoutage/paginationties/invalidcursor;parallelguests/quotaoutage/no privateIDbinding. |
| Automated tests | TP-I02/R02/D01/D02;T4-24/FETfixtures;cartarithmetic/DTO isolation. PLANNED / NOT RUN |
| Manual verification | Unauth sample walkthrough + own history/newcase, provider disabled still staticavailable. NOT RUN |
| Acceptance | Fixture/schema/arithmetic correct, no live-call/staticverification misrepresentation; paged history truthful. |
| Evidence deliverables |03-build/BUILD-BE-016 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | feat(demo): add isolated static scenario and history projections |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-017 — Backend security stabilization and integration

| Attribute | Planned contract |
| --- | --- |
| Objective | Backend security stabilization and integration |
| Dependencies | BUILD-BE-004, BUILD-BE-005, BUILD-BE-006, BUILD-BE-007, BUILD-BE-008, BUILD-BE-009, BUILD-BE-010, BUILD-BE-011, BUILD-BE-012, BUILD-BE-013, BUILD-BE-014, BUILD-BE-015, BUILD-BE-016 |
| Requirements / endpoints | FR-WORK-001, FR-EVID-003, FR-DELETE-001, FR-SYS-001, FR-AI-003 / No new public endpoint; shared contribution only |
| Expected source/doc files | middleware/security.ts,rate-limit.ts,errors.ts,request-context.ts;tests/integration/*;purge/recovery hooks |
| Database operations | Actual isolated transaction/index/purge/recovery/restore-restriction tests; no productiondata. |
| Security | Allprivate2user/guestmatrix, CSP/OriginCSRF/redacted logs/no injection/forbiddenegress; retention/auth policy review gates. |
| Edge cases | DB/network/provider outages, memory/output limits, disconnect/delete/cancelpublication, restart counts. |
| Automated tests | All applicableDBT/TP/T4/TH4 suites, realisolatedTX, mockedadapters plus explicitly authorized eligible synthetic live smoke separately. PLANNED / NOT RUN |
| Manual verification | Review HTTPheaders/logcanaries/keymount policy and approved live GitHub2user/revoke/model smoke evidence; no current Plan authorization. NOT RUN |
| Acceptance | No unresolved critical security issue; no runtime unsupported guarantees; live vs mocked outcome separated; all failures fixed/rechecked. |
| Evidence deliverables |03-build/BUILD-BE-017 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | test(backend): harden ownership consent and recovery boundaries |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## BUILD-BE-018 — Backend API documentation and completion gate

| Attribute | Planned contract |
| --- | --- |
| Objective | Backend API documentation and completion gate |
| Dependencies | BUILD-BE-017 |
| Requirements / endpoints | FR-SYS-001, FR-UI-001, FR-EVID-003 / No new public endpoint; shared contribution only |
| Expected source/doc files | backend/README.md;final OpenAPI/DTOexamples/setup docs;BE-GATE evidence |
| Database operations | Document test target/topology/index/migration/purge policy without secret values. |
| Security | Setup .env.example only placeholders, no actualcredentials/privatecode; verifylivepolicy/releasecaveats. |
| Edge cases | 42operations/amendmentdrift/deferredendpoints absent, reproducibility/runtimeversion/budgets/host limits. |
| Automated tests | Actual backend typecheck/productionbuild/testsuite/contractexample checks; no mockedresult mislabeled live. PLANNED / NOT RUN |
| Manual verification | Fresh authorizedsetup fromdocs with syntheticconfig, reviewed42endpointinventory and backend gate signoff. NOT RUN |
| Acceptance | Every BE-GATE row satisfied with actual command/evidence/reviewer; frontend feature work blocked otherwise. |
| Evidence deliverables |03-build/BUILD-BE-018 record + actual04-test results + safe review/decision links; no secret/raw private source |
| Suggested commit | docs(backend): publish stable API contracts and completion evidence |
| Completion gate | Own relevant DOD/AC/test/manual checks pass with actual evidence, security issues resolved; do not mark placeholder/mocked/live gates interchangeable |

## Mandatory BE-GATE before frontend feature implementation

| Gate | Required actual evidence / failure blocks frontend |
| --- | --- |
| BE-G01 build/tooling | Backend strict TypeScript/typecheck and production build succeed; trustworthy supported Node/tsx/runtime imports, real test scripts replace placeholder |
| BE-G02 contracts |42approved operations implemented and tested; synchronized approved amendments/OpenAPI/DTO/errors/examples,204/303/202 semantics; deferred routes absent |
| BE-G03 auth/ownership | Registration/login/session/refresh-race/revoke/OriginCSRF/cookies pass; every private/nested/cursor/preview/derivedresource two-user/guest negative matrix |
| BE-G04 DB durability | Real approved isolated transaction-capable MongoDB commit/rollback/index/CAS/concurrency verified; no standalonefallback, counters/keys/deletion/restart state durable |
| BE-G05 GitHub | Adapter mock contracts and auth/association/revoke tests pass; actual permitted synthetic/owned two-user read/revoke/expiry/reconnect evidence before live-integration completeness claim |
| BE-G06 AI/policy/consent | Deterministic mock output/failures/reference/promptinjection pass; exactpayload/expiry/claim/consent/config/privateblocked/races/quota/restart tests pass |
| BE-G07 domain | Text evidence/strict comparison/precision/truncation/state/history/demo/fixreview/unrundrafts/currentcheck/explicitresolve/purge tests pass |
| BE-G08 security/stability | No unresolved critical security defect, boundedmemory/output/time/rate, safe headers/logs, no forbidden execution/network/repositorywrite; regression rechecks pass |
| BE-G09 docs/setup | Complete API/setup/error/auth/cookie/envplaceholder/alloweddata/retention/deployconstraints, reproducible commands and actual test results, requirements coverage/evidence |
| BE-G10 integration honesty | Live provider/GitHub/account/model/quotas/eligibility proof explicitly separated from fakes; authorized synthetic live smoke where live capabilities claimed; missing proof not “complete live backend” |
| BE-G11 human signoff | Reviewer accepts scope/test evidence and backend contract freeze; frontend features separately authorized only after gate |

User requires whole backend completion/stabilization/docs first. If actual external suitability/live proof is blocked, report gate BLOCKED; do not self-authorize a mock-only frontend exception or call full MVP live-ready. A narrower backend-complete milestone/exception would require explicit human scope decision. Current Plan has none of these actual test passes; all gates OPEN.

```mermaid
flowchart LR
  A[BE001 foundation] --> B[BE002 database]
  B --> C[BE003 models and contracts]
  C --> D[BE004 auth]
  D --> E[BE005 GitHub auth]
  E --> F[BE006 repos and source]
  F --> G[BE007 cases]
  G --> H[BE008 evidence]
  H --> I[BE009 comparison]
  C --> J[BE010 AI adapter mock]
  I --> K[BE011 context policy]
  J --> K
  K --> L[BE012 preview]
  L --> M[BE013 execution]
  M --> N[BE014 findings fixes]
  N --> O[BE015 drafts verification]
  O --> P[BE016 history demo]
  P --> Q[BE017 integration security]
  Q --> R[BE018 docs and BE gate]
  R --> S[Separate frontend authorization]
```

Graph shows principal critical path, full per-task dependencies above control ordering. Some backend-only pure adapters/tests can be developed earlier after prerequisites if explicitly scoped, not frontend or unapproved agents. No microservices/queue/Redis/paid service added. Every milestone meets current evidence/Git discipline, no automated commit/push.
