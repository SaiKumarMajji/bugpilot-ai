# UNDERSTAND-003 — Understand stage exit review

Stage 1 — Understand, final requested task. **Recommendation: READY FOR PLAN WITH CONDITIONS.** This is a recommendation for human approval, not authorization to start PLAN-001 or a claim that unresolved risks are solved.

## Basis and limits
Reviewed the PRD and all six UNDERSTAND-002 documents, instructions/decision logs, current manifests/TypeScript/ignore/source inventories and installed metadata. Existing documentation has 21 journeys, 34 functional requirements, 27 business rules, 116 edge cases and 19 NFRs with planned traceability. This session adds feasibility, 26 OPEN risks, 42 proposed MVP criteria, this exit review and a shared definition of done. These counts are subject to final structural verification; none are executed product tests.

The text-first individual JS/TS investigation workflow has enough behavioral definition to plan a modular monolith. Existing stack is suitable in principle. Empty backend, missing test/tooling foundation, provider-data privacy tension, multi-user GitHub authorization and unverified service/deadline assumptions prevent a confident implementation/release commitment. Approximately one month is the supplied window; remaining hours/exact deadline/velocity are unknown.

## Coverage and ready-for-planning work
| Approved area | Requirement/acceptance coverage | Planning readiness |
| --- | --- | --- |
| Accounts/workspace | FR-AUTH-001..003, FR-WORK-001, FR-SET-001; MVP-001..004/031 | Behavioral boundary ready; concrete session/recovery policy OPEN |
| GitHub reads/source | FR-GITHUB-001..004; MVP-005..008 | Read-only/user intersection/commit provenance ready; identity/token custody design OPEN |
| Intake/text evidence | FR-INV-001..003, FR-EVID-001/003; MVP-009..012/014 | Bounded draft/edit/clarify semantics ready; exact limits/provider-data eligibility OPEN |
| AI/findings/fix/tests | FR-AI-001..003, FR-REF-001, FR-CAUSE-001, FR-FIX-001, FR-TEST-001; MVP-017..024 | Output/uncertainty/no-execution boundaries ready; actual selected-model quality/availability OPEN |
| Verification/history/deletion | FR-VERIFY-001/002, FR-HIST-001, FR-DELETE-001, FR-SYS-001; MVP-025..027/032/034 | Explicit owner verification/recovery goals ready; precise proof/retention/revoke semantics OPEN |
| Frontend/accessibility | FR-UI-001; MVP-033/041/042 | Core states/responsive/a11y targets ready; test tooling and calibrated performance OPEN |
| Conditional extras | File uploads, API diff/contracts, graph, search/dashboard/demo/preferences; MVP-013/015/016/022/028..030 | Keep existing priorities; not silently added to Must; approval and safe enabled/disabled boundaries required |
| Release/budget | PRD SC-01..10; MVP-035..040 | Planned gates defined; live service checks, exact build rules/deadline, privacy and hosting remain OPEN |

## Contradictions, tensions and missing decisions
| ID | Finding | Recommended resolution; not silently applied | Decision/gate |
| --- | --- | --- | --- |
| X-01 | Private repo/evidence protection versus unpaid AI data constraints | Review S-04 in feasibility; recommend non-sensitive public/synthetic live demo boundary pending approved data policy. Private retrieval does not authorize external transmission | Human approval; blocks private-data pipeline/live use |
| X-02 | “One investigation request” may be read as exactly-once provider billing after unknown timeout | Guarantee one accepted logical operation; durable dedupe/late-result guards, but disclose upstream uncertainty, no blind resend | Approve FR-INV-003 interpretation before backend run logic |
| X-03 | Delete/purge sensitive derivatives versus preserving historical evidence/results | Content deletion/access removal wins; keep only safe provenance/status permitted by approved policy; derived content cannot hide deleted text | H-03 before persistence/deletion implementation |
| X-04 | Current access/revoke enforcement versus historical cached source/analysis display | Fail closed on disconnected/uncertain source access; approve derived-result retention/display and revocation detection approach | H-03 plus GitHub association design |
| X-05 | PRD has proposed/pending historical wording while subsequent request confirms PRD approval | Treat PRD baseline as approved per D-013; leave old documents as historical. Unanswered policies/optional selections are not invented. UNDERSTAND-003 completion request does not explicitly ratify every H choice | Decision log reconciles status, new details remain pending |
| X-06 | Prior NFR byte caps, total context and response-time/run ceilings are proposals | Enforce all approved caps including instruction/output/token budget; do not infer token support from bytes. Measure/calibrate, distinguish cold-start and external time | H-02 before work-budget implementation |
| X-07 | Formal contract/JSON comparison wording can imply broad validator or native parse sufficiency | Keep comparison Should, formal contracts Could; strict duplicate/precision semantics require suitable parser strategy, no AI/remote schema execution | H-05/06 before analyzer work |
| X-08 | Read-only guest prerecorded sample versus full live acceptance | Guest stays conditional; fixture mode visible, developer verification real or simulated explicitly. Static sample cannot satisfy live SC-01/MVP-035 | H-05 and evaluator requirements |
| X-09 | Public secure registration versus unspecified recovery/account deletion/geography | Approve supported audience, recovery/session/account lifecycle and data policy; no fake email delivery, no automatic public launch | H-04 before public-account commitment |
| X-10 | Required passing tests/strict checks versus missing scripts/backend/tests/frontend strictness | Authorized foundation task first; runtime/type peer compatibility checks and frontend automation selection | H-07/tooling gate |

## Exit conditions and blockers
All conditions are **OPEN**. Plan can investigate and resolve them after human authorization; backend feature implementation and release have narrower separate gates.

| Condition | Needed evidence/decision | Blocks | Proposed owner |
| --- | --- | --- | --- |
| C-01 | Human approval of this exit recommendation, preserved baseline and decision register | Starting PLAN-001 | Human project owner |
| C-02 | Approved session/ownership model, per-user GitHub installation association and secure provider-token custody | Backend auth/GitHub feature implementation | Human decision with later Codex design evidence |
| C-03 | Allowed-data/provider privacy/audience policy; S-04 constraints reviewed; no unapproved real private sends | Provider data pipeline/private-data use | Human project owner |
| C-04 | Approved lifecycle/verification terminology, logical-run guarantee, deletion/disconnect retention and cleanup behavior | Backend run/persistence/verification feature implementation | Human project owner |
| C-05 | Agreed typed limits/budgets, test/runtime foundation and frontend strictness work; actual compatible checks later | Feature acceptance; foundation must precede product build | Human/tooling decision, later actual test evidence |
| C-06 | Actual authorized MongoDB connection, GitHub two-user read/revoke flow, selected model/capability/quota on non-sensitive synthetic inputs | Claiming live integrations/MVP release, not documentation Plan | Later authorized integration task |
| C-07 | Applicable official build rules/exact deadline/timezone and Gemini runtime eligibility | Competition/provider commitment and submission readiness | Human supplies official reference/clarification; later verification |
| C-08 | No-cost host/DB/CI/evidence suitability, safe secret mount, backup/restore/deletion and actual deployment checks | Hosted durability/public deployment claim | Human deployment decision and later checks |
| C-09 | Conditional feature inclusions, supported regression framework and actual developer capacity | Committed implementation scope/schedule | Human project owner |

Before baseline backend feature implementation, resolve C-02..05 design/policy pieces and approve scope/tooling through Plan; an isolated non-sensitive feasibility spike may be authorized separately. This assessment itself authorizes neither code nor live credential use. C-06..08 remain release gates and cannot be marked passed merely by a docs link or mock. No auth/security boundary should be downgraded to make progress appear complete.

## External verification findings
Official documentation was accessed on 2026-12-29, with URLs/status in feasibility S-01..13. This confirms documentation support, not account-specific availability, safe deployment or connectivity. Runtime Gemini eligibility and exact deadline remain unresolved: the [GfG activation guide](https://media.geeksforgeeks.org/auth-dashboard-uploads/main.pdf) does not establish them. Do not apply separate bounty rules to the build contest. No MongoDB/GitHub/Gemini live test, billing/permissions change or external private-data transmission occurred.

## Scope and fallback recommendations for approval
Keep all approved Must behavior. Defer conditional screenshots/uploads, graph, formal contracts, advanced search/preferences and multiple demo projects. Prefer one small synthetic shopping-cart fixture if guest demo included. Recommend public/non-sensitive live input until privacy policy supports wider use; this is a proposed restriction, not an automatic requirement change. Use drafts/history and labeled static fixture during outages. Local evaluator demo is a contingency only if accepted; no claim it satisfies a hosted/live submission automatically. Never substitute a paid provider, universal installation, automatic repair or execution.

## Stage outcome
Requirements analysis and evidence documents are ready for review. Implementation, service feasibility tests and release gates are incomplete. The recommendation permits **human-approved planning to resolve conditions**, not unconditional implementation. No Plan documents, schemas, endpoints, feature code, dependencies or environment changes were created. No commit/push. Stop and await explicit authorization for PLAN-001.
