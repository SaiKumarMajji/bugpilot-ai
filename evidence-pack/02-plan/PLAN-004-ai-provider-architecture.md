# PLAN-004 — AI provider architecture and zero-cost controls

Stage 2 — Plan; no SDK installed, credentials read, live Gemini request or real repository/evidence transmission. FR-AI-001..003/EVID-003/SYS-001; ADR-003/005/006; R-001/008/012/015/018..021. [Context budgets](PLAN-004-context-retrieval-consent.md) are the single numerical policy source; defaults proposed except approved preview expiry. No alternate provider or paid fallback.

## Current official verification and limitations

Official public pages accessed2026-12-29 (documentation access, not account/service tests):
- [Gemini structured output](https://aistudio.google.com/docs/structured-output): JSON-schema-constrained generation is documented, with a supported subset; semantic correctness still requires independent validation. Select a tested model/schema pair rather than assuming every keyword/model works. SDK guidance includes Zod, but does not imply an SDK is installed here.
- [GenerateContent REST reference](https://aistudio.google.com/api-reference/generate-content/generate-content): documents model-scoped generateContent, trusted system instruction, content, generation settings and safety/candidate response structures. Its responseJsonSchema description currently contains an internally self-referential wording; exact model/wire compatibility must be verified with non-sensitive contract fixtures before live integration. Do not silently switch to a stateful interactions protocol to hide mismatch.
- [Response/usage reference](https://aistudio.google.com/api-reference/generate-content): usage metadata can report input/candidate/total counts and finish/block categories. Missing metadata stays null; do not infer measured tokens from bytes.
- [Rate limits](https://aistudio.google.com/docs/rate-limits): limits depend on project/model/tier; account active limits need operator verification. No current numerical free quotas/prices/model availability inferred.
- [Additional terms](https://aistudio.google.com/docs/terms), effective23March2026: unpaid input/output may be used for product improvement and human review; sensitive/confidential/personal input is restricted. Audience/region/age restrictions also require checking. The text distinguishes paid-service handling and regional conditions; this zero-budget plan does not assume those conditions remove all restrictions or enable billing.

**P4-POL01 APPROVED by explicit human reply during this session:** initial external analysis limited to authorized public nonconfidential code or synthetic/sanitized nonpersonal fixtures; no private/confidential repository code or sensitive debugging evidence. Public visibility alone is insufficient if secrets/personal material remain. Consent is necessary but cannot override provider terms or organizational duties. Reject disallowed data before dispatch; keep non-AI case/evidence/comparison/check/history functionality. Private-source analysis remains a blocked capability until a compatible approved policy exists, not falsely advertised as supported. Operator eligibility, region/audience, account limits, current selected model and contest permission for runtime Gemini remain NOT VERIFIED (inherited R-001/R-020). No pricing/eligibility guarantee.

## Narrow adapter seam

Proposed typed interface, illustrative contract only:
```typescript
type ProviderRequest = {
  approvedUserJson: Uint8Array; // immutable canonical bytes already reviewed
  trustedTemplateVersion: string;
  outputSchemaVersion: "bugpilot-analysis-v1";
  model: string; // validated config snapshot, never arbitrary user URL
  deadlineAt: number; // monotonic process clock
  signal: AbortSignal;
};
type ProviderOutcome =
  | { kind: "candidate"; candidateJson: string; reportedModel: string | null;
      usage: { inputTokens: number | null; outputTokens: number | null;
        totalTokens: number | null }; finish: "normal" | "length_limited" }
  | { kind: "failure"; category: "credentials" | "model" | "quota" |
      "safety" | "timeout" | "network" | "malformed" | "unavailable";
      completion: "not_sent" | "known_rejected" | "unknown";
      retryAfterSeconds: number | null };
```
Constructor consumes immutable validated capability config (AI_PROVIDER/GEMINI_API_KEY/GEMINI_MODEL); generate accepts no owner/session/credential/tool/URL/SQL/shell capability. Secret held server adapter only, never request metadata/results. Investigation service owns actor/access/consent/budget/snapshot/output semantics; adapter owns fixed-origin transport, deadlines, response bounds and safe normalization. Production factory only gemini or explicitly disabled; deterministic mock injected by tests, never selected automatically as “live success”.

Recommend existing Node native fetch/AbortController (runtime version compatibility gated) and Zod rather than new SDK; backend lacks Gemini SDK/Axios and dependency installation is prohibited. Frontend Axios is not imported into backend. No provider registry/framework needed. AI_PROVIDER=gemini selects capability only after valid key/model and approved policy; missing/invalid group disables AI while core readiness unaffected. GEMINI_MODEL explicit allowlisted resource identifier, not copied actual value or assumed available model. No additional secret env names needed; policy/templates/budgets versioned reviewed constants, no scattered process.env reads.

## Proposed Gemini wire strategy

One nonstreaming fixed-origin HTTPS generateContent POST to generativelanguage.googleapis.com, model path constructed solely from validated GEMINI_MODEL. API credential in documented x-goog-api-key header; never URL/query, logs or frontend. Request uses fixed trusted system template, exactly one user content part carrying approved canonical JSON, output schema projection, application max output and one candidate; omit tools, grounding, browsing, URLs, executable functions and cached provider files/state/history. Do not include hidden-reasoning requests or persist thought text. Reject unexpected function calls/nontext candidate parts rather than run them. Do not request includeThoughts or hidden reasoning; exclude any thought-marked text parts from candidate parsing and never join/store/display them. If no ordinary candidate text remains, fail safely. Default safety behavior retained, no weakening filters to force a result.

Trusted system instructions/output schema are version bound at preview; changing policy/model/template/schema invalidates preview/admission before dispatch. JSON request escaping wraps the already approved user string; test decoded content bytes equal reviewed bytes. Never append unseen previous response, user clarification, logs or files. Capability-specific schema projection may remove unsupported validation annotations, but local strict Zod/semantic checks are never weakened. If provider cannot accept minimal object/array/string/enum schema, disable selected capability; no text-only unstructured fallback accepted as trusted output.

Per-call75s within run120s, bounded stream read384KiB incl safety/envelope metadata; reject Content-Length excess and count actual streamed bytes regardless header. One bounded decoded text candidate <=256KiB before JSON parse; reject duplicate keys/unsafe properties/depth>12/node>5000. No public streaming of unvalidated model text. CandidateCount1; multiple candidates unsolicited -> protocol-invalid. Normal finish proceeds independent validation. Length limit accepts only complete valid useful JSON as partial with limitation; never stitch truncated JSON or do “repair” generation. Safety-block/no-candidate -> safe failure; do not bypass filter. Exact generation-field/model support still an implementation gate, not a verified live request.

## Failure and retry matrix

**Proposed0automatic provider retries**, including SDK retry loops (none selected). One approved preview admits at most one dispatch. Operators may later propose known-rejected retries but must reconcile single-use consent/budgets; not active here. Standard transport/database reads may retry safely without a new model call. Intentional new R01 retry always requires current preview/consent/new operation key and budget; same-key transport replay never invokes provider.

| Category | Run/client behavior | Retry / reservation |
| --- | --- | --- |
| Invalid key/model/config | Safe CAPABILITY_UNAVAILABLE, disable relevant capability | No automatic retry/fallback; operator correction, new consent if config changes |
| Quota/rate429 | Safe RATE_LIMITED/availability with wait when known; history/demo work | Stop outbound attempts; no billing/upgrade; retain consumed reservation conservatively |
| Safety blocked | ANALYSIS_INVALID with generic safe guidance, not raw feedback | No filter bypass/automatic rewording |
| Known local pre-send failure | Safe unavailable/failed, record not_sent | May correct local state; no model dispatch retry within same run; new deliberate preview |
| Network reset/timeout/5xx after send | ANALYSIS_TIMEOUT or safe unavailable; unknown_completion | Never assume no processing/cost; explicit acknowledged retry only |
| Malformed candidate/schema/references | ANALYSIS_INVALID or valid useful partial only | No repair/extra validation AI call; new context only user-authorized |
| Cancel/delete/revoke/config change | Fence result, attempt abort; cancel/interrupted safe status | Data cannot be recalled; never publish late stale result |
| DB save unknown after response | Reconcile same run/DB guarded write | Never regenerate response by resending provider request |

HTTP success202 is durable acceptance, not successful AI. Post-admission failures in Run.failure via GET200 existing API enum, safe retryClass none/transient/unknown_completion and explicit acknowledgement flags, not raw provider errors. Provider-specific internal category mapped to existing ErrorCode without adding unapproved wire enum. RetryEligibility depends state, case/current access/policy and remaining caps, not merely HTTP5xx.

## Quota, concurrency and recovery

Propose one active global/account/case,5logical runs/case lifetime, one dispatch/run,2clarification rounds and UTC-day dispatch reservations10global/3owner; all application ceilings, not current service allowances. Critical counters in existing users.analysisUsage and execution_controls, admission/dispatch in required transactions with run flags. Attempts count monotonic admitted runs including cancelled/interrupted/failed, never reset by evidence edit/reopen/new key. Budget reservations count outbound attempts conservatively; unknown/sent reservations not refunded. UTC application rollover does not assert provider reset timezone; actual lower provider limits win. General RL-AI6admissions/10min and all PLAN-003 actor/IP classes remain additional limits.

Before admission reserve enough capacity to acknowledge; dispatch transaction reserves external-attempt quota and stores pending dispatch before HTTP. Crash after reservation/before send remains conservative unknown unless not-sent proven; never auto resume. No transaction awaits GitHub/Gemini. Single-instance startup fences old generations and reconciles active counts before admitting new work; P4-DB01 identifies concrete missing fencing/snapshot fields. Host sleep/restart may interrupt accepted runs; no exactly-once upstream cost promise.

Availability is based on validated config/policy and normalized recent operational failures, not scheduled paid/provider probes. Proposed in-memory60s quota cooldown (honor longer safe provider wait) cannot replace durable reservation caps; restart still cannot overrun app budget. Active limit unknown/unverified -> no live admission; local mock/static demo remain visibly separate. Non-AI authentication/evidence/comparison/history/verification and available safe historical results remain usable during AI outage; GitHub-specific outage separately blocks current source authorization.

## Deterministic mock and observability

MockProvider takes explicit fixture ID from test harness, not browser; returns fixed candidate/usage-null or scripted errors with injected clock/barriers, supports race/restart/cancellation/late-output cases. No network, no real repository, no hidden runtime live fallback. Mock GitHub supplies fixed owned IDs/SHA/windows and precise permission changes. Later live smoke requires separate authorization, approved synthetic fixture/account/data policy and recorded metadata; not part of default tests.

Runtime safe allowlist: request/case/run IDs, provider, configured model and reported model when actually available, measured duration/state, dispatch count, context byte count, nullable actual token counts, safe validation/provider category. Validate usage nonnegative finite safe integers; absent null, never0 as “unknown”, aggregate only known data and retain missingness. Estimates separately named, not actual usage. No raw prompts/evidence/source/provider content/cookies/secret paths/hidden reasoning logs. Proposed additional runtime fields P4-DB01 explicit, not silently written. Competition model-usage-log concerns this Codex session only, not hypothetical Gemini usage. T4-11/12/17/20/21 test plans remain NOT RUN.

Storage compatibility: final mapped result must fit PLAN-002128KiB result ceiling, stricter than transport/candidate256KiB ceiling; reject oversized mapped output or publish a clearly limited valid dependency-safe subset. Never enlarge stored result schema silently. One source window/path preserves existing sourceFiles uniqueness.
