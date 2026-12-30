# PLAN-005 — Final scope matrix and requirements traceability

Stage2 — Plan, final planning task. “Approved” below means recorded product/architecture intent, not implementation/test/release approval. D-013 approved PRD baseline; D-042/052..054/062..065 settle specific decisions. This session explicitly approved P4-API01/P4-DB01/P3-SC01/P4-CFG01 design amendments and P3-VC01 verification interpretation; prior docs/OpenAPI/env/source remain unchanged and require a synchronized amendment step in authorized Build. No inference that earlier proposals were all accepted.

Implementation order is explicit: complete backend -> test/stabilize -> complete backend API docs and gate -> frontend -> full-stack -> remaining lifecycle. BE/FE shorthand below expands to BUILD-BE/BUILD-FE IDs in roadmaps. FET tests are planned, not run. Exact AC-FR-* criteria remain in Understand requirements; each concise criterion below complements them. This is the current forward traceability overlay; earlier requirements/PLAN-003 traceability retained historically, not overwritten.

| Feature | Requirement | Approval status | Decision | Backend dependency | Frontend dependency | Priority | Acceptance / planned test |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Register/login | FR-AUTH-001 | Approved behavior | D-013/D-052 | BE004;A01..03 | FE003 | P0 | Generic duplicate sign-in receipt, safe credential validation; invalid login never authenticated; FET-01 |
| Restore/rotate sessions | FR-AUTH-002 | Approved behavior | D-052 | BE004;A01/A04/A06 | FE003 | P0 | No redirect during restoration; parallel refresh safe, revoked session denied; FET-02/03 |
| Logout/expiry cleanup | FR-AUTH-003 | Approved behavior | D-052 | BE004;A05 | FE003 | P0 | Private memory cleared; unconfirmed server revocation disclosed; FET-04 |
| Personal ownership | FR-WORK-001 | Approved invariant | D-013/D-052 | All private handlers | FE002/003/016 | P0 | Two-user/guest isolation for every nested resource; guard not backend authority; FET-04/22 |
| Read-only GitHub authorization | FR-GITHUB-001 | Approved behavior | D-016/D-065 | BE005;G01..06 | FE005 | P1 | Actor/user/app/repo intersection; no token in browser/repo writes; FET-05 |
| Repo/branch/immutable SHA | FR-GITHUB-002 | Approved behavior | D-013/D-016 | BE006;G05..08/I01/I04 | FE005/006 | P1 | Branch resolves to displayed full SHA; unavailable requires reselection; FET-05/06 |
| Bounded source/hints | FR-GITHUB-003 | Approved behavior and initial P4 limits | D-013/D-054 | BE006/011;I07 | FE007/010 | P1 | Only captured authorized source; omissions and original line numbers visible; FET-09/14 |
| Disconnect/revalidate/reconnect | FR-GITHUB-004 | Approved behavior | D-065 | BE005/006;G03/G04/G09 | FE005 | P0 | Expiry/restart/logout requires reconnect; retained metadata not authorization; FET-05/22 |
| Natural language draft | FR-INV-001 | Approved behavior | D-013 | BE007;I01..04 | FE006 | P1 | Only description mandatory; saved receipt before saved label; FET-06 |
| No-repo draft | FR-INV-002 | Approved behavior | D-013 | BE007;I01/I04 | FE006 | P1 | Save draft without repo; source AI blocked until authorized selection; FET-06/08 |
| Async dedupe/cancel/retry | FR-INV-003 | Approved behavior and initial P4 policies | D-054/D-066/D-068 | BE012/013;R01..06 | FE007/008 | P0 | One logical request/key; explicit new consent retry; no fabricated percent; FET-10/11/12 |
| Private text evidence | FR-EVID-001 | Approved behavior | D-013 | BE008;E01..04 | FE006 | P1 | Bounded text/read/remove; no hidden provider send; FET-07 |
| Screenshots/binary uploads | FR-EVID-002 | Deferred/conditional future | D-053/D-062 | No active API/storage | No dropzone/upload controls | Deferred | Unsupported multipart clear guidance; no fake progress; FET-23 |
| Exact preview/privacy/consent | FR-EVID-003 | Approved behavior + amendment approved this session | D-054/D-063/D-064; PLAN005 reply | BE011/012;I07/R01 amended | FE007 | P0 | Exact canonical data/provider shown; five-minute single-use; changed data re-review; FET-08/09/10 |
| Deterministic case comparison | FR-API-001 | Approved inclusion and initial numeric policy | D-053 | BE009;C01/E03 | FE012 | P1 | Owned expected/actual pair; bounded diff/truncation, no AI/HTTP call; FET-18 |
| Formal user schema validation | FR-API-002 | Deferred | D-053/D-062 | No endpoint/schema fetching | No schema tab/control | Deferred | Unsupported fields rejected; internal DTO validation distinct; FET-23 |
| Bounded clarification | FR-AI-001 | Approved behavior and initial round limit | D-013/D-054 | BE013;R03/R06 | FE006/008 | P1 | Answers/skips batch; no pre-consent AI; new preview after answers; FET-12 |
| One approved model call/run | FR-AI-002 | Approved behavior and initial one-call/no-auto-retry policy | D-054/D-064/D-066 | BE010/013;R01..04 | FE008/009 | P1 | Freeze context, distinguish insufficiency/partial/provider outage; FET-11/13 |
| Untrusted-data boundary | FR-AI-003 | Approved invariant | D-013/AGENTS | BE010..014 | FE009/010/016 | P0 | No model tool authority, unsafe HTML, secret leakage or model resolution; FET-20/22 |
| Captured reference validation | FR-REF-001 | Approved behavior | D-013 | BE013/014;R04 | FE009/010 | P0 | Only valid captured ID/SHA/path/range; location validity not causality; FET-14 |
| Hypotheses/uncertainty | FR-CAUSE-001 | Approved behavior | D-013 | BE014;R04 | FE009 | P1 | Evidence, alternatives and limitations; no confidence percentages; FET-13 |
| Cause graph | FR-VIS-001 | Deferred | D-053/D-062 | No graph API/DB | No React Flow import | Deferred | Linked text relationships suffice; future graph requires approval; FET-23 |
| Review suggestions/application report | FR-FIX-001 | Approved behavior | D-013 | BE014;R04/R07 | FE010 | P1 | Review-only unverified patch, risks/stale SHA; no apply/commit/PR; FET-15 |
| Regression draft | FR-TEST-001 | Approved behavior | D-013 | BE015;R04 | FE011 | P1 | Always not_executed; unknown framework/code explicit; FET-16 |
| Actual user-reported checks | FR-VERIFY-001 | Approved; interpretation approved this session | D-013; PLAN005 reply P3-VC01 | BE015;V01..03 | FE011 | P0 | Current-base new report may cite old origin; old checks never rebound; FET-17 |
| Explicit resolution/reopening | FR-VERIFY-002 | Approved behavior | D-013; PLAN005 reply P3-VC01 | BE015;V04/I06 | FE011 | P0 | Qualified current supported pass + owner action; relevant fail reopens; FET-17 |
| Owned history | FR-HIST-001 | Approved behavior | D-013 | BE007/016;I02/I03/R02 | FE013 | P1 | Own paged summaries; empty differs from outage; FET-19 |
| Status/date filters vs free-text search | FR-HIST-002 | Approved basic filters; search deferred | D-053/D-056 | BE007;I02 allowlist | FE013 | P2 | Only status/date/cursor/limit; no q/unrestricted sort; FET-19/23 |
| Workspace landing vs analytics | FR-DASH-001 | Approved history/new-case shell; dashboard extras deferred | D-053 | Existing I01/I02 only | FE004/013 | P2 | No invented counters/analytics endpoint/cards; FET-19/23 |
| Static guest scenario | FR-DEMO-001 | Approved inclusion | D-053 | BE016;D01/D02 | FE014 | P1 | Read-only isolated prerecorded/simulated cart; no login/provider needed; FET-21 |
| Essential account view vs extras | FR-SET-001 | Approved identity/logout/connection; extras deferred | D-053 | A05/A06/G03 | FE003/005 | P2 | No reset/profile edit/preferences/account-delete promise; FET-01/04/23 |
| Evidence/case deletion | FR-DELETE-001 | Approved behavior; retention detail unresolved | D-013 | BE008/017;E04/I05/I03 | FE006/013 | P0 | Immediate access barrier, honest pending purge, no resurrection; FET-07/22 |
| Responsive accessible core | FR-UI-001 | Approved invariant | D-013/AGENTS | Stable DTO/errors | FE001..016 | P0 | Keyboard/labels/focus,360/1280px/zoom, honest states; FET-24 |
| Durable reliable operations | FR-SYS-001 | Approved invariant; settings unresolved | D-013/D-042 | All;H01/H02 | FE002/008/016 | P0 | No false save/completion; unknown outcome reconciled and scoped errors; FET-06/11/22 |

## Cross-cutting scope and approval boundaries

| Feature/policy | Status / decision | Dependencies and acceptance |
| --- | --- | --- |
| Transaction-capable MongoDB/no fallback | Approved D-042/D-055 | BE002 real isolated transaction proof; actual target unverified,503 on unsupported topology |
| Memory bearer/HttpOnly refresh/rotation/revoke | Approved D-052 | BE004 + FE003; no browser credential persistence; auth lifetime/hash broad replay details unresolved |
| Memory-only GitHub credentials, initial single-instance backend | Approved D-065 initial mode; ADR-001 direction | BE005/013; reconnect on expiry/restart/logout, no durable secret envelope or replica rollout |
| Five-minute single-use preview | Approved D-063/D-054 | BE012/FE007 race/expiry tests; server authoritative, no auto renew |
| Restricted live AI data | Approved D-064 | BE011/FE007; public authorized nonconfidential/synthetic sanitized nonpersonal only; private source/credentials/confidential/unknown eligibility blocked |
| Exact preview/snapshot/fence/callback amendments | Approved design this session | BE001..003/006/012 contract/schema sync; no source/OpenAPI/env change in Plan; preserved17env names plus future nonsecret callback URL |
| Zero budget/no billing/provider switch | Approved user/AGENTS restriction | Verify actual model/quota/hosting/rules later, never auto upgrade |
| Repo execution/automatic apply/write | Rejected/prohibited by user/BR-003/021 | No such endpoints/components/tasks; tests assert absent/zero side effects |
| Unlimited agent/tool/remote HTTP/schema executor | Rejected/prohibited | No model authority/URL fetch or multi-agent/vector infrastructure; no framework justification |
| Resource/round/dispatch/precision vs retention policies | P4-LIM01/NUM01 approved this session; retention/P3 replay/auth details unresolved | Approved finite application policies; actual provider limits may only reduce them. Retention/auth/replay policies gate owning tasks; no reopening five-minute expiry |
| Theme switch/account preferences | Two-theme design required; optional local switch proposal, server preferences deferred | FE001 token/system theme support; no settings API/storage expansion |
| Additional UI test packages | P5-TEST01 direction approved this session, no installation permission in Plan | FE001/016, see testing document; version/peer/setup verification in authorized frontend task only |
| Actual deadline/capacity/live eligibility/hosting | External verification unresolved C-06..09 | Relative schedule provisional; no deployment/submission completeness claim |

## Conflicts and corrections proposed

1. PLAN-004 amendment records still say proposed; current human reply approves design only. Preserve historical files; forward decision log/index governs approved status. BE001 reconciles machine contracts, models and examples before implementation of dependent endpoints.
2. Prompt's “approved intentionally buggy sample project” means approved static scenario design, not an existing created/verified sample repository. P4 designed cart arithmetic/fixtures; actual fixture files/execution still Build work and must retain simulated/not_run labels.
3. Earlier frontend “strictness gap” language must distinguish explicit flag from effective behavior. Installed TypeScript6.0.3 API reports effective noImplicitAny=true and strictNullChecks=true; config parsing0errors. No forced config rewrite justified by omitted strict flag; preserve config and verify actual build later.
4. PLAN-002 stored result128KiB vs PLAN-003 transport256KiB: preserve tighter stored bound (P4-COMP01), source unique path -> one window/file. No silent schema enlargement.
5. Installed graph/editor/dropzone/chart packages do not approve features; keep unused imports out of core bundle, no dependency removal now.
6. List DTO does not supply repository association in InvestigationSummary; show it only where actually available (detail), no N+1 source fetch or invented list field. Formal schemas/graph/search/settings extras stay deferred.

All34FR rows accounted for; active/partial/deferred status explicit. Existing R-001..026 and DOD/MVP acceptance remain open for actual evidence, not automatically closed by this matrix.
