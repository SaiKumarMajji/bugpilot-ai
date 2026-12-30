# UNDERSTAND-003 — Definition of done

Stage 1 — Understand. Shared proposed completion standard for later authorized implementation tasks. Documentation creation in this session does not mean any product feature is done. No technical architecture/schema/endpoints are finalized here.

## Feature completion checklist
A feature can be called done only when all applicable items below have actual evidence. “Not applicable” needs a reason and reviewer agreement; “not run” is not a pass. Existing foundational gaps must be fixed in an authorized task or remain a blocker, not silently exempted.

| ID | Required outcome | Reviewable evidence |
| --- | --- | --- |
| DOD-01 | Scope matches approved PRD, FR IDs and MVP criteria; no unapproved features/architecture/dependencies | Linked requirement/criterion IDs, scoped diff and approval references |
| DOD-02 | Behavior and relevant edge cases implemented, including invalid/missing/stale/concurrent/partial conditions | Relevant T-FR/TE-EC tests and actual observed outcomes |
| DOD-03 | Server validates all external/config/model inputs with explicit bounds; client guidance is supplementary | Validation tests at boundaries, invalid-input failures before unnecessary work |
| DOD-04 | Authentication and current ownership/repository access enforced on every affected action and derived view | Two-user/guest negative matrix; revoked/missing access cases |
| DOD-05 | Safe centralized errors, bounded retries/cancel/restart recovery; no false save/verification/completion | Failure injection/race results, safe error/operation references |
| DOD-06 | Secrets/private source protected in client, logs, provider payloads and Git; consent/policy gates enforced | Synthetic secret/payload/log checks; reviewed configuration/template/ignore diff; no real secret copies |
| DOD-07 | No arbitrary repository/upload/generated-code execution or automatic repository modification | Tool/permission/control review and relevant negative tests |
| DOD-08 | Relevant automated tests actually pass; bug fix includes a meaningful regression test where applicable | Exact command, environment, exit status and actual output; no tests that merely mirror code |
| DOD-09 | Typechecking and applicable lint/build checks pass under approved pinned tooling; strictness policy met | Actual command logs for changed workspace and affected integration checks |
| DOD-10 | Existing behavior remains intact; meaningful affected regression checks pass | Targeted suite and any justified broader check, with failure/correction evidence |
| DOD-11 | Data integrity/provenance hold through change: revision-bound citations, run/context guards, deletion and verification semantics | Citation, persistence, conflict and lifecycle test results where affected |
| DOD-12 | Documentation/config templates and safe usage instructions reflect actual supported behavior/limits | Updated docs and API contract reference once architecture approved; unavailable capabilities labeled |
| DOD-13 | Evidence logs record real prompt/transcript, metadata when available, files, commands, checks, errors/corrections, human decisions and commit ref if any | Session/model/decision logs; unknown metadata explicitly not recorded |
| DOD-14 | Change reviewed before any commit; unresolved findings addressed or explicitly scoped as not done | Review findings/resolution and human authorization; meaningful commit message only when commit authorized |
| DOD-15 | No dependency/billing/service/architecture change sneaks into implementation; budget controls verified | Manifest/resource diff, approval record and bounded usage/config review |

## Frontend additions
- Loading, genuine empty, error, disabled, pending and unsaved states are distinct; saved labels require durable acknowledgement.
- Keyboard navigation, visible focus, labels, associated errors and meaningful screen-reader status work on the core flow. No color-only verification meaning, focus traps or active untrusted markup.
- Core actions usable at 360px/1280px and 200% zoom; code/long paths scroll/wrap locally; every supported theme reviewed. Optional theme switch does not become a new Must feature.
- Relevant automated UI/accessibility checks plus manual keyboard/screen-reader/responsive review recorded. Zero critical automated findings on assessed screens is a target, not full conformance certification.
- Private data is cleared/blocked appropriately on logout/session expiration and ownership change; no automatic sensitive draft storage in browser persistence.

## AI, GitHub and verification additions
- Structured output/value/size validation and source/evidence reference checks pass; valid range alone does not establish semantic support.
- Include a known-cause case, insufficient/contradictory case and relevant malicious-data/failure case for changed AI behavior; mode/model when actually known is recorded. Stubs do not prove live operation.
- GitHub reads scoped to current user-authorized installation/repo and captured commit; no write permission/request. Provider credential/token lifetime and protection follow approved policy.
- Suggested fixes remain review-required/unapplied, generated tests remain unrun, and model output cannot set verified/resolved. Only qualified actual checks plus explicit owner action can support user-reported resolution.
- External sends obey allowed-data policy; use synthetic/non-sensitive fixtures for tests. Do not use private key/env values to demonstrate a test in evidence.

## Done versus release-ready
A feature-level stub-tested completion does not establish live integration or public/private-data launch readiness. Release requires applicable MVP-001..042 criteria, real authorized synthetic live checks, official eligibility/deadline and actual account quota/hosting verification, approved data/retention/recovery policy and no-cost deployment evidence. Conditional S/C criteria apply if included; disabled boundaries still must be truthful and safe.

No application code executes automatically as a result of this document. Later tests run trusted BugPilot application/test code under a separate authorized implementation task; tests must never execute arbitrary user repositories. Test commands/CI/schema/API choices belong to Plan/Build, not finalized here.

## Evidence and commit discipline
Record exact commands/working directory, actual pass/fail and corrections, tested revision/context and limitations. Do not fabricate token counts, model identity, duration, service results or screenshots. No automatic commit/push; review first and obtain the required authorization. A task with failed/missing applicable acceptance checks is incomplete, even if UI looks correct.
