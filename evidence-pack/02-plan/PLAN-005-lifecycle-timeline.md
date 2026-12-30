# PLAN-005 — Lifecycle, provisional timeline and evidence/Git workflow

Stage2 — Plan. User-specified one-month window is a planning constraint, **not a verified deadline**. Existing UNDERSTAND-001 Q1/C-07 and UNDERSTAND-003 feasibility S-13 explicitly lack exact date/timezone/runtime-provider eligibility; activation guide insufficient. Available developer hours/start date not recorded. No new calendar deadline or shipping/competition eligibility claim. Relative days below provisional scenario, not a commitment.

## Remaining lifecycle

| Stage | Work / dependencies | Completion evidence / gate |
| --- | --- | --- |
|03-build backend | BE001..018, tests alongside modules, approved policies/contracts first | Scoped diffs + actual tests, real isolated TX, stable docs,BE-GATE reviewer signoff |
|03-build frontend | Only after BE-GATE + separate authorization;FE001..016 | Safe route/session/context/result/check/demo implementations, unit/component/E2E per task |
|04-test | Comprehensive full-stack/regression, mock failures/races/security, approved EV4 cases | Exact actual commands/versions/fixtures,expected vs observed,failures/fixes/rechecks; live synthetic runs separately authorized |
|05-review | Architecture/code/security/dependency/FR coverage review, Codex review where available | Findings/severity/owner/fix/evidence, no unresolved critical issues; no automatic PR/message/commit |
|06-document | README/setup/architecture/API/error/security/alloweddata/retention/demo/release/evidence | Fresh setup reproducible, screenshots synthetic/redacted, actual limitations explicit; docs maintained throughout not only end |
|07-ship | Verify zero-cost host/DB/CI/keymount/TLS/cookie/single-instance/backup/SPA routing suitability and competition requirements | Approved concrete deployment then authorized release/liveURL or runnable package as rules require,synthetic smoke/rollback; no billing/auto upgrade |
|08-automate | Approved GitHub Actions lint/type/build/test jobs; optional Codex automation only if useful | Least privilege/read-only contents, no secrets on untrusted PRs, no private repo mutations,resource ceilings,actual CI results |
 
Automation follows requested lifecycle; small local scripts/tests may accompany Build but no Actions deployed in Plan. CI on BugPilot project is distinct from read-only connected debugging repositories; no permission for agent to modify either now. Avoid pulling production secrets/user data into CI, unreviewed actions or executing generated connected-repo tests. No workflow/reminder/scheduled task created in this session.

## Relative one-month scenario (provisional)

| Relative interval | Target focus | Exit condition / contingency |
| --- | --- | --- |
| Days1..3 | Build authorization,foundation/config/test runtime/contract sync and isolated DB capability | No backend features until own policy gates; unsupported Mongo stops, no fallback |
| Days4..7 | Auth/session/ownership and GitHub user/installation/repo boundaries | Security races/cookie/protocol tests; resolve account/audience/config constraints |
| Days8..11 | Draft/evidence/comparison/provider mock/context/exact consent | No private data sent; bounds/JSONnumeric/counter/claim tests |
| Days12..14 | Execution/findings/fixes/tests/checks/demo + backend integration/docs | Entire BE-GATE must pass; if late, frontend feature schedule shifts |
| Days15..21 | FE foundation/auth/repository/draft/consent/results/check/comparison/history/static demo,per-feature tests | Only after real backend signoff,not concurrent shortcut |
| Days22..24 | Full-stack/EV4/security/a11y/responsive/recovery testing and review | Actual failures fixed; no guessed accuracy/verified claims |
| Day25 | Documentation/evidence/release review | Fresh setup and scope/limitation/secret review |
| Day26 | Authorized zero-cost ship and synthetic smoke if external gates satisfied | If not eligible/suitable,report blocked; runnable fallback only if rules/human accept |
| Days27..28 | Contingency,regression fixes,approved automation,final evidence | Reserve2days; if unused,review rather than add deferred features |

This is an aggressive capacity scenario for a solo project from an empty backend, not a forecast that34implementation tasks fit a month. No effort-hours/velocity inferred. Re-estimate after BE002/004/006 actual work; if backend gate slips, move frontend start and revise submission scope with human before claiming schedule feasible. A month ending at any particular date cannot be inferred from current UTC. Two-day contingency may be inadequate if integration/policy blockers persist; never spend safety proof time on decorative extras.

## Critical path and external dependencies

Principal path: foundation/config/contracts -> actual isolated transaction support -> auth/ownership -> GitHub read-only user access/immutable source -> case/evidence -> context/policy/preview -> execution/references/checks -> backend security/docs gate -> frontend session/consent/core workflow -> full-stack/security/a11y -> docs/rules/host release proof. Pure backend adapter/parser/mock tests can be staged after prerequisites, not unapproved delegated agents or frontend before gate.

High-risk: refresh/Origin-cookie deployment, GitHub callback/user association/token memory loss, exact context/claim/unknown commit/restart, bounded lossless JSON parser/patch validation, source/deletion/verification dependency purge, actual model/policy/account/contest constraints. Runtime limits may reduce throughput, never increase paid service use. No universal installation or consent override workaround.

External verification owners: human supplies applicable official deadline/rules/timezone/account/test target/runtime/host authorization; Codex can verify public documentation or execute specifically authorized synthetic smoke later. Until then no actual model/quota/topology/backup/keymount/deployment guarantee. Zero-cost options need current plan/runtime limits, sleep/process memory/disk/binary/cache/CI/secret provisioning validated at Ship, not a stale “free tier” recommendation now.

## Scope and contingency

Keep approved text-first source-backed core, ownership/security, exact consent, deterministic comparison/static demo inclusion, actual reported verification/history/deletion. Already deferred: screenshots/binary/formal schemas/graph/search/dashboard metrics/account extras/Monaco/extra demo projects. Can simplify layout/animations/optional theme override, avoid nonessential refactors/dependency abstractions, use one synthetic scenario. Any removal of approved behavior/real integration or switch to static-only/runnable-only submission requires human scope decision; static demo never substitutes live capability acceptance silently. No paid/provider/host switch as automatic contingency.

## Per-task evidence and Git discipline

Before work identify exact authorized task/stage/FR/endpoint/decisions/gates; read AGENTS and relevant docs. Record original prompt and full response or current transcript reference, actual model/reasoning/tokens/time/duration only when available, tools,files,exact commands/working directory,outcomes/errors/corrections,manual decisions and actual commit ref if authorized. Unavailable -> not recorded/not verified; do not turn mock/example into executed evidence.

During work use scoped trusted tests and current source diffs; record actual fail/fix/recheck,no private evidence/source/credential/key/hidden reasoning dumps. Store synthetic screenshots/results under appropriate stage and link central logs. At finish review requirements/changed files/secret exposure, update traceability/status with real evidence, summarize limitations and obtain next-stage approval as required. Recommend atomic meaningful commits (roadmaps supply examples) only after explicit commit authorization; do not fabricate hashes or auto commit/push. No messages to external people without explicit instruction.

## Plan exit

Final planning deliverables/forward approval log do not mean all affected Build/release gates passed. [Final planning review](PLAN-005-final-planning-review.md) identifies blocking decisions, assumptions, deferred scope and external verification. Stop here until explicit BUILD-BE-001 authorization.
