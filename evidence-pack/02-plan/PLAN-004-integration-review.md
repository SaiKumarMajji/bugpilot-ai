# PLAN-004 — Integration review, approvals and readiness

Stage 2 — Plan. This task authorizes ten design documents/evidence only, not source/models/API/env changes, provider calls, deployment, Build, commit/push or PLAN-005. Backend implementation/tests precede frontend features. All existing prior docs/OpenAPI preserved; amendments below are explicit proposals, not silent edits.

## Verified human decisions

| Record | Actual authority / current interpretation |
| --- | --- |
| D-042/D-055 | Transaction-capable MongoDB for cross-document atomicity, no silent standalone fallback; actual target NOT VERIFIED |
| D-052 | In-memory application bearer access, protected HttpOnly refresh cookie, rotation/session revocation/Origin-CSRF; deployment/race evidence still required |
| D-053 | Deterministic API comparison and static isolated demo included; other extras deferred |
| D-054 | Exact short-lived owner-bound single-use preview and explicit consent, bounded temporary server memory/no new collection |
| PLAN-004 scope reply | Formal JSON schema validation remains deferred despite prompt's “previously approved” wording; no endpoint/schema validation product scope added |
| PLAN-004 expiry reply | Five-minute preview expiry APPROVED; expiry/restart requires fresh preview/consent |
| PLAN-004 provider reply | Initial live analysis restricted to authorized public nonconfidential or synthetic sanitized nonpersonal data APPROVED; confidential/private-source AI remains blocked pending compatible policy |
| PLAN-004 GitHub reply | Memory-only expiring GitHub user tokens APPROVED; reconnect after expiry/restart/logout, persistent encrypted storage deferred |
| Inherited restrictions | Text evidence active; screenshot/binary conditional/deferred, read-only GitHub, no repo execution/modification, no paid service/provider substitution |

Latest request lists previous tasks completed; this authorizes PLAN-004 planning and does not approve every previous numeric/schema/policy proposal. Conditional screenshot uploads are not implemented/enabled, a distinction from the prompt checklist. No claim former manual scaffolding was Codex-generated. P3-VC01 verification interpretation remains reviewable, not an actual check/result.

## Architecture compatibility matrix

| Source | PLAN-004 realization | Gap / action |
| --- | --- | --- |
| ADR-001/002 modular monolith | Same process feature modules; pure analyzer, static demo now included | No folders/source moved; approved scope additions already D-053 |
| ADR-003 config | Preserved17names; external capability separate from DB readiness | P4-CFG01 nonsecret callback URL proposed; actual model/limits/audience/host unverified |
| ADR-004 auth | Existing bearer/cookie/revocation/CSRF retained; GitHub credential custody separate | Token lifetimes/hash/replay/deployment gates still open, no unrelated auth redesign |
| ADR-005 adapters | Small GitHub/Gemini functions, native fetch, deterministic fakes | No SDK/framework/dependency addition; runtime compatibility/test wire before Build |
| ADR-006 async execution | Durable202/run/admission/reservations, same-process worker,0automatic model retries | Concrete generation fence/approved payload persistence P4-DB01 needed |
| ADR-007 evidence/retention | Bounded text/comparison/approved snapshot, source-restricted outputs | No uploads; purge exact approved copies too, retention/backup gates remain |
| ADR-008/009 tests/logs | T4/EV4 plans and safe metadata only | No runtime tests passed; no secret/full payload/hidden reasoning logs |
| PLAN-002 runs | Existing enums/keys/counters/dispatches/source refs/results | Source one contiguous window/path preserves unique path; final stored result<=128KiB |
| PLAN-003 preview/API | Existing I07/R01/R06 lifecycle and revisions | P4-API01 explicit exclusions/exact answers/transmission version not in current DTO |
| PLAN-003 findings/fixes/tests/checks | Server maps candidates into existing DTOs; actual human reports only | No confidence/graph/execution endpoint, no silent extra persisted candidate fields |
| OpenAPI3.0.3 |42 operations/33paths unchanged | Specification not edited; approved future amendments need synchronized DTO/schema/contract tests |

## Proposed amendments and exact review boundaries

**P4-API01 — preview/exclusion/disclosure, requires approval before affected implementation.**
- PreviewInput additions: excludeEvidenceIds optional array<=10 unique ResourceId, excludePaths optional array<=20 unique exact VR-PATH; validate owner/same case/source selection, no exclusion override of hard security policy.
- Exact transmitted user payload must include contextFormat=bugpilot-context-v1, visible selected case/repository SHA, evidence content, source windows, clarificationAnswers<=6 (2rounds*3; question text<=1000, answer<=4000 or null, status answered/skipped, question/origin refs), provenance labels and bounded visible limitations/omissions. Existing ContextContent has none of these answer/exclusion/version fields; do not send invisible additions.
- Add ContextPreview.approvedContextJson (exact canonical UTF8 JSON text<=48KiB) as authoritative transmitted user data, with existing content/repository/omissions derived views required to agree. Add providerBinding containing provider/model/templateVersion/outputSchemaVersion/configFingerprint. Exact JSON inspectable; provider receives only that canonical text, not reconstructed current fields.
- Preview metadata bind/display configured provider+model/templateVersion/outputSchemaVersion/policy/config fingerprint so changes invalidate; hash excludes volatile UI expiry/bearer data. Clarification data remains a category of user investigation text; ProcessingPolicy.dataCategories proposed clarification enum and maxItems4 must be updated together; no new standalone category silently accepted under existing enum.
- Retain endpoint count/status/revisions/error codes; update OpenAPI/DTO/payload examples and exactness tests together in authorized amendment task, not now.

**P4-DB01 — frozen approved user snapshot, consent receipt and process fence, requires approval before run implementation.**
Extend existing investigation_runs only; no collection:
- Existing P3-SC01 processingApproval:{provider,policyVersion,approvedAt,approvedBy,contextFingerprint}; approvedBy=owner, event times actual. Add approved configured model/templateVersion/outputSchemaVersion/contextFormat/configFingerprint to binding (bounded128char IDs/64hex digest).
- approvedContextJson: private canonical sanitized selected user payload<=48KiB UTF8, exact hash verified; no trusted system prompt/raw provider reply/hidden reasoning. Existing inputSnapshot.evidenceRefs cannot alone reproduce review-time redaction/selection/answers after restart/config change. One bounded duplicate canonical payload is justified for exact transmission/references; not an audit log copy. Existing sourceFiles remains bounded manifest/projection; de-duplicate future physical representation only through separately reviewed schema design.
- executionOwnerGeneration: opaque standard random process-generation ID<=128chars/null initially; deadlineAt actual server timestamp, dispatch ownership set under transaction, terminal publication guards current generation. No distributed lease service implied; single active process ensured operationally. Existing schemas mention guarded recovery but have no explicit generation/deadline fields, so do not claim implemented lease/fence.
- Optional operational usage extension totalTokens/reportedModel/contextBytes/durationMs only if persisted requirements justify; existing providerUsage input/output remains sufficient to log available safe metadata transiently. No silent total field addition. All snapshots/bindings follow contentState purged branch: remove approvedContextJson and sensitive fingerprint/payload metadata per existing deletion/retention policy; minimal noncontent consent status only if explicitly allowed.
- Validate aggregate BSON/document/input caps, consent/payload consistency, conditional publication/unique indexes and purge every duplicated sensitive derivative. No migrations/models created.

**P4-CFG01 — trusted callback origin, requires approval before config implementation.**
Propose nonsecret GITHUB_CALLBACK_URL addition because CLIENT_URL is frontend origin. All existing17names preserved; exact registered HTTPS backend /api/v1/github/callback, local exception isolated. No env file/settings modified. Reject unsafe Host/forwarded derivation. Alternative only explicit reviewed same-origin routing; no guessed backend host.

**P4-LIM01 / P4-NUM01 — reviewed finite policies, proposals not external quotas.**
Context budget table centralizes five-minute approved preview plus proposed memory/tree/source/input/output/attempt/round/day/deadline settings; numbers require approval/calibration before affected live Build. Numeric token normalization preserves exact bounded decimal equality and rejects unsafe integer/precision/size; dependency-free parser must prove correctness or seek vetted dependency approval. Source ranking weights and patch parser behavior proposed/testable, not measured quality.

**P4-COMP01 — no schema expansion for size mismatch.**
Prior PLAN-002 result128KiB vs PLAN-003 candidate/public response256KiB ceiling: final mapped stored result must fit128KiB, preserving existing schema, while bounded transport/candidate parsing can use256KiB before strict reduction/rejection. User sees explicit partial omission, not silently cut patch/test text. Existing sourceFiles unique path: one contiguous window/file now proposed, no duplicate same-path rows. More windows or larger stored results would require separate amendment; no undocumented enlargement.

## Requirements and business-rule coverage

All active Must behavior maps to existing APIs and pipeline; this is design traceability, not acceptance passed. For detailed endpoint->validation->DB->test matrix retain PLAN-003 traceability, no duplicates here.

| Requirement(s) | Design / endpoint | Planned proof |
| --- | --- | --- |
| FR-AUTH-001, FR-AUTH-002, FR-AUTH-003, FR-SET-001 | Existing A01..06; memory GitHub token bound session, account view/logout only | Prior TP-A* plus T4-06/09/18 |
| FR-WORK-001 | Actor/live-parent/reference scopes every private stage/view | T4-05/09/18/23, TH4-06/13 |
| FR-GITHUB-001, FR-GITHUB-002, FR-GITHUB-003, FR-GITHUB-004 | G01..09/I07 immutable authorized ranked source, revoke fences | T4-04..06/18 |
| FR-INV-001, FR-INV-002, FR-INV-003 | I01..07/R01..06 draft/no-repo/consent/run lifecycle | T4-01/03/08..11/17 |
| FR-EVID-001, FR-EVID-003 | E01..04/context exactness/redaction/policy | T4-02/07..10/18 |
| FR-EVID-002 | Deferred uploads/screenshots, no multipart | Prior TS-SCOPE; no upload success claim |
| FR-API-001 | C01 deterministic comparison artifact | T4-02/22, EV4-02 |
| FR-API-002 | Formal validator deferred, unsupported schema fields rejected | T4-22 boundary only |
| FR-AI-001, FR-AI-002, FR-AI-003 | One structured model call + bounded questions/no tools | T4-03/08..14/20/21 |
| FR-REF-001, FR-CAUSE-001 | Captured-only refs and qualitative hypotheses | T4-13/14, EV4-01/05/06/08 |
| FR-VIS-001 | Graph deferred, accessible linked cards retain compatibility | No active graph contract |
| FR-FIX-001, FR-TEST-001 | R04/R07 bounded review-only/unexecuted drafts | T4-15/16, EV4-01/03/04 |
| FR-VERIFY-001, FR-VERIFY-002 | V01..04/I06 actual user report and explicit guarded resolution | T4-19; BR-015/016 |
| FR-HIST-001 | I02/I03/R02/status/result/current provenance | T4-17/18/21 |
| FR-HIST-002, FR-DASH-001 | Basic status/date list only, search/dashboard extras deferred | Prior API paging tests; no analytics endpoint |
| FR-DEMO-001 | D01/D02 static cart fixture, prerecorded/simulated | T4-24, EV4-01 |
| FR-DELETE-001 | I05/E04 barriers/purge include approved snapshot | T4-17/18, TH4-18 |
| FR-UI-001 | Exact review/inert responsive accessible states; frontend later | Prior UX acceptance + T4-18/24; UI not built |
| FR-SYS-001 | Durable admission/publication/budgets, no unknown retry | T4-10/11/17/21/23 |

BR-001..027 remain authoritative. No new auto-resolution, privileged model action, code execution, live HTTP executor, write GitHub permission or paid service. All26 earlier risks stay open pending actual mitigation evidence; TH4-01..20 scenarios reference them rather than resetting IDs/status.

## External verification and unresolved blockers

Official documentation sources/dates/limited facts are in provider/GitHub/context documents. No current account/API quota/model/key validity, provider availability/latency, GitHub app settings/installations/permissions, hosting/TLS/cookie/proxy callback, transaction target/indexes or competition runtime eligibility verified. Provider terms reviewed are current documentation, not legal advice/account eligibility or consent substitute. Approved restricted data mode is not blanket public release approval; age/region/audience and actual free service constraints require operator review before live service.

Before affected Build: review P4-API01/P4-DB01/P3-SC01/P4-CFG01, numeric/resource/retry policies and P3-VC01 check interpretation; approve auth hash/lifetimes/session replay broad policy; verify single-instance runtime/test primitives, transaction-capable target, purge/retention/backup/operator practices. Before live/private/public release: actual mock/security/transaction/deployment tests, model/data/terms/eligibility/rate evidence; private confidential AI remains blocked even if mock flow works. No billing or provider replacement without explicit new authorization.

No need for agents, vector DB, embeddings, graph DB, distributed queues, Redis or new dependencies for planning. If bounded JSON/diff parsing cannot be implemented safely with approved tools, request narrow dependency approval with evidence; do not overengineer or silently lower validation.

## Readiness and stop

**READY FOR PLAN-005 WITH CONDITIONS**, subject to separate human approval. Planning architecture is coherent under explicit amendments/restrictions; backend implementation/live integration are not ready/claimed complete. Ten deliverables and evidence logs record actual local documentation checks only. No app source/config/env/previous schemas/OpenAPI modified, no live provider/DB, no actual demo repo/fixture built, no runtime evaluation, commit/push or PLAN-005.
