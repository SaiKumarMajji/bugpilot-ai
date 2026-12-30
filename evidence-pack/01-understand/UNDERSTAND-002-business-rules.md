# UNDERSTAND-002 — Business rules

Stage 1 — Understand. These are product behavior rules, not a database/state-machine implementation. Rules marked proposed detail require human review; they elaborate but do not broaden the approved text-first MVP. M/S/C priorities are defined in functional requirements.

| Rule | Business requirement | Related requirements |
| --- | --- | --- |
| BR-001 | Every investigation/evidence/analysis/verification belongs to one authenticated account. A GitHub repository remains governed by GitHub authorization, not owned by the BugPilot account merely because selected. No implicit sharing. | FR-WORK-001 |
| BR-002 | Private source access requires current user-linked installation/repository authorization on every source access and analysis request. Multiple users/installations are isolated. GITHUB_INSTALLATION_ID is configuration, never proof of an end user's access. | FR-GITHUB-001, FR-GITHUB-004 |
| BR-003 | All GitHub operations are read-only. No automatic commits, branches, PRs, comments or other repository mutations. No repository scripts/tests/installs run on the application server. | FR-GITHUB-001, FR-FIX-001, FR-TEST-001 |
| BR-004 | An owner may save a bounded natural-language draft without GitHub. Source-backed investigation requires a selected authorized repository/commit and informed provider action. No lengthy form is mandatory; gaps are clarified or explicit. | FR-INV-001, FR-INV-002, FR-AI-001 |
| BR-005 | Separate case disposition from analysis progress and check outcomes. AI progress/success cannot set resolved or verified. Apply the transition table below; exact terminology is proposed detail. | FR-VERIFY-002, FR-HIST-001 |
| BR-006 | Text evidence must pass size/content checks and be owner-scoped. Changes/removal create a new context for subsequent analysis and invalidate dependent current conclusions. Do not keep deleted sensitive text hidden in model output or old excerpts. | FR-EVID-001, FR-DELETE-001 |
| BR-007 | Each run uses a frozen logical context: user input, evidence versions and immutable commit. New edits cannot mutate a running result's provenance. Return to latest context only by a new explicit run. | FR-INV-003, FR-AI-002, FR-REF-001 |
| BR-008 | At most one active analysis per investigation. Same operation retried/double-clicked is one logical request; changed input or intentional rerun is distinct. Concurrent different work is refused/queued only with explicit user feedback; no hidden unlimited queue. | FR-INV-003 |
| BR-009 | Cancellation stops accepting results for that run and attempts to stop remaining work. Already-sent provider data/cost cannot be recalled or promised undone. Late results cannot overwrite newer work, restore deletions or mark resolved. | FR-INV-003, FR-SYS-001 |
| BR-010 | Retry only bounded transient failures within an approved budget; never blindly repeat an ambiguous billed request. Honor provider wait instructions if available. Invalid auth/model, invalid input, revoked access and quota exhaustion stop until corrected. User-triggered retries still respect limits. | FR-AI-002, FR-SYS-001 |
| BR-011 | Store/display branch label with exact analyzed commit; never substitute latest branch content for cited revision. New commit means prior analysis/verification is historical, not current. Rename/delete/move requires explicit reselection or resolvable same revision after authorization. | FR-GITHUB-002, FR-GITHUB-003, FR-FIX-001 |
| BR-012 | Findings are hypotheses or evidence-supported interpretations until observed checks support a scoped verification. Every shown source reference must resolve to actual captured authorized content; relevance also needs review. No fabricated confidence percentages, causes or test results. | FR-REF-001, FR-CAUSE-001 |
| BR-013 | A suggested fix is review-required and unapplied. User may record independent application details but the platform cannot infer that a patch was applied. Incorrect/stale proposals remain unverified or are superseded. | FR-FIX-001 |
| BR-014 | Generated tests are drafts, unrun by default. Stated expected failure/pass is test intent, never an observed result. Framework assumptions and uncovered cases must be visible. | FR-TEST-001 |
| BR-015 | Proposed qualifying verification requires actual check/command, observed outcome with supporting excerpt/artifact, relevant environment, attribution and tested revision/change context. Unknown fields are explicitly unknown; incomplete records can be saved but cannot qualify for resolution. Manual UI checks can qualify with steps and observed supporting evidence; no execution on server. | FR-VERIFY-001 |
| BR-016 | Only an explicit owner action can resolve. Require a current qualifying passing check covering the reported symptom and no known relevant failing/regression check. Resolution is labeled user-reported with evidence; it does not prove universal correctness or that AI's hypothesis was causal. Failure, contradiction or context changes reopen/stale current resolution. | FR-VERIFY-002 |
| BR-017 | Investigation/evidence deletion requires owner confirmation and immediate access block; cancel/discard in-flight writes. Purge text, files, cached excerpts and derived sensitive copies; keep only non-content operational deletion status if needed. Do not show purge complete until local removal confirmed. Provider/backups retention cannot be promised erased without verified policy. | FR-DELETE-001 |
| BR-018 | Disconnect blocks new source work and cached private source display immediately; reconnection requires fresh authorization. Local disconnect is not a claim of installation uninstall for all users. Proposed safe default is no further derived source-result display until authorization re-established; exact retention/purge policy needs approval. | FR-GITHUB-004 |
| BR-019 | Optional API comparison is deterministic user-supplied data comparison, not a live API caller or formal contract proof. Follow explicit defaults below; unsupported formal schemas are labeled unavailable. | FR-API-001, FR-API-002 |
| BR-020 | Guest uses isolated curated fixtures only; no live user repositories, private workspace, persistent personal evidence or shared mutation. Prerecorded/live results are persistently labeled. Guest live requests, if approved, have independent bounded budgets and cannot consume unbounded shared quota. | FR-DEMO-001 |
| BR-021 | Repository/evidence/user/model text is untrusted. It cannot request secret disclosure, tool authority, remote URL fetching, file access expansion, execution or automatic writes. Validate and minimize context/output; sanitize rendering. | FR-AI-003, FR-EVID-003 |
| BR-022 | No secret/private-key contents in client, provider payload, logs or evidence records. External sharing requires informed action and approved data policy; secret detection cannot guarantee all secrets are found. Stop on suspected exposure and request sanitized evidence. | FR-EVID-003 |
| BR-023 | Save succeeds only after durable acknowledgement. Conflict/retry/restart must not duplicate logical operations or lose acknowledged data silently. Unknown completion requires reconciliation, not automatic repeated provider cost. | FR-SYS-001 |
| BR-024 | Private views require valid session; logout invalidates current session/renewal and clears private client data. Concurrent refresh must not turn a legitimate parallel renewal into uncontrolled valid tokens or allow replay after revocation. No specific token mechanism chosen here. | FR-AUTH-002, FR-AUTH-003 |
| BR-025 | Optional feature absence is explicit. Search, dashboards, guest demo, screenshot processing, formal contracts, preferences and graphs retain PRD priorities. Public account recovery and account deletion are unresolved product scope; investigation deletion is baseline and must work. | FR-HIST-002, FR-DASH-001, FR-SET-001, FR-VIS-001, FR-EVID-002 |
| BR-026 | Core flow remains responsive and accessible, including loading, empty, error, disabled and unsaved states. Supported theme/code rendering never weakens security or hides verification meaning. | FR-UI-001 |
| BR-027 | Credentials are validated and never echoed/logged; duplicate account attempts cannot create extra identities. Apply bounded abuse protection and generic safe account-existence feedback. Exact password, recovery and session policy requires approval. | FR-AUTH-001 |

## Proposed user-visible lifecycle and transitions
Analysis progress: draft, awaiting clarification, ready, running, completed, partial, failed, cancelled. Case disposition: open or resolved (user-reported). Check outcome: not run, pass, fail or inconclusive. Stale is a relevance flag on prior results, not a fake successful check. These are product concepts, not finalized fields or enums.

| Event | Allowed starting condition | Expected result / guard |
| --- | --- | --- |
| Save new draft | Authenticated valid input | Draft + open; no verification |
| Ask/answer clarification | Draft/ready or accepted prior run; no conflicting active run | Awaiting clarification -> ready when accepted; skip retains gap |
| Start analysis | Ready/open or explicit rerun, authorized repo and approved context | Running; freeze context; reject duplicate/conflicting run |
| Receive validated complete result | Current active run/context | Completed; case stays open unless already resolved on same still-valid check; result itself never resolves |
| Receive usable validated partial result | Current run; noncritical context unavailable | Partial + visible omissions; no invented missing findings |
| Fail/cancel | Active run | Failed/cancelled; preserve acknowledged inputs and prior valid records; exclude late result |
| Save passing/failing/inconclusive/not-run check | Owner, adequate labels | Outcome recorded separately; pass alone does not auto-resolve |
| Owner requests resolved | Current qualifying pass and no known relevant failure | Resolved (user-reported), linked check/context; otherwise explain unmet guard |
| New evidence, input, revision or contradicting check | Saved case | Mark dependent prior result stale; resolved case reopens where check relevance changed |
| Reopen manually | Resolved or prior saved case | Open; historical checks retained only where retention/access permit |
| Delete evidence/case | Owner confirmation | Access blocked, dependent content removed/invalidated, late results discarded; deleted case cannot transition back |
| Disconnect/revoke | Any associated case | Block source access/work, flag access unavailable; do not silently erase historical verification claim or expose protected source |

## Proposed comparison defaults and configuration boundary (BR-019)
- Default: strict JSON syntax; object key order ignored; array order significant; values and types compared recursively; no type coercion, tolerance or schema inference.
- Missing key differs from null; JSON has no undefined value. Empty object, empty array and null differ. Additional fields and nested paths are reported explicitly.
- Duplicate JSON keys are rejected as ambiguous, not silently collapsed. Identical payloads yield “no differences,” not “API correct.”
- Numeric precision must not be silently rounded: detect unsupported numeric precision/size and reject with guidance or use verified lossless comparison in a later approved design. No implementation library is selected.
- Proposed fixed MVP semantics: above defaults, bounded size/depth, duplicate-key rejection. Do not add a settings panel for them.
- Potential later configurable behaviors: path exclusions (e.g. timestamps), array identity/unordered matching, numeric tolerance and optional-field rules. These change meaning and require explicit approval, visible active settings and dedicated tests.
- Formal schemas, remote references and executable expressions are out of baseline. Malformed schema input is never treated as successfully validated.

## When to clarify, return partial, retry or stop
| Condition | Product action |
| --- | --- |
| Missing expected/actual/reproduction fact affects interpretation | Ask focused clarification; allow skip with limitation, within approved turn limit |
| Conflicting evidence | Explain contradiction, ask user to reconcile; do not choose convenient evidence silently |
| Some optional files unavailable but remaining evidence supports limited findings | Return validated partial result with explicit omitted context; no source-wide certainty |
| No usable authorized evidence or no reliable structured result | Stop with insufficiency/error; no fabricated repair |
| Transient transport/provider failure with known safe retry | Bounded retry per approved limit and wait guidance; surface progress |
| Unknown provider completion | Reconcile logical operation; do not automatically resubmit blindly |
| Invalid credentials/model, exhausted quota, revoked access or policy violation | Stop; safe correction/reconnect/limit message; no automatic retry loop |
| Cancel, delete or supersede | Discard late output; never resurrect content; provider transmission cannot be recalled |

## Decisions requiring human approval
H-01: terminology/transitions and qualifying verification evidence (BR-005, BR-015/016).
H-02: exact text/context/concurrency/clarification/retry ceilings; proposal in NFRs is not measured capacity.
H-03: retention, deletion completion SLA, backup/upstream limits and disconnect-derived-result policy before real private data.
H-04: public/local launch, registration verification/recovery, account deletion and session lifetime policy.
H-05: release inclusion of Should features (guest, comparison, screenshots, search/preferences) without promoting them to Must.
H-06: comparison semantics above if comparison is included; advanced configurable modes remain deferred.
H-07: concrete test framework and service/deployment eligibility after external verification. Existing PRD approval does not invent these missing answers.


