# PLAN-003 — Validation and error strategy

Stage 2 — Plan. Existing Zod is the runtime boundary validator; OpenAPI describes wire schemas, not all semantic/refinement checks. No source/validation middleware implemented. Endpoint group references H/A/G/I/E/R/V/C/D are expanded in inventory; every operation inherits its common validation/error/security rules.

## Validation rule catalog
| Rule | Normative behavior | Failure |
| --- | --- | --- |
| VR-JSON | Accept application/json objects only for documented bodies; malformed/duplicate JSON keys rejected before business processing, finite parser byte/depth limits | 400 VALIDATION_ERROR; 413 INPUT_TOO_LARGE;415 UNSUPPORTED_CONTENT |
| VR-FIELDS | Reject unknown keys at every level, duplicate query names, arrays where scalar expected, unsafe property names (__proto__, prototype, constructor), client operators or arbitrary nested metadata | 400 VALIDATION_ERROR, safe field path only |
| VR-ID | Internal IDs canonical lowercase 24 hex; external IDs positive decimal strings <=32 digits, no leading zeros/coercion; no unsafe rounded number accepted | 400 VALIDATION_ERROR |
| VR-DATE | ISO UTC milliseconds/Z, real calendar date, finite approved range; observedAt nullable if unknown; record time not fabricated check time | 400 VALIDATION_ERROR |
| VR-REV | Required X-Expected-Revision is opaque <=128 chars and scoped as documented; check actor/resource before comparing. Missing ->428, stale ->412 | PRECONDITION_REQUIRED/PRECONDITION_FAILED |
| VR-KEY | For create/run/check only: key16..128 allowlisted chars and X-Operation-Created-At; proposed <=24h old and <=60s future. Existing-key lookup before stale precondition/transient consumption; payload conflict denied | 400 for malformed,409 IDEMPOTENCY_EXPIRED/IDEMPOTENCY_CONFLICT |
| VR-TEXT | Trim/validate human text as documented; no whitespace-only symptom/title/answer. Do not silently normalize password/source/evidence content. UTF-8 byte caps enforced separately from codepoint lengths | 400/413, no rejected content echo |
| VR-EMAIL | Trim/lowercase canonical identity <=254 chars; format check, no provider-specific plus/dot rewriting. Uniform account-existence handling | 400 format, otherwise non-enumerating auth behavior |
| VR-PASSWORD | Proposed registration minimum12 codepoints, maximum72 UTF-8 bytes; login minimum1 and same byte cap, no silent truncation/trim. Password hashing policy remains approved Build configuration | 400 generic field guidance, never log value |
| VR-PAGE | Only declared scalar query names; limit default20/max50 (or lower resource cap), validated opaque <=512 cursor bound to filter/scope. No Mongo sort/filter/regex/offset/expand inputs | 400 INVALID_CURSOR or VALIDATION_ERROR |
| VR-PATH | Source/file hint repo-relative <=1024 chars; no absolute, backslash, NUL/control or dot/dot-dot segments; only selected authorized repo. Branch name verified by provider, never executed as shell input | 400/404 safe unavailable, no arbitrary URL fetch |
| VR-OWNER | Server actor and live parent scope on every private read/write/nested ID; referenced resources same owner/case/run; inaccessible/missing uniform404 | RESOURCE_UNAVAILABLE |
| VR-GITHUB | Session-bound one-time authorization state/cookie, exact redirect allowlist, current user/app/repo intersection; local installation cache/config ID not authority | Safe redirect failure or REPOSITORY_UNAVAILABLE/CAPABILITY_UNAVAILABLE |
| VR-CONTEXT | Preview/consent flow must bind exact owner/case/input version/repo commit/access epochs and approved policy; no unseen replacement context or consent override of blocked data | 409 preview/state or503 policy unavailable |
| VR-RUN | Active slot, one logical submission, bounded context/output/turns/retries; verify state before cancel/retry/publish; unknown completion not blindly resent | 409 STATE_CONFLICT/RETRY_NOT_ALLOWED,429 budget |
| VR-REF | Result schema/size plus captured evidence/source IDs, full commit/path/line bounds and relevance; model claims cannot set verified status | Async ANALYSIS_INVALID or safe partial; no raw response |
| VR-VERIFY | User attribution only; same-case references, actual observed/support/environment/change context, current base context and no relevant known failure for explicit resolution. Not-run cannot carry a claimed pass | 422 VERIFICATION_INCOMPLETE,409 state conflict |
| VR-TRANSACTION | Required cross-document operations use transaction-capable MongoDB; no standalone fallback or external side effect in retried callback |503 TRANSACTIONS_REQUIRED/SERVICE_UNAVAILABLE |

The installed bcryptjs README was inspected: it documents a72-byte input limit; length is not the same as UTF-8 bytes. No password/hash/token was read/generated to perform this check. Date/query/header/schema refinements are deterministic and need no AI. Duplicate-key detection must occur before a lossy JSON parser collapses keys; this remains an explicit implementation/testing requirement, not an assumption about Express defaults.

## Body and response bounds (proposed application settings)
General JSON request ceiling64 KiB, JSON depth<=10; evidence text<=32 KiB and case total<=128 KiB/count10. Case description<=8000 chars, title<=120, expected/actual<=4000, environment<=2000. IDs/arrays bounded in OpenAPI and PLAN-002. Verification record body<=32 KiB; patch/test content never accepted as executable commands. Query/header total bounds enforced before parsing; overly large headers may be431 with a safe generic response.

Selected context and result responses have explicit larger aggregate bounds in contracts (context<=384 KiB and actual model budget; result<=256 KiB including <=32 KiB excerpt budget). These are proposed application limits, not provider capabilities or performance measurements. Server refuses/returns clearly limited content instead of silently truncating evidence or inventing omissions. Files/multipart/remote URL ingestion remain scope-gated; there is no baseline upload parser or accepted upload schema.

## Error envelope
success=false; error contains stable code, safe message, retryable and optional safe fields/retryAfterSeconds/details; meta.requestId. Field issue shape {path,code,message}; at most20 entries and no submitted value. Safe duplicate details may include an already authorized existingResourceId only. No stack/path/driver key value/token/raw provider text.

## Error catalog
Endpoint groups refer to their registered operation IDs; all private operations also inherit auth/ownership/common failures. Logging column L means request ID/route label/status/code/timing only, no original URL/query/body/credential. W means same safe operational worker stage/run ID. No raw library errors in either.

| Code | HTTP / location | Safe default message | Retry eligibility / client action | Endpoints | Log |
| --- | --- | --- | --- | --- | --- |
| VALIDATION_ERROR |400 | Check the highlighted fields. | Correct input; no blind retry | All JSON/query/path operations | L |
| INVALID_CURSOR |400 | This page cursor is invalid for the request. | Clear cursor/restart list | G/I/E/R/V lists | L |
| AUTH_REQUIRED |401 | Sign in to continue. | One coordinated eligible refresh; no recursion on auth paths | All private; login/refresh | L |
| REFRESH_CONFLICT |409 | Another refresh changed this session. | No cookie clearing; coordinate winner then at most one safe refresh retry | A refresh | L |
| CSRF_INVALID |403 | Refresh the security token and try again. | Bootstrap once; never replay non-idempotent work blindly | Cookie/auth mutations and any CSRF-required operation | L |
| ORIGIN_FORBIDDEN |403 | This request origin is not allowed. | Correct deployment/client; no retry loop | Auth/cookie/private writes | L |
| RESOURCE_UNAVAILABLE |404 | This resource is unavailable. | Return to own history; no foreign existence clue | All private resource paths | L |
| REPOSITORY_UNAVAILABLE |404 | Repository access is unavailable. | Reconnect/reselect authorized repository | G and source-dependent I/R/V | L |
| RESOURCE_CONFLICT |409 | This resource conflicts with the current request. | Reconcile owned current state | Repo connect, resource writes | L |
| STATE_CONFLICT |409 | This action is unavailable in the current state. | Fetch current state; deliberate next action | I/E/R/V mutations | L |
| PRECONDITION_FAILED |412 | The resource changed. Refresh it before saving. | Fetch/reconcile, new deliberate request if needed | Revision-guarded writes | L |
| PRECONDITION_REQUIRED |428 | A current resource revision is required. | Read representation then submit | Revision-guarded writes | L |
| IDEMPOTENCY_CONFLICT |409 | This operation key was used for different input. | Do not overwrite/reuse key | Case/run/check creation | L |
| IDEMPOTENCY_EXPIRED |409 | This request is outside the retry window. | Reconcile state, then new explicit intent only | Case/run/check creation | L |
| EVIDENCE_DUPLICATE |409 | Matching evidence already exists in this investigation. | Inspect authorized existing item; no second insert | E add | L |
| INPUT_TOO_LARGE |413 | Reduce the supplied content. | Correct input | JSON/text operations | L |
| UNSUPPORTED_CONTENT |415 | This content type is not supported. | Use supported JSON/text; no file retry | All body operations, unsupported multipart | L |
| VERIFICATION_INCOMPLETE |422 | This check does not yet support resolution. | Add actual support/context; preserve incomplete record | V resolution/semantic verification | L |
| COMPARISON_INVALID |422 | These responses cannot be compared under the supported JSON policy. | Correct malformed/duplicate-key/unsafe-precision/deep JSON; no AI fallback | C01 | L |
| RATE_LIMITED |429 | Too many requests. Try again later. | Honor safe Retry-After, no immediate loop | All categories, especially auth/source/run | L |
| CAPABILITY_UNAVAILABLE |503 | This capability is currently unavailable. | Keep safe draft/history; explicit retry later | G and AI-dependent I/R | L |
| DATA_POLICY_UNAVAILABLE |503 | External analysis is blocked until its data policy is available. | No consent bypass/provider send | Context/run admission | L |
| SERVICE_UNAVAILABLE |503 | The service cannot complete this action right now. | Safe bounded retry/read reconciliation; no false save | All DB-dependent | L |
| TRANSACTIONS_REQUIRED |503 | This operation is unavailable on the current database configuration. | Operator correction; no weaker fallback | Transactional mutations | L |
| UPSTREAM_INVALID |502 | An external service returned an unusable response. | Bounded policy retry, no raw detail | G/context synchronous reads | L |
| UPSTREAM_TIMEOUT |504 | An external service did not respond in time. | Safe read retry; unknown action state reconciled | G/context synchronous work | L |
| INTERNAL_ERROR |500 | The action could not be completed. | Use request reference; no uncontrolled retry | All | L |
| REPOSITORY_REQUIRED |409 | Select an accessible repository and branch first. | Keep draft, connect/select | Context/run start | L |
| CONTEXT_PREVIEW_EXPIRED |409 | Prepare and review the current context again. | New preview, no model call | R start | L |
| CONTEXT_PREVIEW_CONSUMED |409 | This context was already used by another request. | Reconcile run/new explicit preview | R start | L |
| RESULT_NOT_READY |409 | Analysis results are not available yet. | Poll status within policy | R result | L |
| RESULT_UNAVAILABLE |404 | This result is no longer available. | No hidden rerun; respect deletion/access | R result/fix metadata | L |
| RETRY_NOT_ALLOWED |409 | This execution cannot be retried automatically. | Inspect state/uncertainty and choose explicit next action | R start with retry reference | L |
| ANALYSIS_INVALID | Run failure, status GET200 | Analysis returned unsupported findings. | Explicit bounded retry if eligible, never show invalid output | R status | W |
| ANALYSIS_TIMEOUT | Run failure, status GET200 | Analysis did not complete within its limit. | Unknown completion disclosed; no automatic resubmit | R status | W |
| ANALYSIS_INTERRUPTED | Run failure, status GET200 | Analysis was interrupted. | Reconcile after restart; deliberate retry only | R status | W |
| EVIDENCE_REMOVED | Run failure, status GET200 | Investigation context changed or evidence was removed. | Prepare current context; no late publication | R status | W |

Async failures after durable202 are reported through Run.failure and terminal status, not a retroactive HTTP502. Every error may be correlated without revealing resource ownership/private existence. 401 uses WWW-Authenticate:Bearer on protected paths; 429 and known safe503 wait conditions may include Retry-After integer seconds consistent with error.retryAfterSeconds. No invented account/provider remaining quota in headers.

## TypeScript/OpenAPI integration
Use existing Zod strict object schemas, explicit parsing/refinements and inferred TypeScript DTO types in future Build work. [Zod's JSON Schema documentation](https://zod.dev/json-schema) was checked 2026-12-29; conversion supports an OpenAPI3.0 target but custom byte/ownership/state checks still require manual parity tests. No generator/package is installed and this task does not produce runtime validators. OpenAPI3.0 nullable semantics, closed objects and examples are checked independently; raw DB types never become public schemas automatically.

Full endpoint security, exact headers/bodies and future contract tests are in sibling artifacts; all execution/performance/integration results remain not run.
