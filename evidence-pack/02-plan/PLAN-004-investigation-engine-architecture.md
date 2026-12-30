# PLAN-004 — Investigation engine architecture

Stage 2 — Plan; design only. Read with [integration review](PLAN-004-integration-review.md) for approvals/amendments and [context rules](PLAN-004-context-retrieval-consent.md) for authoritative budgets. Existing ADR-001/002/005/006/008, PLAN-002 nine-collection model and PLAN-00342-operation API remain unchanged. Transaction-capable MongoDB/no silent fallback, memory bearer/refresh-cookie auth, owner-bound preview+consent, read-only GitHub, text evidence, comparison and isolated static demo are recorded approvals. Formal schema validation and binary/screenshots remain deferred; user reaffirmed formal deferral and approved preview expiry five minutes in this session.

## Components and responsibilities

One Express process: auth/users determine actor/session; github authorizes and retrieves typed bounded data; investigation coordinates pure intake/context/output/reference rules plus persistent lifecycle; Gemini adapter performs fixed-origin text generation; api-analyzer compares locally; demo reads immutable synthetic fixtures. No AI agents, embeddings, vector search, job service, Redis, autonomous retrieval/tools or repository execution. Inject a clock and small network/persistence seams for deterministic tests, not a general orchestration framework. Backend and automated tests precede frontend features.

Every stage below inherits VR-OWNER/JSON/FIELDS/TRANSACTION as applicable, live-parent checks, safe errors and no raw evidence logs. Limits are application proposals except approved five-minute preview expiry. D=deterministic application work; M=one approved model candidate. State in parentheses is run state; draft/ready guidance before admission is derived, not new stored run enums. Context/consent states are temporary, not new DB collections. T4-* tests are planned, not run.

| Stage / responsibility | Input -> output | Dependencies and validation | Failure / retry | State / security / cap | FR / test |
| --- | --- | --- | --- | --- | --- |
| S01 D validate intake | Actor + I01/I04 DTO -> saved draft | Zod strict input, own case/repo; durable key/revision guards |400/412/503, same-key reconcile | Open case; description8000 chars, no-repo allowed | FR-INV-001/002; T4-01 |
| S02 D normalize | Exact human text -> local observations | Trim presentation symptom only; preserve raw evidence and user facts; no invented values | Invalid/empty -> guidance, no model | No outbound; <=64KiB ingress | FR-INV-001; T4-01 |
| S03 D process evidence | Owned live text/comparison -> typed selected items | E01..04/C01 checksums/versions/32KiB/count10/128KiB total | Block unsafe/notready; no ingestion URL | Edits invalidate context; never execute | FR-EVID-001/API-001; T4-02 |
| S04 D detect gaps | Supplied fields + bounded observations -> unknown/conflict flags | Exact field/stack/path rules, provenance, no causal assertion | Missing optional fact retained unknown | No premature AI understanding call | FR-AI-001; T4-03 |
| S05 D prioritize guidance | Gaps -> local guided intake hints | Expected/actual/repro/conflict priority, <=3 hints, dedupe | User may edit/skip; repo is analysis prerequisite | Pre-run hints not persisted R06 questions | FR-AI-001; T4-03 |
| S06 D rank source | Safe file hints/trace + SHA tree -> ranked paths | Ranking-v1/exclusion, no arbitrary link | No match -> ask hint/limited context, not guessed file | Tree<=5000entries; no embeddings | FR-GITHUB-003; T4-04 |
| S07 D authorized fetch | Selected paths -> bounded blobs/windows | User/app/repo intersection, immutable SHA, UTF8/type checks | Revocation stop; safe GET retry bounded | <=8files/512KiB decoded fetched, no clone | FR-GITHUB-002/003/004; T4-05/06 |
| S08 D redact | Text/windows -> sanitized context+omissions | Secret denylist/patterns + human review; original line mapping | High risk block/remove; never echo value | No scanner safety guarantee | FR-EVID-003; T4-07 |
| S09 D preview | Selected sanitized context -> exact payload+fingerprint | I07, revision/epoch/config/policy binding; P4-API01 amendment needed | Expiry/restart/selection -> new preview | Five minutes, owner/case single slot | FR-EVID-003; T4-08 |
| S10 D explicit consent | User review + R01 body -> admitted intent | Explicit provider/policy/fingerprint; approval receipt P3-SC01/P4-DB01 | No approved policy -> blocked; no provider send | No automatic checkbox/consent on edit | FR-EVID-003; T4-09 |
| S11 D authorize/admit | Intent+versions -> frozen durable run | Persistent key lookup first, fresh source access outside TX; local guards in TX | Atomic rollback/conflict, bounded key replay | accepted; one active/account/case/global proposed1 | FR-INV-003/SYS-001; T4-10 |
| S12 M generate | Exact approved user bytes + fixed trusted template -> untrusted candidate | Pre-dispatch access/session/live/epoch/config/policy/budget; adapter one dispatch | Deadline/unknown -> no auto resend | running; no tools/filesystem,120s run deadline | FR-AI-002/003; T4-11 |
| S13 D parse output | Bounded candidate -> strict candidate DTO | Independent Zod, duplicate keys/depth/bytes/enums; no trusted raw fallback | Malformed -> failed, no repair call | No hidden reasoning, output<=256KiB | FR-AI-003; T4-12 |
| S14 D verify refs | Candidate + approved manifest -> supported components | Exact captured IDs/SHA/path/range/quotation/crossrefs | Drop dependent invalid component; partial only if useful | No arbitrary post-generation retrieval | FR-REF-001; T4-13 |
| S15 D map hypotheses | Supported candidate -> findings or insufficiency | Server IDs, qualitative uncertainty/alternatives, relevance review | No source support -> no file-specific causal claim | Never AI verified flag; <=5findings | FR-CAUSE-001; T4-14 |
| S16 D validate fix draft | Hypothesis + captured text -> reviewable suggestion | Target/range/diff context/size; no material outside approved window | Withhold unsupported patch, retain safe limitation | <=5fixes/16KiB each, unapplied | FR-FIX-001; T4-15 |
| S17 D validate test draft | Supported refs + conventions -> intent/code | Framework evidence or unknown, assertions relate to symptom | Test intent with code=null if unsupported | <=10drafts/16KiB code each,not_executed | FR-TEST-001; T4-16 |
| S18 D publish | Valid components+terminal fence -> persisted result | Current run/input/evidence/epochs/live parent, cancellation and process generation; necessary TX | Storage fail preserves uncertainty, no false completion | completed/partial/awaiting_clarification/failed; release once | FR-SYS-001; T4-17 |
| S19 D present | R03/R04 authorized DTO -> honest output | Current authorization, no-store, inert text/excerpt budget | Purged/unavailable404, pending409, visible partial/stale | No raw provider payload; UI later | FR-CAUSE-001/HIST-001/UI-001; T4-18 |
| S20 D human check | V01 actual report -> append; V04 explicit resolution | Current qualifying support/environment/time/change; owner TX | Incomplete saved, cannot resolve; fail reopens | User-reported, never auto-execute/apply | FR-VERIFY-001/002; T4-19 |

S12 is the only model call in a logical run: a single versioned structured response proposes summary, optional questions, hypotheses, fixes and tests. S15..17 validate/map those candidates, not extra generation calls. A run that needs more context returns bounded questions rather than fabricated repair. New answers/source/data require fresh preview/consent and a distinct logical run within persistent attempt budget.

## Natural-language understanding and clarification

User-provided fields are authoritative only as reported facts, not proof of reality. Deterministic observations include exact error string spans, stack-frame file/line patterns, route-like strings and explicitly named functions; retain original evidence ID and span internally during preview preparation. Inferences such as affected module or likely cause are labeled candidate/hypothesis, never populate expected behavior/environment without user confirmation. Missing fields remain null/unknown.

Avoid broad regex heuristics over arbitrary input: bounded scans, fixed path/name grammar, no arbitrary user regex. User-entered expected/actual takes priority as supplied assertion, conflicting logs remain separate observations. Intake may show local static guidance “What should happen?”; this is UI validation/help, not a new pre-run question endpoint. Current R06 can answer only run-owned persisted questions; this distinction avoids adding unapproved schemas.

Necessary selection/policy/secret problems block dispatch deterministically; missing reproducibility/expected detail can proceed if user explicitly accepts visible limitations and some authorized source is available. After consent, model may return <=3 focused questions ranked by causal discrimination, expected/actual, reproduction, contradiction, source gaps. All questions optional to answer (skip explicit); hard prerequisites cannot be waived. Deduplicate by bounded normalized question/target field and prior answered/skipped question history. Proposed2 clarification rounds per case using existing investigations.clarificationRounds under transaction, no third round loophole via new run ID. Partial UI answers kept unsaved locally until complete answers-or-skips batch R06; server atomic batch, identical replay safe and changed/stale409. Answering never sends to provider; P4-API01 makes exact answers visible in next preview. No repeated question already supplied; residual unknowns displayed.

## Workflow

```mermaid
flowchart TD
  A[Owned saved description and evidence] --> B[Deterministic gaps and safe source ranking]
  B --> C{Repository access and data policy valid}
  C -->|No| X[Keep draft and explain correction]
  C -->|Yes| D[Bounded retrieval and redaction]
  D --> E[Exact five minute context preview]
  E --> F{Explicit consent and unchanged context}
  F -->|No| E
  F -->|Yes| G[Transactional durable admission]
  G --> H[Revalidate and one model dispatch]
  H --> I[Strict shape and captured reference checks]
  I -->|Useful validated subset| J[Partial or completed result]
  I -->|Questions needed| K[Awaiting clarification]
  I -->|Unusable or unsafe| L[Failed with safe reason]
  K --> M[User answers or skips]
  M --> E
  J --> N[Human review and independent check]
  N --> O[Append user reported verification]
  O --> P{Explicit qualified resolution}
  P -->|Pass supported| Q[Resolved user reported]
  P -->|Missing or fail| R[Remain open or reopen]
```

```mermaid
sequenceDiagram
  participant U as Authenticated owner
  participant I as Investigation service
  participant G as Read only GitHub adapter
  participant D as MongoDB
  participant A as Gemini adapter
  U->>I: I07 prepare selected context
  I->>G: Current user access and bounded SHA source
  G-->>I: Typed source or safe unavailable
  I-->>U: Exact sanitized preview and fingerprint
  U->>I: R01 consent plus durable operation key
  I->>D: Find authorized existing key first
  I->>G: Fresh authorization before admission
  I->>D: TX frozen run and controls after local guards
  D-->>I: Commit accepted
  I-->>U: 202 run and status path
  I->>G: Revalidate before external dispatch
  I->>D: Guard and reserve dispatch
  I->>A: Approved immutable bytes only
  A-->>I: Untrusted bounded candidate or normalized failure
  I->>I: Validate shape references and components
  I->>D: Guarded terminal publication and slot release
  U->>I: R03 then R04
  I-->>U: Authorized hypotheses and unrun drafts
  U->>I: V01 actual report then V04 explicit resolution
```

Diagram is proposed, structurally checked only, not rendered or an executed trace. External calls never inside transaction callbacks; no sequence promises atomicity with remote GitHub/Gemini revocation. Fresh validation has a residual time-of-check race; fences and postchecks stop known invalid work/publication, already-transmitted data cannot be recalled.

## Reliability and state reconciliation

Keep existing run enums and case open/resolved distinction. accepted/running are active; awaiting_clarification/completed/partial/failed/cancelled/interrupted terminal for that logical call. State change uses current persisted guards, not client status. Before ready after restart, take exclusive single-instance process ownership, mark unfinished prior-generation runs interrupted, preserve dispatch ambiguity/reservations, reconcile counts from durable active flags then release terminal ownership once. Never upsert a deleted case or automatically resume a request that may have reached provider. P4-DB01 calls out missing concrete worker-generation fields; do not claim existing schema already implements leases.

Durable admission202 precedes worker dispatch; failure after202 remains Run.failure/status200. If terminal save outcome ambiguous, reread with own run/current generation before retrying same DB write; no second provider send. Cancel/delete/disconnect block new stages and future publication immediately, attempt AbortSignal, keep unknown completion honest. No guarantee provider compute ceases. Detailed retry/budget defaults and outage behavior in provider architecture; retention/purge remains PLAN-002 pending policy, not reset by this plan.

Runtime metadata: safe request/case/run IDs, provider/configured and reported model when known, monotonic duration, terminal state, dispatch count, measured context bytes, nullable actual token usage and validation category. Context fingerprints are internal audit fields, not raw log data. Never record full context/source/evidence/provider text/hidden reasoning. Competition evidence logs track Codex task actions separately; neither invents model usage or test outcomes.
