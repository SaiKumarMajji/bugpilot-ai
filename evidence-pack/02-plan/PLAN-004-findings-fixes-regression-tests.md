# PLAN-004 — Findings, fixes, regression tests and human verification

Stage 2 — Plan. FR-REF-001/CAUSE-001/FIX-001/TEST-001/VERIFY-001/002; BR-012..018/021; EP-R04/R07/V01..04/I06; PLAN-003 SourceReference/Finding/Fix/TestDraft/Verification DTOs; PLAN-002 bounded run result and append-only verification_records. R-011/012/014/024 remain open until tests. No fix, test or actual sample repository executed/modified.

## Claim model and deterministic reference checks

| Category | Meaning | Trusted authority / display |
| --- | --- | --- |
| User observation | What owner supplied in evidence/description | user_supplied, not independently confirmed by platform |
| Extracted observation | Exact bounded span parsed from supplied material | Preserve origin/evidence/span; extraction not causal truth |
| Deterministic finding | Saved strict comparison result | deterministic_comparison; config and source evidence refs, equality not contract/fix proof |
| AI hypothesis | Evidence-supported candidate causal interpretation | ai_hypothesis; explanations, alternatives, uncertainty in limitations; never auto verified |
| Human-reported check | Actual observation entered by owner | user_reported plus method/environment/time/support/change context |
| Resolved case | Explicit owner resolution under current qualified pass guards | Scoped supported user report, not universal correctness or proof AI cause was correct |

Post-generation algorithm independent of provider guarantees:
1. Validate top-level object/keys/schema/depth/bytes and cross-field mode before interpretation. Unknown privileged field such as resolved, toolCall or ownerId rejects whole candidate, never silently apply.
2. Freeze approved manifest lookup maps: selected evidence ID -> sanitized content/version/checksum; sourceId -> repo ID/SHA/path/start/end/sanitized lines. Excluded stored evidence is not model-visible authority. Captured commit never substitute current branch.
3. For each hypothesis, require refs in those maps, source range integer start<=end and fully inside one contiguous approved window. A range crossing an omitted gap fails even if file exists. quotation exactly equals specified sanitized lines (normalized LF only, no ellipsis/whitespace invention); reject raw pre-redaction quotes. Do not fetch a new file to justify invented citation.
4. Derive canonical SourceReference from manifest: full repo ID/commit/path/range, bounded actual excerpt or explicit budget/unavailable omission, validation=validated_captured_reference. This validation label proves captured location only. Server assigns Finding ID/kind; never model-controlled verification/outcome.
5. Check supporting explanation relevance conservatively: nonempty mechanism linked to observation and source, contradiction/unknown explicit. Deterministic checks cannot prove causality; user review/evaluation required. If no source relevant, retain only evidence-based insufficiency/limitation, no file-specific cause/fix.
6. Validate fixes/tests with accepted finding graph; remove orphan dependents. Attach server deterministic/observed evidence summaries only, no model rewritten “facts”.
7. Before publish/source display recheck current authorization/live parent/current run/input/evidence/access epochs/cancel/generation. A valid old reference may be historical/stale but inaccessible private material is withheld/purged under approved policy.

| Fault | Policy | New provider call? |
| --- | --- | --- |
| Invalid JSON/unsafe key/wrong schema/global byte or security failure | Failed ANALYSIS_INVALID; no raw output display/persist as trusted result | None automatically |
| Individual invalid evidence/source reference | Reject that hypothesis (conservative whole finding), its fixes/tests; add safe partial limitation without fabricated reference | None; user may prepare narrower new context |
| Invalid fix range/diff but valid hypothesis | Omit fix and dependent fix-linked tests, retain valid hypothesis/independent test intent | None |
| Invalid local finding/fix keys or duplicated keys | Reject ambiguous graph; failed if cannot safely isolate | None |
| No usable hypotheses but valid honest summary/limitations | Partial insufficiency, no causal claims; or awaiting_clarification if allowed questions | None |
| Some useful validated complete components | Partial result, clear omitted component categories | None |
| Revoked/deleted/stale context | No publication; interrupted/cancelled/unavailable safe status | No hidden rerun |
| Need new source/data | User-guided new preview/consent and distinct R01 within caps | Explicit owner action only |

Invalid references are not corrected by guessing “closest line”. Exceptions never return source/credential/driver messages. Persist only validated result subset within PLAN-002128KiB result cap (stricter than API256KiB ceiling) and safe category counts; no raw candidate dump. Server fields actual generatedAt/provider/model when known, otherwise null model; no fictional runtime times.

## Minimal fix proposal and nonexecuting patch validation

A FixDTO contains accepted findingId, canonical target SourceReference, bounded patch/explanation/expectedImpact/risks, review initially unreviewed, applicationReport=null, stale as derived, actual creation time. One file per fix,<=5fixes/16KiB UTF8 patch each. Multiple-file repair withheld or split only when each independently supported and visible; never expand context secretly.

Deterministic unified-diff validation design: accept only ordinary text hunk syntax, exactly one a/path and b/path matching same captured allowed file, no absolute/dotdot/rename/newfile/delete/binary/mode/submodule change. All hunk original offsets/counts must fit captured contiguous approved window(s); ordered nonoverlapping hunks; deletion/context lines exactly match approved sanitized lines; additions bounded and parsed as inert text only. Patch containing redaction placeholder in required original context cannot be claimed to match original repository—either withhold patch or show intent with limitation, never disclose original secret.

Can construct a temporary in-memory string for captured-window applicability and count hunk lines without writing files or executing code. This proves only local text-context agreement, NOT full-file application, syntax/type safety, behavioral correctness, absence of malicious logic or regression. Do not invoke git apply, compiler, package manager, AST plugins, test runner or shell on connected source. Any parser/library addition requires explicit approval; existing tools suffice for bounded handwritten diff validation only if tested.

User-facing explanation includes mechanism, narrow expected effect, assumptions and side effects. Detect high-risk patterns (new network/credential/execution/destructive operations) as review warnings/withhold where outside bug scope; static patterns do not prove a patch safe. No apply/write/commit/PR endpoint, no hidden modification even on “reviewed” or user-reported application. R07 changes only bounded review metadata/run revision; rejected/stale remains unverified. If repository selection/context moves, keep original SHA provenance and mark stale; require new investigation for current code.

## Regression test drafts

Generate within same approved model candidate, not separate test call. TestDTO: accepted findingId and optional fixId, title/purpose/preconditions/input/expectedResult/testType, evidenced framework or null, optional code<=16KiB, targetLabel/null; server assigns origin=ai, executionStatus=not_executed, actual createdAt. No file-specific test path created automatically.

Test intent explains reproduction before proposed fix and expected behavior after, plus boundary/regression coverage. Available convention proof comes from approved package manifest/test source, inert text only; do not infer Jest/Vitest because app dependencies here use React. If missing convention, framework=null/code=null and provide portable test intent/manual steps; no dependency installation. Assertions should fail on symptom and not merely mirror implementation. Test suggestions can be incomplete, never pass/fail output. Generated test references derive accepted finding context; no unrelated or nonexistent function import accepted as demonstrated working code.

For synthetic cart fixture, proposed checks: quantities1/2/3 produce54000; all quantity1 preserves51500; empty list0; zero quantity does not contribute if domain permits; invalid/negative/fractional quantity behavior unknown until policy supplied. This is arithmetic/test intent only, no observed execution. Conventions not supplied -> code null. Never execute generated/untrusted tests on server; human independently selects environment and reports actual result through V01.

## Human verification and current context

V01 append-only actual check/command/steps + outcome/not_run, expected/observed, supporting live evidence, environment, actual observedAt if known, tested revision/change context. Persist current base context; optional historical runId is origin only (P3-VC01 review remains open), old records never rebound. Tested fixed SHA may differ from buggy analyzed SHA. New support evidence invalidates old analysis but may support a new current actual check. Missing essential context -> incomplete, cannot resolve. Automated_test still user-reported, not platform-executed.

V04 explicit same-owner current qualified pass + support/access + no relevant known failure, transaction with case resolution pointer. A passing test can support symptom resolution without proving original hypothesis universally; display scope/remaining gaps. Failure/new contradiction/material context reopens/stales; new not_run incomplete report alone cannot erase prior qualified outcome. Superseding correction append, no overwrite or AI-generated pass. Removal/disconnect fences source-dependent record display/eligibility and cleanup, no historical text leak.

## Visualization boundary

FR-VIS-001 cause graph remains deferred. Active result bundles readable evidence/hypothesis/source/fix/test/check cards, no new graph DTO/endpoint/database. Future view could derive bounded nodes from existing IDs and labeled supports/suggests/reported_check relations, never infer causal edges or calibrated probabilities. Any later graph requires explicit approval, accessible text parity, reference/cycle/size rules; no graph database justified.

Planned T4-12..19, evaluation EV4-01..08 and TH4-11..15/18 cover forged refs/quotes, adversarial patches, stale checks, insufficient evidence, logical relevance and user-only resolution. All remain NOT RUN. No claim a sample fix is typechecked/applied, regression test executed or hypothesis independently verified.
