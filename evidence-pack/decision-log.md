# Decision log

| ID | Prompt | Decision | Authority/status |
| --- | --- | --- | --- |
| D-001 | SETUP-001 | Preserve source, configuration, environments and dependencies; no commits or pushes | User instruction |
| D-002 | SETUP-001 | Record setup separately from lifecycle stages; attribute existing scaffolding to prior manual work | User instruction |
| D-003 | SETUP-001 | Use Markdown records and .gitkeep placeholders; unavailable metadata is not recorded | User requirements and routine implementation choice |
| D-004 | SETUP-001 | Report strictness, scripts, ignore and security gaps without fixing them in setup | User scope restriction |
| D-005 | SETUP-001 | Wait for approval before Understand; require human approval for significant architecture changes | User instruction |

Historical SETUP-001 status: Understand approval was pending at setup completion. The subsequent UNDERSTAND-001 user request authorizes that task only; see decisions below.


## UNDERSTAND-001 decisions and recommendations
| ID | Prompt | Decision or recommendation | Authority/status |
| --- | --- | --- | --- |
| D-006 | UNDERSTAND-001 | Begin Stage 1 and produce PRD only; no implementation, schema/API finalization, commits or next prompt | Explicit user request; authorized |
| D-007 | UNDERSTAND-001 | Recommend bounded text-first JS/TS MVP with cited hypotheses, independent checks and saved history | Proposed A-01/A-02; human approval pending |
| D-008 | UNDERSTAND-001 | Recommend deferring screenshots/general uploads, formal contracts and rich visualization; preserve these goals in backlog | Proposed A-02; human approval pending, not removed silently |
| D-009 | UNDERSTAND-001 | Guest demo priority and prerecorded fallback need a human decision | Proposed A-03; pending |
| D-010 | UNDERSTAND-001 | Deadline/rules, runtime eligibility, quotas and provider data handling remain unverified | Explicit uncertainty; follow-up verification needed before commitment |
| D-011 | UNDERSTAND-001 | Public/local release, account recovery, consent, retention and collaboration boundaries need decisions | Proposed A-05 and PRD questions; pending |
| D-012 | UNDERSTAND-001 | Proposed success criteria and user-reported verification terminology require approval | Proposed A-06; pending; no achieved outcomes claimed |

UNDERSTAND-001 document creation is complete. Approval of its recommendations and authorization for UNDERSTAND-002: not recorded.

## UNDERSTAND-002 decisions and approval reconciliation
| ID | Prompt | Decision or recommendation | Authority/status |
| --- | --- | --- | --- |
| D-013 | UNDERSTAND-002 | SETUP-001 and UNDERSTAND-001 completed and approved; proceed with detailed Stage 1 documentation | Explicit user request; supersedes earlier pending approval status as historical |
| D-014 | UNDERSTAND-002 | Preserve approved text-first small JS/TS baseline; optional screenshots/comparison/demo/graphs retain original priorities | Approved PRD and scope restriction; no MVP expansion |
| D-015 | UNDERSTAND-002 | Separate analysis progress, user-reported verification and explicit resolution; draft-only no-repo intake | Requirements elaboration; detailed terminology/guards H-01 await review |
| D-016 | UNDERSTAND-002 | Current per-user installation access required; configured GITHUB_INSTALLATION_ID never grants universal user authorization | Explicit user instruction and approved ownership requirements |
| D-017 | UNDERSTAND-002 | Proposed comparison defaults, context/retry limits and performance targets require approval/calibration | New detail H-02/H-06; no measured result or external quota claim |
| D-018 | UNDERSTAND-002 | Deletion/disconnection content handling, retention/backups/provider policy and account/recovery/deployment details need explicit decisions before implementation/private-data release | H-03/H-04; unresolved details, not silent choices |
| D-019 | UNDERSTAND-002 | Document conditional paths without enabling them; choose regression framework and verify external suitability separately | H-05/H-07; optional inclusion/facts remain unresolved |
| D-020 | UNDERSTAND-002 | Stop after six documents, structural checks and evidence updates | User instruction; UNDERSTAND-003 not authorized |

Earlier D-007..012 and PRD wording preserve the historical proposal state. User approval now establishes the PRD baseline; it does not fabricate answers to Q1..Q10, external verification or new H-01..07 detailed policy choices. UNDERSTAND-002 human review/approval: pending.

## UNDERSTAND-003 feasibility decisions and open gates
| ID | Prompt | Decision/recommendation | Authority/status |
| --- | --- | --- | --- |
| D-021 | UNDERSTAND-003 | Complete final Stage 1 feasibility/risk/acceptance/exit documentation only | Explicit user instruction; authorized, no Plan/Build permission |
| D-022 | UNDERSTAND-003 | Preserve approved PRD and existing conditional priorities; completion of prior task does not answer H-01..07 | User scope constraint; no silent requirement changes |
| D-023 | UNDERSTAND-003 | Recommend READY FOR PLAN WITH CONDITIONS; C-01..09 remain OPEN | New recommendation for human approval; no implementation/live-release readiness claim |
| D-024 | UNDERSTAND-003 | Official public docs checked on 2026-12-29, account/runtime/eligibility/deadline gaps retained | Actual research; source register S-01..13, not live integrations |
| D-025 | UNDERSTAND-003 | Private/confidential-data transmission policy blocks unrestricted unpaid AI pipeline; recommend approved non-sensitive fixtures pending decision | R-001/X-01/C-03 OPEN; no approved private-source removal, paid tier or provider replacement |
| D-026 | UNDERSTAND-003 | Logical-run dedupe cannot promise exactly-once upstream AI execution after ambiguous completion | R-015/X-02 interpretation requires approval before backend run logic |
| D-027 | UNDERSTAND-003 | Per-user GitHub association/provider-token custody, auth/recovery, retention/deletion/disconnect rules required before affected implementation | C-02..05/H-01..07 remain OPEN |
| D-028 | UNDERSTAND-003 | Existing dependencies mostly sufficient; test tooling and optional SDK/parser/upload choices need explicit later selection | No install/update/removal; not approved package changes |
| D-029 | UNDERSTAND-003 | Static/local demo fallbacks must be labeled and cannot replace live acceptance silently | Existing PRD fidelity; release/deployment changes require approval |
| D-030 | UNDERSTAND-003 | Stop before PLAN-001; no commit/push/schema/API/source/env modifications | Explicit user instruction |

Current state: UNDERSTAND-003 documents complete for review. All 26 risk entries and 9 exit conditions OPEN. No new product policy/architecture/dependency approvals recorded. Earlier pending entries retain their historical meaning; the approved PRD baseline remains authoritative.

## PLAN-001 — Planning authorization and proposed architecture
| ID | Prompt | Decision/recommendation | Authority/status |
| --- | --- | --- | --- |
| D-031 | PLAN-001 | Begin Stage 2 and complete architecture documents conditionally | Explicit user request; satisfies planning-start authorization for PLAN-001 only. Earlier C-01 pending text remains historical |
| D-032 | PLAN-001 | Maintain modular monolith, approved text-first baseline, read-only/no-execution/no-auto-modification constraints | Existing user requirements; no MVP expansion |
| D-033 | PLAN-001 | Four baseline modules: users/auth/github/investigation; evidence/results/fixes/test drafts/checks/history are investigation components | ADR-002 PROPOSED; no folder/source changes |
| D-034 | PLAN-001 | Central typed core/capability config, startup/shutdown, middleware/error/log boundary | ADR-003/009 PROPOSED; all 17 existing env names preserved, additions/defaults need review |
| D-035 | PLAN-001 | Browser memory access + protected refresh cookie, session-aware auth/ownership; secure origin/CSRF/rotation/race policy | ADR-004 PROPOSED; deployment and refresh concurrency details still pending |
| D-036 | PLAN-001 | Small function-based GitHub/Gemini adapters, existing libraries, no provider registry/DI/repository layer framework | ADR-005 PROPOSED; PLAN-004 details deferred; no dependency or external call |
| D-037 | PLAN-001 | Persist asynchronous logical run before acknowledgment, bounded same-process execution, guarded publication/restart reconciliation | ADR-006 PROPOSED; no unlimited queue/exactly-once upstream charge promise; C-04/X-02 remain approval gates |
| D-038 | PLAN-001 | MongoDB bounded text/provenance baseline, binary uploads deferred; built-in backend test primitives plus deterministic fakes and controlled DB | ADR-007/008 PROPOSED; retention/schema/test wiring/optional inclusion not approved |
| D-039 | PLAN-001 | Carry C-02..09/H-01..07 and risk mitigations forward; no fresh service or deadline verification | Conditional planning can proceed, affected implementation/live/private release blocked until resolved |
| D-040 | PLAN-001 | Stop after six documents, evidence updates and documentation checks | Explicit user restriction; no PLAN-002, Build, env/source/dependency change, commit or push |

ADR-001 follows the instructed modular-monolith principle; its concrete realization and all other ADRs await human review. This task's authorization does not approve every architecture option, close substantive risk/eligibility/privacy gates or authorize future stages.

## PLAN-002 — Database proposals and transaction approval
| ID | Prompt | Decision/recommendation | Authority/status |
| --- | --- | --- | --- |
| D-041 | PLAN-002 | Authorize database documentation only and preserve approved architecture/requirements | Explicit user request; no models/live DB/source/API implementation permission |
| D-042 | PLAN-002 | Require transaction-capable MongoDB for cross-document operations; no silent standalone fallback | Explicit user clarification reply APPROVED; actual topology/capability NOT VERIFIED (DBP-01) |
| D-043 | PLAN-002 | Recommend 9 collections: users, auth_sessions, github_connections, connected_repositories, investigations, investigation_runs, evidence, verification_records, execution_controls | DBP-02 PROPOSED; one MongoDB database, no workspace/graph/demo/finding/fix/test collection explosion |
| D-044 | PLAN-002 | Bounded source/results/findings/fixes/tests/clarification embedded in run; independently removed evidence/check/session/history referenced | PROPOSED, consistent with ADR-002/006/007; no model created |
| D-045 | PLAN-002 | Keep digest-only refresh sessions and approved optional encrypted provider credential envelope, no raw credentials/app keys | DBP-03 OPEN for exact rotation/race/expiry/encryption provisioning; no plaintext fallback |
| D-046 | PLAN-002 | Transactional parent/current-context/budget guards, unique idempotency/active indexes, CAS and access write fences; no external side effects in transaction callbacks | PROPOSED realization under approved topology; exactly-once upstream execution not promised |
| D-047 | PLAN-002 | Access barrier then verified bounded purge; explicit session TTL and cascade semantics; proposed finite retention/tombstone windows | DBP-04 PROPOSED, pending approval; TTL not immediate authorization/deletion or parent cascade |
| D-048 | PLAN-002 | 23 index definitions and stable own createdAt/_id pagination; 32 planned DB checks, no measurements | PROPOSED; partial/unique/update behavior verified only at official-doc level, actual DB tests NOT RUN |
| D-049 | PLAN-002 | Conditional analyzer/upload/demo remains conditional; real private data/provider/hosting/competition gates unchanged | DBP-05/06 OPEN, no scope/provider/billing change |
| D-050 | PLAN-002 | READY FOR PLAN-003 WITH CONDITIONS recommended; stop after seven docs/evidence | Human review required; PLAN-003/Build/commit/push not started |

D-042 is the only newly explicit substantive approval in this task. Schema/retention/limit/session recommendations are reviewable proposals; readiness is not actual database validation or authorization for the next prompt.

## PLAN-003 — REST contracts and explicit scope/auth approvals

| ID | Prompt | Decision/recommendation | Authority/status |
| --- | --- | --- | --- |
| D-051 | PLAN-003 | Authorize REST contracts/OpenAPI/evidence only; backend implementation/testing before frontend features | Explicit request; no source/config/env/dependency/live API/DB changes |
| D-052 | PLAN-003 | Memory-only bearer access + protected HttpOnly refresh cookie, persisted revocation, Origin/CSRF checks | Explicit human answer APPROVED; deployment compatibility/refresh-race tests remain gates |
| D-053 | PLAN-003 | Include deterministic API comparison and static guest demo; defer other conditional extras | Explicit human answer APPROVED; uploads/formal schema/search/dashboard/settings extras excluded |
| D-054 | PLAN-003 | Exact owner-bound short-lived context preview + explicit external processing consent; memory state, no new collection | Explicit human answer APPROVED; no policy/secret bypass |
| D-055 | PLAN-003 | Preserve transaction-capable MongoDB and no standalone fallback for cross-document atomicity | Earlier D-042 approval remains mandatory; actual topology unverified |
| D-056 | PLAN-003 |42 operations/33paths, OAS3.0.3, closed DTOs/envelopes, custom opaque mutation revision, durable key replay for case/run/check only | PROPOSED concrete API design; no route implemented |
| D-057 | PLAN-003 | P3-SC01 minimal processingApproval receipt on existing run document | PROPOSED schema addition requiring human review before affected Build; PLAN-002 unchanged, no collection/model added |
| D-058 | PLAN-003 | P3-VC01 current-base check can reference historical origin run, with explicit actual change/check context; existing checks never rebound | Review clarification of existing schema; human review requested, not silent history rewrite |
| D-059 | PLAN-003 | Rate/TTL/body/context/round/retry settings and deployment/token custody/privacy/budget/retention gates remain proposed/open | Not verified external quotas/free-tier/hosting eligibility; no paid infra |
| D-060 | PLAN-003 | READY FOR PLAN-004 WITH CONDITIONS; documentation checks only, stop pending approval | No PLAN-004/Build/runtime tests/commit/push authorized or performed |

Approvals D-052..054 are actual human clarification replies in this conversation, not inferred from model recommendations. No timestamp for each answer was supplied (not recorded). Earlier architecture/database/risk gates remain open unless explicitly superseded above.


## PLAN-004 — Intelligence/integration decisions and approval reconciliation

| ID | Prompt | Decision/recommendation | Authority/status |
| --- | --- | --- | --- |
| D-061 | PLAN-004 | Authorize ten design documents and evidence only; preserve previous contracts/source/config and stop before PLAN-005 | Explicit user request, no implementation/live calls/dependency/env/commit/push permission |
| D-062 | PLAN-004 | Formal JSON schema validation remains deferred; deterministic comparison only active | Actual human answer “Keep formal schema validation deferred (recommended)”; resolves prompt checklist discrepancy with D-053 |
| D-063 | PLAN-004 | Five-minute owner-bound single-use preview expiry, fresh preview/consent on expiry/restart | Actual human answer “Approve five-minute preview expiry (recommended)” APPROVED |
| D-064 | PLAN-004 | Initial live AI only authorized public nonconfidential or synthetic sanitized nonpersonal data; private/confidential analysis blocked pending compatible policy | Actual human answer “Approve the restricted initial live-data policy (recommended)” APPROVED; actual service/account/audience/eligibility still unverified |
| D-065 | PLAN-004 | Memory-only expiring GitHub user tokens; reconnect after expiry/restart/logout; persistent encrypted storage deferred | Actual human answer “Approve memory-only GitHub user tokens (recommended)” APPROVED; no new persistent encryption key or plaintext token DB |
| D-066 | PLAN-004 | One structured model call/run, deterministic ranking/context/redaction/reference/diff validation, no tools/agents/auto code execution | Concrete design PROPOSED under existing safety direction; no live call or feature implementation |
| D-067 | PLAN-004 | P4-API01 exact canonical preview/exclusions/answers; P4-DB01 approved context/consent binding and execution generation; P4-CFG01 trusted callback URL | Explicit amendments PROPOSED, require review before affected implementation; prior schemas/OpenAPI/env unchanged, no new collection |
| D-068 | PLAN-004 |0automatic model retries; finite proposed budgets/limits; final stored result128KiB and one source window/path preserve tighter DB invariants | PROPOSED P4-LIM01/P4-COMP01; no external quota guarantee, numeric exactness refinement P4-NUM01 requires review |
| D-069 | PLAN-004 |24 planned test suites/8 evaluation cases/20 threat scenarios; no accuracy or runtime security success claimed | Plans NOT RUN; only actual local documentation/schema/arithmetic checks logged |
| D-070 | PLAN-004 | READY FOR PLAN-005 WITH CONDITIONS; stop pending separate approval | Recommendation, no PLAN-005/Build/release start |

D-062..065 are direct human clarification replies in this conversation; individual answer timestamps not recorded. Earlier transaction D-042/D-055 and app auth/consent D-052/D-054 remain in force. No unrecorded agreement to schema/retention/auth-lifetime/hosting/provider-account/competition conditions inferred from planning authorization.


## PLAN-005 — Final frontend planning and implementation order

| ID | Prompt | Decision/recommendation | Authority/status |
| --- | --- | --- | --- |
| D-071 | PLAN-005 | Finalize planning docs only; entire backend, stabilization/testing, API docs/gate, then frontend/full-stack/lifecycle | Explicit current user instruction; no Build/source/config/env/dependency/live API/DB/commit/push authorization |
| D-072 | PLAN-005 | Approve P4-API01/P4-DB01/P3-SC01/P4-CFG01 design amendments | Actual human answer “Approve these design amendments (recommended)”; includes preview exclusions/answers/exact JSON, durable snapshot/consent/fencing, trusted nonsecret callback config; prior files unchanged until authorized sync |
| D-073 | PLAN-005 | Approve P3-VC01 current-base new actual check with historical analysis origin/fixedSHA may differ; never rebind old checks | Actual human answer “Approve this verification interpretation (recommended)” |
| D-074 | PLAN-005 | Approve dev-only Vitest/RTL+DOM/user-event/jsdom/Playwright testing direction | Actual human answer “Approve this frontend testing direction (recommended)”; no install now, versions/peers/setup only in explicitly authorized frontend task |
| D-075 | PLAN-005 | Approve initial P4-LIM01/P4-NUM01 application/context/resource ceilings, bounded decimal comparison,0automatic model retries | Actual human answer “Approve these initial bounded policies (recommended)”; actual provider limits may only reduce caps, live calls blocked until suitability verified; does not approve unrelated auth/retention/P3 replay details |
| D-076 | PLAN-005 | Recommend React Router7 declarative pages, one RTK Query cache with Axios transport, local forms and uncached credential/preview commands | Concrete frontend design under existing installed stack; no new runtime dependency or feature code |
| D-077 | PLAN-005 |12canonical pages, natural-language progressive intake, exact review and honest evidence/hypothesis/unrun/user-check labels; deferred extras remain excluded | Design recommendation preserving approved34FRscope; optional local theme override not server preference feature |
| D-078 | PLAN-005 | Preserve frontend config: installed TS6compiler API reports effective noImplicitAny/strictNullChecks=true despite omitted strict flag | Actual config/metadata inspection,0parse errors; not application compile/build proof, no forced config fix |
| D-079 | PLAN-005 |18backend/16frontend tasks with per-task tests/evidence and BE-GATE; relative month scenario provisional | Planning only; no exact deadline/timezone/hours/velocity or completion promise; backend actual proof before frontend |
| D-080 | PLAN-005 | Planning docs COMPLETE WITH CONDITIONS; foundation-only BUILD-BE-001 recommendation after explicit human authorization | No Build started; auth/retention/test-target/service/rules/host gates still open |

D-072..075 are direct human replies in this conversation, not model-inferred approval. Individual answer times not recorded. D-042/052..054/062..065 remain in force. Original prompt/answers/tool evidence linked by session log; old proposed wording is historical, not silently overwritten.

## BUILD-BE-001 — Backend foundation

| ID | Prompt | Decision | Authority/status |
| --- | --- | --- | --- |
| D-081 | BUILD-BE-001 | Begin backend foundation only; preserve frontend, installed dependencies, lockfile, production TypeScript configuration and actual environment files | Explicit user attachment; no commit/push or next-task authorization |
| D-082 | BUILD-BE-001 | Follow final roadmap: no public endpoint in BE001; health/liveness/readiness remain BE002 | Scope reconciliation against PLAN-005; empty version router and canonical 404 implemented, no fake readiness |
| D-083 | BUILD-BE-001 | Import-safe app/config boundaries, explicit optional env-file loading, approved-name allowlist, disabled integration groups and loopback startup | Foundation implementation within existing modular monolith; no actual secret/key file read or service connection |
| D-084 | BUILD-BE-001 | Reuse installed dependencies and native Node test runner | No dependency additions/removals; package script/main changes and generated-test ignore only |
| D-085 | BUILD-BE-001 | Compile tests using existing tsc and run Node tests in-process after worker/tsx EPERM | Environment correction; same assertions, no skips or weakened checks; 23 final tests passed |
| D-086 | BUILD-BE-001 | Keep DB/auth/rate/CSRF/business schemas/provider clients and health endpoints in owning tasks | No significant architecture amendment; foundation is not a release/security-readiness claim |
| D-087 | BUILD-BE-001 | Stop after evidence and review; recommend BE002 only after explicit authorization and an isolated transaction-capable test target | Recommendation, not approval or database verification |

## BUILD-BE-002 — Database lifecycle and isolated verification

| ID | Prompt | Decision | Authority/status |
| --- | --- | --- | --- |
| D-088 | BUILD-BE-002 | Implement database/shared lifecycle plus EP-H01/H02; no business models, frontend, actual env changes or app DB access | Explicit current user attachment; BE001 regression checks passed before edits |
| D-089 | BUILD-BE-002 | Follow final roadmap, creating health/readiness here rather than assuming they existed in BE001 | Approved roadmap precedence; no fake dependency readiness |
| D-090 | BUILD-BE-002 | Propose zero-cost isolated test setup before installing/downloading | Actual first user clarification answer; proposal authored before approval |
| D-091 | BUILD-BE-002 | Approve dev-only mongodb-memory-server-core12.1.0 and official MongoDB8.3.16 Windows x64 download/start for temporary loopback replica set | Actual user answer “Approve this isolated test setup and download”; synthetic fixture URI/data only, no actual application URI, billing or Docker requirement |
| D-092 | BUILD-BE-002 | Topology + read-only transaction capability at startup; no application probe writes; real write commit/rollback in isolated gate | Implementation of approved transaction requirement; read_verified explicitly distinct from write/deployment verification |
| D-093 | BUILD-BE-002 | Use supported core session APIs with zero application callback retries and bounded phases | Installed driver withTransaction timeoutMS ineffective; no automatic unknown-commit replay, no standalone fallback |
| D-094 | BUILD-BE-002 | Keep collection-specific schema/index/owner/CAS/fencing implementation in BE003 and owning domains | Approved roadmap; no abstract base models/generic repositories/destructive index sync |
| D-095 | BUILD-BE-002 | Stop before BE003; actual integration result and final task readiness must remain explicit | No next-task/commit/push approval inferred; final verification record governs status |

Final observed outcome (2026-12-30 completion checkpoint05:59:57.7967908Z): approved isolated integration passed (real connection, commit/rollback, unique fixture constraint, session cleanup, DB-loss readiness and standalone rejection). D-091 approval was executed only against owned synthetic fixtures. BE002 scope complete pending review; actual application DB, production/sharded deployment and future models remain unverified. No BE003/commit/push started.

