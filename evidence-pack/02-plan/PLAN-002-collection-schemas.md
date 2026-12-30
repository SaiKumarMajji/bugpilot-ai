# PLAN-002 — Collection schemas

Stage 2 — Plan. **Field-level proposed design, not Mongoose implementation, API contracts or deployed collections.** Nine collections match [architecture](PLAN-002-database-architecture.md). Unknown fields rejected; sensitive fields require explicit internal selection and never raw document serialization. All numerical caps/retention values are recommendations pending DBP-03/04 approval, not measured capacity/provider quotas.

## Shared conventions and validation
R = required; O = optional and omitted unless present; N = nullable only when stated. Defaults are server-controlled, not client input. C = confidential content/PII, S = secret credential material, I = internal operational metadata, P = safe only through an authorized DTO. Even P identifiers are not public authorization grants. Parent ownership/access/deletion checks apply to every child projection.

All collections use these fields unless overridden below:

| Field | BSON type | Required/default | Validation / min-max | Reference / uniqueness | Classification / client selection |
| --- | --- | --- | --- | --- | --- |
| _id | ObjectId | R / server generated | Valid BSON ObjectId; external text must be exactly 24 hex before conversion | Built-in unique primary key | I/P, expose as safe id only |
| schemaVersion | Int32 | R / 1 | Only 1 initially; migration-controlled, unknown newer versions fail closed | Not an API version | I, exclude |
| version | Int32 | R / 0 | Integer 0..2147483647; service CAS increments on every mutable update, reject overflow | Explicit optimistic version, not automatic protection for arbitrary updates | I, may map to opaque edit precondition |
| createdAt | Date | R / server now | UTC valid date; immutable; no client backdating | Stable pagination sort with _id | P after authorization |
| updatedAt | Date | R / server now | UTC >= createdAt; changed with mutation | Not stable history cursor | P after authorization |

ObjectId refs must exist in same owner's accessible graph at transactional write; MongoDB does not enforce foreign keys. Date fields are scalar BSON Dates, not locale strings. Text size means UTF-8 bytes where stated; character limits supplement byte caps. Strict schemas and allowlisted service updates apply even when using find/update APIs. Application computes exact BSON size before persistence, not JSON length as a substitute.

### Proposed safety caps
- Account: 10 active sessions, 20 installation snapshots, 20 connected repositories, 100 nonpurged cases. Caps reject additional work rather than silently erase history.
- Case: description 1..8,000 characters, title 1..120, expected/actual 0..4,000 each, environment 0..2,000; aggregate case document <=64 KiB.
- Evidence: <=10 live items and <=128 KiB text total per case; each text <=32 KiB. Comparison is conditional and counted within the same count/byte budget.
- Run: <=20 source entries, <=32 KiB each and <=256 KiB combined, <=10 evidence refs, <=3 clarification records, <=10 dispatch records. Complete document <=1 MiB; accepted context must also satisfy approved model/token/serialized caps from NFR-LIMIT-001.
- Result: <=5 findings, <=5 fixes, <=10 test drafts; each explanation/summary <=4,000 chars, patch or test code <=16 KiB each and combined generated code <=64 KiB; total result <=128 KiB. If bounds cannot be met, return explicitly bounded partial/limited result, not hidden truncation.
- Histories: proposed <=20 retained runs and <=100 verification records per case; at cap require approved cleanup/scope decision, no silent overwrite. Retention cleanup respects current qualifying verification and disclosure policy.
- Bounded lists of short labels/notes <=10 entries x 500 chars unless a stricter row applies. No arbitrary Mixed/Map/metadata blobs.

### Shared embedded shapes
| Shape / fields | Types/defaults and validation | Sensitivity / linkage |
| --- | --- | --- |
| analysisUsage.windowStartsAt, windowEndsAt, dispatchReservations | Dates / current app UTC daily window; Int32 / 0; end > start, count >=0 bounded by approved policy, window rollover transactional | I; users only, not provider-billed tokens or immutable total |
| permissions.contents, metadata | Enum read / read; missing confirmed permission makes association unavailable, not write access | I; cached read snapshots never grant authority |
| credentialEnvelope.formatVersion, keyId, ciphertext, expiresAt, refreshExpiresAt, rotatedAt | Int32=1; keyId 1..64 chars; opaque authenticated ciphertext 16..8192 bytes; valid UTC expiry/rotation dates, refresh expiry O | S; hidden. May not be populated until approved external-key authenticated encryption/format/rotation design exists |
| repositorySnapshot.connectionId, repositoryId, githubRepoId, installationId, connectionEpoch, repositoryEpoch, branch, commitSha | Internal ObjectId refs; external canonical decimal strings 1..32 digits; epochs nonnegative Int32; branch 1..255 chars; full hex SHA length 40 or 64 matching retrieved commit; all required when snapshot present | C/I; same owner/access, no partial snapshot accepted. Shape reused by case/run |
| safeFailure.code, stage, retryClass, occurredAt | Fixed allowlisted code <=64 chars; stage enum validate/retrieve/clarify/analyze/persist/recover; retryClass none/transient/unknown_completion; Date | I/P through safe message mapping; no raw provider/body/stack/path |
| purgeProgress.stage, afterId, attempts, lastFailureCode | Stage enum evidence/runs/verification/complete; ObjectId cursor O; bounded nonnegative attempts; safe code O | I; no copied content/filenames; parent deletion worker bookkeeping only |

SHA/path policy: full commit identity only, no user-provided prefix treated as exact. File paths are repo-relative 1..1,024 chars, preserve case, reject NUL/control, absolute paths, backslash and dot/dot-dot segments; no path triggers filesystem reads. GitHub IDs parsed losslessly; unsafe upstream Number representations rejected rather than rounded. These are application limits, not claims of GitHub's maximums.

## 1. users
Purpose: identity, account gate and one rolling app-budget bucket. Owner: _id. Related FR-AUTH-001, FR-AUTH-003, FR-WORK-001, FR-SET-001, FR-SYS-001. Indexes IX-01; intrinsic _id.

| Field | Type | Required/default | Validation / limits | Reference / uniqueness | Classification / selection |
| --- | --- | --- | --- | --- | --- |
| emailNormalized | String | R / none | Documented normalization (trim/lowercase), valid format, 3..254 chars; no plus/dot-provider rewriting | Globally unique IX-01; race handled by unique constraint | C, safe own-profile field only |
| passwordHash | String | R / no default | Output of approved existing password hash library, 20..256 chars; never accept from client DTO | Credential lookup internal only | S, default excluded, never returned/logged |
| displayName | String | R / user supplied | Trimmed 1..80 chars, no control chars; inert rendering | No uniqueness | P/C own profile |
| status | Enum | R / active | active, disabled, deleting; only server-approved transitions | Account gate checked with active session | I, mapped safe own state |
| authVersion | Int32 | R / 0 | 0..2147483647; increments on account-wide invalidation; never mass assign | Sessions capture matching version | I hidden |
| analysisUsage | Embedded shared bucket | R / current window + 0 | Single bounded bucket, transaction-updated before provider send; no history array | Coordinates execution_controls budget | I hidden |
| deletionRequestedAt | Date N | R / null | Nonnull iff deleting; approved account purge workflow | No account-deletion API implied | I hidden |

No required theme/timezone/avatar/phone/address/IP or verified-email claims. Optional preference UI and password change/recovery remain outside baseline until approved. Hard account deletion removes credentials only after blocking account access and child cleanup; no soft-deleted PII account retained indefinitely.

## 2. auth_sessions
Purpose: per-device session, refresh hash rotation and revocation. ownerId duplicates account link for scoped list/expiry checks. Related FR-AUTH-002/003; IX-02..04.

| Field | Type | Required/default | Validation / limits | Reference / uniqueness | Classification / selection |
| --- | --- | --- | --- | --- | --- |
| ownerId | ObjectId | R / trusted actor/account | Existing users; immutable, never browser ownership | users._id | I hidden |
| authVersion | Int32 | R / account current version | Must match active users.authVersion on authentication | users account gate | I hidden |
| status | Enum | R / active | active, revoked; expiration computed at request time, not inferred from TTL | Revoked never returns active | I, no raw session doc |
| refreshHash | String | R / server digest | 64 lowercase hex digest of high-entropy refresh credential with established hashing, never raw token | Unique IX-04 | S, default excluded |
| previousRefreshHash | String N | R / null | At most one 64-hex predecessor; detection only, never accepted to mint new access | No growing token history | S hidden |
| rotationVersion | Int32 | R / 0 | Monotonic CAS integer, increments once per winning rotation | Bound to approved token/session purpose | I hidden |
| rotatedAt | Date N | R / null | Last winning rotation, server time | No artificial activity timestamp | I |
| refreshExpiresAt | Date | R / issuance policy | > createdAt, <= expiresAt; checked every renewal | No TTL authority | I hidden |
| expiresAt | Date | R / approved absolute session end | > createdAt; authentication rejects when now >= end, including access token checks | Absolute cap, no infinite renewal | I hidden |
| revokedAt | Date N | R / null | Required when revoked, monotonic terminal | Logout writes before success | I |
| revocationReason | Enum N | R / null | logout, account_disabled, account_deletion, confirmed_reuse, operator; only when revoked | Not arbitrary user notes | I hidden |
| lastReuseDetectedAt | Date N | R / null | Server-observed anomaly only; not automatic proof of attack on concurrent loser | Exact replay/race policy DBP-03 OPEN | I hidden |
| deviceLabel | String O | O / omitted | User-friendly label 1..60 chars, no device fingerprint/IP/UA required | Multiple devices are independent docs | P only through own-session view if later included |
| purgeAt | Date | R / effective end + approved audit grace | >= effective end (earlier expiry/revocation); proposed 7-day audit grace, policy pending | Single-field TTL IX-03; expiration enforced before cleanup | I |

No JWT signing secret, raw current/old refresh credential or plaintext password. Concurrent refresh uses one document CAS; losers cannot clear the winner's browser cookie or issue more tokens. The exact stale-race/replay response rule remains an auth-plan approval, not encoded by accepting previousRefreshHash.

## 3. github_connections
Purpose: one account's GitHub identity/authorized installation snapshots; no universal installation authority. Related FR-GITHUB-001/004; IX-05.

| Field | Type | Required/default | Validation / limits | Reference / uniqueness | Classification / selection |
| --- | --- | --- | --- | --- | --- |
| ownerId | ObjectId | R / actor | Immutable existing users | Unique IX-05; one connection/account | I hidden |
| githubUserId | String | R / verified GitHub identity | Canonical decimal 1..32 digits, never browser asserted | Stable external ID, not globally unique across BugPilot accounts | I/P mapped safe identity |
| login | String | R / provider snapshot | 1..100 chars; mutable display, never sole identity | No auth by login name | P |
| status | Enum | R / reauthorization_required | active, reauthorization_required, disconnected, revoked | Active requires verified association/policy | I/P safe connection status |
| accessEpoch | Int32 | R / 0 | Increment on local revoke/disconnect/association change; monotonic | Runs capture/recheck this generation | I hidden |
| verifiedAt | Date N | R / null | Last actual authorized verification, no default now for unverified state | Freshness not permanent permission | I/P safe timestamp |
| disconnectedAt | Date N | R / null | Present on disconnected/revoked | Reconnect requires fresh verification | I |
| installations | Array embedded | R / [] | 0..20; installationId unique within this one connection, validated document-wide | User-installation uniqueness via one owner doc + local unique IDs | I, projected safe picker subset only |
| installations[].installationId | String | R per item | Canonical decimal 1..32 digits | External stable ID; not an access token | I |
| installations[].accountLogin | String | R per item | 1..100 chars; display only | No identity authority | P |
| installations[].status | Enum | R per item / unknown | active, unknown, suspended, revoked | Fail closed for nonactive/uncertain membership | I |
| installations[].permissions | Embedded shared permissions | R per item | Read-only confirmed subset; no write-grant field | Effective app/user repo intersection still checked | I |
| installations[].verifiedAt | Date N | R per item / null | Actual snapshot check, no fictional runtime timestamp | Must be current per approved policy | I |
| credentialEnvelope | Embedded shared envelope O | O / omitted | If populated, approved authenticated encryption/key custody/expiry/rotation mandatory; disconnect purges it | No plaintext or implicit fallback; PLAN-004 detail pending | S, default excluded |

App private key, app/client secret and installation access tokens never persisted here. Installation tokens are temporary server memory only; encrypted durable user authorization may be required for reconnect persistence but is prohibited until DBP-03 key provisioning is approved. Multikey unique indexing does not substitute for detecting duplicates inside installations[].

## 4. connected_repositories
Purpose: owner-specific stable repo association and mutable safe metadata; per-case branch/commit captured separately. Related FR-GITHUB-001..004; IX-06/07.

| Field | Type | Required/default | Validation / limits | Reference / uniqueness | Classification / selection |
| --- | --- | --- | --- | --- | --- |
| ownerId | ObjectId | R / actor | Immutable users ref | Part of unique owner/repo key | I |
| connectionId | ObjectId | R / authorized link | Same-owner github_connections; cannot silently relink | FK verified transactionally | I |
| installationId | String | R / verified association | Must match active bounded installation in connection, decimal ID | Not configured global default | I |
| githubRepoId | String | R / provider ID | Stable canonical decimal string 1..32 digits | Unique with ownerId IX-06, irrespective repo rename | I/P safe opaque ID |
| fullName | String | R / provider snapshot | 3..255 chars owner/name shape; inert text | Not unique authority | P/C |
| visibility | Enum | R / provider | public, private; unknown visibility blocks active connection rather than infer public | Cached classification only | C/P authorized |
| defaultBranch | String N | R / null if empty repo | 1..255 chars when present | Branch can disappear; resolve commit before analysis | P |
| status | Enum | R / unavailable | connected, disconnected, unavailable, revoked | Connected requires confirmed current access | I/P |
| accessEpoch | Int32 | R / 0 | Increment on access/association/disconnect change | Runs capture/recheck | I |
| lastSyncedAt | Date N | R / null | Actual metadata verification time, never automatic success | Stale snapshot not permission | I/P |
| disconnectedAt | Date N | R / null | Local denial time if disconnected/revoked | Local block immediate, remote observation has limits | I |

Rename updates metadata under same ID. Transfer/reinstallation must revalidate owner/installation; no silent access carryover. Deleted repo becomes unavailable. Reconnect uses same owner/repo record when reauthorized, preserving historical ID refs without granting access to cached content.

## 5. investigations
Purpose: owner case context and singular pointers, not embedded growing history. Related FR-INV-001..003, FR-HIST-001, FR-VERIFY-002, FR-DELETE-001; IX-08..11.

| Field | Type | Required/default | Validation / limits | Reference / uniqueness | Classification / selection |
| --- | --- | --- | --- | --- | --- |
| ownerId | ObjectId | R / actor | Immutable active account | Owner-scoped reads/writes always | I |
| createKeyHash | String | R / request key digest | 64 hex; stable bounded client operation key, not content alone | Unique ownerId+createKeyHash IX-10 | I hidden |
| createFingerprint | String | R live/pending / canonical submitted input digest | 64 hex; same operation key/different payload -> conflict | Do not expose potential content fingerprint | I hidden |
| title | String | R / user-input-derived safe title | 1..120 chars; no title-only heavy form requirement | Protected case metadata | C/P |
| description | String | R / supplied text | 1..8,000 chars plus case byte cap, whitespace-only rejected | User original description, untrusted | C/P |
| problemStatement | String N | R / null | 1..4,000 chars when accepted/corrected; no fabricated fact | Current summary, not model chain of thought | C/P |
| expectedBehavior | String N | R / null | 1..4,000 if provided | Missing fact may trigger clarification | C/P |
| actualBehavior | String N | R / null | 1..4,000 if provided | Not inferred silently | C/P |
| environment | String N | R / null | 1..2,000 chars, user-reviewed/redacted; no open arbitrary object | Optional debugging context | C/P |
| repositorySnapshot | Shared embedded snapshot N | R / null | All fields required together; same-owner repo/link and full commit verified | Null draft allowed, no source analysis until selected | C/I, safe partial DTO |
| contextVersion | Int32 | R / 1 | Monotonic >=1, increments on meaningful input/repo/evidence changes | Run/check relevance guard | I/P opaque version |
| status | Enum | R / open | open, resolved; AI cannot set resolved | User-reported disposition only | P |
| currentRunId | ObjectId N | R / null | Same-owner same-case active run only | Singular, set/clear in run transaction | I/P safe run ID |
| latestRunId | ObjectId N | R / null | Most recent accepted logical attempt | No growing run IDs array | I |
| latestAnalysisRunId | ObjectId N | R / null | Latest permitted completed/partial analysis result, context checked | Historical if input changed, never silently current | I |
| resolvedVerificationId | ObjectId N | R / null | Required iff resolved; current qualified same-owner case pass | No AI field may supply this link | I/P qualified summary |
| nextAttemptNumber | Int32 | R / 1 | Allocate/increment in admission transaction; >=1 | Unique case attempt number | I hidden |
| clarificationRounds | Int32 | R / 0 | 0..3 per approved context chain; reset policy needs explicit meaningful-context rule | No endless AI loop | I |
| evidenceCount, evidenceBytes | Int32 each | R / 0 each | Live totals 0..10, 0..131072; updated with evidence/context transaction | Derived accounting duplicated for atomic cap check | I hidden |
| deletionState | Enum | R / live | live, pending, purged; pending/purged inaccessible | No restoration from late run | I |
| deletionRequestedAt | Date N | R / null | Set on deletion barrier | Drives cleanup, not history activity | I |
| purgeProgress | Shared embedded N | R / null | Only while pending; bounded cursor/counters | No hidden sensitive payload | I |
| tombstoneUntil | Date N | R / null | Set only for purged noncontent dedupe tombstone; proposed 24h | Explicit sweep, not independent child TTL | I |
| retentionExpiresAt | Date N | R / null until policy approved | Approved inactivity/retention limit, worker-managed; no TTL cascades | No automatic indefinite private retention claim | I |

workflowStage, analysis execution status, root-cause preview and verification summary are computed from authorized current/latest run/checks, not separately client-writable truth. Resolved requires a qualified current check and explicit owner action; context change/failure reopens. A purged tombstone drops title/text/repo/result refs and retains only _id/ownerId/createKeyHash/deletion timestamps/versions until dedupe window; validation uses a separate strict purged branch, not required live fields. Payload fingerprint is removed during content purge; a tombstone returns unavailable on any reuse of its key.

## 6. investigation_runs
Purpose: one independently managed logical execution/attempt, bounded provenance/clarification/result; no raw provider log. Related FR-INV-003, FR-AI-001..003, FR-REF-001, FR-CAUSE-001, FR-FIX-001, FR-TEST-001, FR-SYS-001; IX-13..17.

| Field | Type | Required/default | Validation / limits | Reference / uniqueness | Classification / selection |
| --- | --- | --- | --- | --- | --- |
| ownerId, investigationId | ObjectId each | R / trusted parent | Same owner as case, immutable | Parent check every read/write; duplicated owner for scoped index | I |
| attemptNumber | Int32 | R / parent allocation | 1..2147483647, unique per case | IX-13 owner/case/number unique | I/P |
| idempotencyKeyHash | String | R / request-key digest | 64 hex; transport retry same key, deliberate rerun new key | IX-14 owner/case/key unique | I hidden |
| requestFingerprint | String | R content-present / canonical request digest | 64 hex; same key/different payload conflicts | Includes case input version, not random timestamp | I hidden |
| inputVersion | Int32 | R / case contextVersion | >=1; immutable originating context | Must match case for current publication/verification | I/P |
| inputSnapshot | Embedded | R when contentState=present | Accepted description/summary/expected/actual/environment under case caps, <=64 KiB combined | Frozen inputs, no raw prompt/system instruction persistence | C hidden by default; authorized limited view |
| inputSnapshot.evidenceRefs | Array embedded | R / [] | 0..10; unique IDs; each {evidenceId:ObjectId, contentVersion:Int32>=1, checksum:64 hex}; all owned/live at capture | evidence refs, no duplicate large text | I/C |
| repositorySnapshot | Shared embedded | R for content-present run | Fully validated same-owner repo/commit; captured access epochs | No arbitrary branch prefix or app-wide grant | C/I |
| status | Enum | R / accepted | accepted, running, awaiting_clarification, completed, partial, failed, cancelled, interrupted | See state transitions, no resolved value | P |
| active | Boolean | R / true on admitted run | True iff status accepted/running; changed with control count transaction | Unique partial IX-15(case), IX-16(owner proposed cap=1) | I hidden |
| startedAt, completedAt | Date N each | R / null each | Set on actual runtime events; terminal completedAt >= startedAt if started; no invented duration | Awaiting clarification is nonactive terminal for this attempt | I/P |
| cancellationRequestedAt | Date N | R / null | Actual owner/server cancel request; terminal late results nonpublishable | Not a provider recall guarantee | I/P |
| dispatches | Array embedded | R / [] | 0..10 records, bounded per logical run; no raw request/response | Counter/budget transaction before each outbound attempt | I hidden |
| dispatches[].sequence, stage, state | Int32; enums | R per item | sequence 1..10 unique; stage clarify/analyze; state reserved/sent/returned/unknown; monotonic safe transitions | Reserved means app budget, not provider execution proof | I |
| dispatches[].reservedAt, sentAt, returnedAt | Date; Date N; Date N | R / actual events | Unknown events remain null; never set returned on timeout | No fabricated provider metadata | I |
| provider, model | String N each | R / null until selected | provider gemini when actual configured adapter used; model 1..128 chars, actual configured ID only | Never invented fallback; fixture uses separate provenance | I/P safe mode summary |
| providerUsage | Embedded N | R / null | If available {inputTokens:Int64>=0, outputTokens:Int64>=0, source:provider, recordedAt:Date}; unknown components omitted, no guessed totals | Not used as authoritative app reservation counter | I, safe aggregate DTO only |
| safeFailure | Shared embedded N | R / null | Allowlisted code/stage/retry class; no raw provider response | Failure/interruption required safe reason | I/P |
| sourceFiles | Array embedded | R / [] | <=20, combined content <=256 KiB, source IDs/paths unique; rows below | Actual captured commit context only | C hidden unless authorized |
| clarifications | Array embedded | R / [] | <=3 question/answer records; rows below | Bounded not free-form chat history | C/P |
| result | Embedded N | R / null | Only validated supported result on completed/partial; <=128 KiB, rows below | Same run/commit/evidence IDs only | C/P safe structured projection |
| contentState | Enum | R / present | present, purged; purged terminal branch has no inputSnapshot/repositorySnapshot/sourceFiles/clarifications/result or raw text | Safe metadata may remain only for bounded cleanup/dedupe window | I |

### Run source/clarification/result fields
| Embedded field | Type / default / min-max | Invariants / classification |
| --- | --- | --- |
| sourceFiles[].sourceId, path, commitSha | ObjectId; validated path 1..1024; full commit SHA | sourceId unique within run; commit equals run snapshot; C/I |
| sourceFiles[].startLine, endLine, text, checksum | Int32 >=1 with end>=start; text 1..32768 UTF-8 bytes; 64-hex checksum | Exact captured normalized text/window and line mapping, count matches range; oversized file omitted baseline; no model-supplied excerpts accepted as retrieved truth; C |
| clarifications[].id, question, answer, status | ObjectId; question 1..1000 chars; answer N 1..4000; enum open/answered/skipped, default open | Server-approved question; one bounded owner answer/skip, cannot alter frozen input; C/P |
| clarifications[].askedAt, answeredAt | Date; Date N default null | Actual known events; answer updates user interaction only, new case context/next run handles changed input; C/P |
| result.schemaVersion, summary | Int32=1; String 1..4000 | Version of validated output, not model reasoning; C/P |
| result.symptoms, nextSteps, limitations | Arrays default []; each <=10 strings x500 chars | User-facing supported statements, gaps/contradictions; no hidden reasoning/raw prompts; C/P |
| result.evidenceIds | ObjectId array <=10 unique | Subset of captured allowed evidence IDs; existence/owner/version checked | 
| result.findings | Array default [], <=5 | Fields in next table; no calibrated probability/confidence float |
| result.fixes | Array default [], <=5 | File-specific candidates, no repository modification |
| result.tests | Array default [], <=10 | Generated/unrun candidates; no execution by server |
| result.generatedAt | Date | Actual result validation/publication event; server recorded, not an invented provider time |

| Result item fields | Types/defaults/bounds | Validation / interpretation |
| --- | --- | --- |
| findings[].id, title, description | ObjectId; title 1..120; description 1..4000 | ID unique inside run; kind fixed ai_hypothesis by server, not raw model authority |
| findings[].evidenceIds, symptomIndexes | <=10 unique ObjectIds; <=10 integer indexes into symptoms | Subsets of captured context; no foreign/deleted evidence or invalid indexes |
| findings[].sourceRefs | <=5 {sourceId:ObjectId,startLine:Int32,endLine:Int32} | Match captured file/window/commit, in-range; relevance also reviewed, not only range |
| findings[].kind | Const ai_hypothesis, server assigned | Evidence observations/deterministic comparison/human checks are separately attributed; no model verification authority |
| findings[].explanation, alternatives, limitations | Explanation 1..4000; arrays <=5 strings x500 | Human-readable supporting explanation/contradictions; no hidden model reasoning |
| fixes[].id, findingId, sourceRef | ObjectId; local finding ID; one source-ref shape | Existing finding/actual file; multiple file fixes are separate bounded items |
| fixes[].explanation, patch, expectedImpact, risks | Explanation 1..4000; patch 1..16384 UTF-8 bytes; impact 1..1000; risks <=5 x500 | Combined generated patch/test code <=64 KiB; no auto-apply |
| fixes[].createdAt | Actual server Date at accepted suggestion creation | No fabricated provider generation time; review metadata does not replace origin time |
| fixes[].review | Embedded default {status:unreviewed} | status unreviewed/reviewed/rejected, reviewerId O same owner, reviewedAt O actual; server-controlled user action only |
| fixes[].applicationReport | O embedded {reportedBy:ObjectId,reportedAt:Date,changeContext:String 1..1000} | Optional independent user report, not platform proof of application/verification |
| tests[].id, findingId, fixId | ObjectId; local finding ref; optional local fix ref | References must resolve within run |
| tests[].title, description, testType | 1..120; 1..4000; enum unit/integration/manual_check | Generated intent, not actual run record |
| tests[].preconditions, input, expectedResult | <=5 x500; bounded text N <=4000; text 1..4000 | Not arbitrary nested JSON blob; redact sensitive examples |
| tests[].framework, code, target | Optional framework 1..100; optional code <=16 KiB; optional captured sourceRef/function label <=200 | Unknown framework returns explicit intent/assumptions; not fake compatibility |
| tests[].origin, executionStatus, createdAt | Const ai; const not_executed; actual Date | Never updated by AI to pass; user execution reports live in verification_records |

Finding verification status, verified-fix label and test execution view are computed from relevant attributed checks, not mutable model-provided booleans. Observed user evidence lives in evidence; deterministic comparison in its variant; AI hypotheses here; human confirmation in verification records. The passing-check scope does not prove AI's causal hypothesis universally correct. Mutable review/clarification metadata uses owner+version CAS without rewriting validated output text. Purged run metadata cannot qualify as usable current analysis.

## 7. evidence
Purpose: removable owner-scoped text content and conditional bounded deterministic comparison artifact. Related FR-EVID-001/003, FR-DELETE-001; optional FR-API-001; IX-12. Files not enabled.

| Field | Type | Required/default | Validation / limits | Reference / uniqueness | Classification / selection |
| --- | --- | --- | --- | --- | --- |
| ownerId, investigationId | ObjectId each | R / parent | Immutable same-owner case refs | No cross-case reparenting | I |
| kind | Enum | R / supplied supported kind | text_log, console_error, stack_trace, api_request, api_response, note; api_comparison only if approved | No screenshot/schema validation claim | P |
| label | String | R / short user label | 1..120 chars, inert | Not filename/storage path | C/P |
| role | Enum O | O / omitted | expected, actual for paired API evidence only | Does not invoke endpoint | P |
| inlineText | String | R text variant | 1..32768 UTF-8 bytes, no empty text; immutable, edit by replacement | No duplicate provider payload copy | C, explicit authorized content view only |
| contentVersion | Int32 | R / 1 | >=1; immutable content generation, replacement gets new document | Run captures version/checksum | I |
| checksum | String O | R text, omitted comparison | 64 lowercase hex of exact stored text | Duplicate candidate only, not unique identity/auth | I hidden |
| contentBytes | Int32 | R / measured | 1..32768 text; <=16384 comparison artifact; contributes to case total | Server computes, never client asserted | I |
| processingStatus | Enum | R / ready after validation | ready, blocked; known unsafe data rejected before save; no upload pipeline implied | Blocked never sent to provider | I/P safe guidance |
| redactionStatus | Enum | R / unreviewed | unreviewed, user_reviewed, redacted; detection is not proof of safety | Send still needs independent policy/informed action | I/P |
| supersedesId | ObjectId O | O / omitted | Prior same-owner/case evidence if replacement, cannot self-reference | Prior content can later be purged/unavailable | I |
| deletionState, deletionRequestedAt | Enum; Date N | R / live; null | live or pending; pending inaccessible and excluded from fresh context | Parent counters/version transaction on transition once | I |
| comparison | Embedded O | R comparison variant, otherwise absent | Fields below; inlineText/checksum absent, no duplicated full payloads | Dependencies same-owner/case live JSON text | C/P authorized bounded summary |

Conditional comparison fields: expectedEvidenceId/actualEvidenceId (ObjectIds), expectedChecksum/actualChecksum (64 hex), configVersion (const strict-json-v1: object order ignored, arrays ordered, no coercion/tolerance), comparedAt (actual Date), summary (<=1000 chars), differences (<=100 items and <=16 KiB artifact), truncated (Boolean), totalDifferences (Int32>=0 or null when traversal stopped). Each difference is {kind:missing/unexpected/type/value/array_order, jsonPointer:String<=1024, expectedType?:allowed JSON type, actualType?:allowed JSON type}; no copied large field values. Null differs from missing; duplicate keys and unsupported precision rejected, nesting cap proposed 30. Identical data yields no differences, never resolved. Comparison may be calculated on demand; persist this variant only for an explicitly saved reproducible artifact. Inputs are separate evidence docs, cannot be comparison docs themselves; removal invalidates saved comparison and dependent runs. Formal schema refs/remote fetch/contract validation are unsupported baseline, not silently successful fields.

Future file extension (NOT enabled schema or collection): originalFilename <=255, opaque server storage ID, validated MIME, measured byte size/checksum, private storage locator and processing/redaction state after approved type/count/byte/storage policy. No raw public URL, local path from client or base64 binary in case documents. GridFS/private durable storage choice and upload limits remain DBP-06/ADR-007 approval gates; baseline rejects all files.

## 8. verification_records
Purpose: append-only user-reported observations, not platform test execution. Related FR-VERIFY-001/002, FR-HIST-001; IX-18..20.

| Field | Type | Required/default | Validation / limits | Reference / uniqueness | Classification / selection |
| --- | --- | --- | --- | --- | --- |
| ownerId, investigationId | ObjectId each | R / actor,parent | Immutable same-owner case; parent live | Authenticated user context required | I |
| idempotencyKeyHash, requestFingerprint | String each | Key R; fingerprint R present / request digests | 64 hex each; same key/different content conflicts | Unique owner/case/key IX-19 | I hidden |
| runId | ObjectId N | R / null | Same-owner/case permitted result if checking AI suggestion; null for independent/manual check | Referenced run not authority for pass | I/P |
| findingIds, fixIds, testIds | ObjectId arrays | R / [] each | <=5, <=5, <=10 unique local IDs; require runId and existing run result members if nonempty | No foreign nested IDs | I/P |
| basedOnContextVersion | Int32 | R / current case version | >=1; captures symptom/evidence/repo context being checked | Current relevance computed, never silently relinked | I/P |
| method | Enum | R / user choice | automated_test, manual_reproduction, api_observation | Automated_test still USER-REPORTED execution | P |
| checkDescription | String | R / supplied | 1..4000 chars, command or manual steps; recorded only, never executed | No shell access inferred | C/P |
| expectedResult | String N | R / null until supplied | 1..4000 when known; incomplete record allowed | Needed for qualification | C/P |
| observedResult | String N | R / null | 1..4000 for executed outcome; no invented output | Not-run must not imply observed pass | C/P |
| outcome | Enum | R / not_run | not_run, pass, fail, inconclusive | No AI write path | P |
| supportEvidenceIds | ObjectId array | R / [] | <=10 owned/live case evidence refs; required support for qualifying pass | Removal makes check support unavailable | C/I |
| environment | String N | R / null | 1..2000, relevant test/build/browser context | Missing context cannot qualify | C/P |
| testedCommitSha | String N | R / null | Full valid SHA if known; may differ from analyzed commit after independent fix | Not falsely required equal to buggy base commit | C/P |
| changeContext | String N | R / null | 1..1000, user description of applied change/tested build when needed | Links tested fix revision/build to basedOnContextVersion | C/P |
| notes | String N | R / null | <=2000 chars, no raw logs/secret dump | Preserve meaningful explanation | C/P |
| recordedBy | ObjectId | R / actor | Must equal ownerId in personal MVP | No guest/AI identity | I/P safe attribution |
| reportSource | Enum | R / user | Only user initially | No independent/automated-observer claim | P |
| observedAt | Date N | R / null if unknown | Actual user-supplied event time if available; plausible relative ordering | createdAt is server recording time, not invented test time | C/P |
| contentState | Enum | R / present | present, purged; purged branch strips checkDescription/expected/observed/environment/changeContext/notes/support and requestFingerprint; recordStatus becomes incomplete | Never qualifies after purge | I |
| sourceRestricted | Boolean | R / server-derived | True for repo-linked or run-linked check; not client override | Current source access required for text view | I |
| recordStatus | Enum | R / incomplete | incomplete, recorded; server recomputes from required observation/support fields | Recorded != qualifying/pass/current | I/P |
| supersedesId | ObjectId N | R / null | Same-owner/case older record, no cycles; immutable correction chain; one successor IX-20 | Original not overwritten | I/P |

Current qualification is computed: recorded pass, appropriate actual support/observed time/environment/change context, current base context, accessible unpurged supporting graph, no relevant unresolved failure, then explicit owner resolution. Unknown tested SHA may be acceptable for an approved manual build/reproduction check with sufficient build/change context; exact rule DBP-03 remains approval gate. Do not require testedCommitSha == analyzed buggy SHA. A new failing/regression check or superseding correction invalidates/reopens current resolution transactionally. No generic persisted verified=true toggle. Corrections add new records; removal of sensitive content follows the explicit privacy purge policy rather than silently rewriting history.

## 9. execution_controls
Purpose: fixed internal global admission/budget document, not queue or provider credentials. Related FR-INV-003, FR-SYS-001, NFR-COST-001; intrinsic _id only.

| Field | Type | Required/default | Validation / limits | Reference / uniqueness | Classification / selection |
| --- | --- | --- | --- | --- | --- |
| _id | String override | R / investigation-v1 | Only this fixed singleton ID initially | Built-in unique _id; no user-generated control docs | I never client-readable/writable |
| policyVersion | Int32 | R / approved version | >=1; operational limits change only through reviewed policy | Not model capability claim | I |
| maxActiveRuns | Int32 | R / no live default | Proposed 1 initially, finite approved 1..10; live admission disabled until approved | Actual resource capacity unverified | I |
| activeRunCount | Int32 | R / 0 | 0..maxActiveRuns; flip with run.active in same transaction | Reconciled before readiness on restart | I |
| windowStartsAt, windowEndsAt | Date each | R / app UTC daily window | end>start; application bucket, not provider quota reset promise | Rollover does not reset activeRunCount | I |
| maxDispatchReservations | Int32 | R / no live default | Approved finite positive app budget; example is fictional, not service quota | Enforced before any outbound attempt | I |
| dispatchReservations | Int32 | R / 0 | 0..max; reservation count, NOT observed tokens/paid requests | Increment atomically with user bucket + run dispatch record | I |
| maxDispatchReservationsPerOwner | Int32 | R / approved finite cap | Positive <=global policy cap, no implied actual provider allowance | Budget uses users.analysisUsage current window | I |

No active-run ID/history array, no billing method, raw prompt, credential or provider response. Safe integer/version overflow is rejected; counts reconciled under single-process startup protocol, not reset to allow additional work after crash. Actual provider usage stays null unless reported. Common version/timestamps/schemaVersion apply with string _id exception.

## Fictional example documents
**Documentation-only, not insert commands/seeds/test results.** Every ID, timestamp, source observation and model label below is invented to illustrate shape; no such account/repository/integration/check was accessed. Examples omit some null/default fields for readability; defaults in the tables are part of the complete design. Credential/hash/checksum placeholders are intentionally nonfunctional and are not validator fixtures. Real tests must generate synthetic valid digests/hash outputs locally without production credentials.

### users example
```json
{"_id":{"$oid":"000000000000000000000001"},"schemaVersion":1,"version":0,"emailNormalized":"developer@example.invalid","passwordHash":"<FICTIONAL_NONFUNCTIONAL_HASH>","displayName":"Example Developer","status":"active","authVersion":0,"analysisUsage":{"windowStartsAt":{"$date":"2030-01-01T00:00:00Z"},"windowEndsAt":{"$date":"2030-01-02T00:00:00Z"},"dispatchReservations":0},"deletionRequestedAt":null,"createdAt":{"$date":"2030-01-01T09:00:00Z"},"updatedAt":{"$date":"2030-01-01T09:00:00Z"}}
```

### auth_sessions example
```json
{"_id":{"$oid":"000000000000000000000101"},"ownerId":{"$oid":"000000000000000000000001"},"schemaVersion":1,"version":0,"authVersion":0,"status":"active","refreshHash":"<FICTIONAL_DIGEST_NOT_A_TOKEN>","previousRefreshHash":null,"rotationVersion":0,"rotatedAt":null,"refreshExpiresAt":{"$date":"2030-01-02T09:00:00Z"},"expiresAt":{"$date":"2030-01-02T09:00:00Z"},"revokedAt":null,"revocationReason":null,"lastReuseDetectedAt":null,"deviceLabel":"Example browser","purgeAt":{"$date":"2030-01-09T09:00:00Z"},"createdAt":{"$date":"2030-01-01T09:00:00Z"},"updatedAt":{"$date":"2030-01-01T09:00:00Z"}}
```

### github_connections example
```json
{"_id":{"$oid":"000000000000000000000201"},"ownerId":{"$oid":"000000000000000000000001"},"schemaVersion":1,"version":1,"githubUserId":"90010001","login":"fictional-developer","status":"active","accessEpoch":1,"verifiedAt":{"$date":"2030-01-01T09:01:00Z"},"disconnectedAt":null,"installations":[{"installationId":"90020001","accountLogin":"fictional-samples","status":"active","permissions":{"contents":"read","metadata":"read"},"verifiedAt":{"$date":"2030-01-01T09:01:00Z"}}],"createdAt":{"$date":"2030-01-01T09:01:00Z"},"updatedAt":{"$date":"2030-01-01T09:01:00Z"}}
```

### connected_repositories example
```json
{"_id":{"$oid":"000000000000000000000301"},"ownerId":{"$oid":"000000000000000000000001"},"connectionId":{"$oid":"000000000000000000000201"},"schemaVersion":1,"version":1,"installationId":"90020001","githubRepoId":"90030001","fullName":"fictional-samples/cart","visibility":"public","defaultBranch":"main","status":"connected","accessEpoch":1,"lastSyncedAt":{"$date":"2030-01-01T09:02:00Z"},"disconnectedAt":null,"createdAt":{"$date":"2030-01-01T09:02:00Z"},"updatedAt":{"$date":"2030-01-01T09:02:00Z"}}
```

### investigations example
```json
{"_id":{"$oid":"000000000000000000000401"},"ownerId":{"$oid":"000000000000000000000001"},"schemaVersion":1,"version":3,"createKeyHash":"<FICTIONAL_KEY_DIGEST>","createFingerprint":"<FICTIONAL_INPUT_DIGEST>","title":"Fictional cart discrepancy","description":"Documentation-only example; no provider dispatch occurred.","problemStatement":"Investigate the supplied fictional discrepancy.","expectedBehavior":"Expected supplied quantity to affect total.","actualBehavior":"Fictional displayed total differs.","environment":"Synthetic documentation fixture","repositorySnapshot":{"connectionId":{"$oid":"000000000000000000000201"},"repositoryId":{"$oid":"000000000000000000000301"},"githubRepoId":"90030001","installationId":"90020001","connectionEpoch":1,"repositoryEpoch":1,"branch":"main","commitSha":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"},"contextVersion":1,"status":"open","currentRunId":{"$oid":"000000000000000000000501"},"latestRunId":{"$oid":"000000000000000000000501"},"latestAnalysisRunId":null,"resolvedVerificationId":null,"nextAttemptNumber":2,"clarificationRounds":0,"evidenceCount":1,"evidenceBytes":31,"deletionState":"live","deletionRequestedAt":null,"purgeProgress":null,"tombstoneUntil":null,"retentionExpiresAt":null,"createdAt":{"$date":"2030-01-01T09:03:00Z"},"updatedAt":{"$date":"2030-01-01T09:05:00Z"}}
```

### investigation_runs example
```json
{"_id":{"$oid":"000000000000000000000501"},"ownerId":{"$oid":"000000000000000000000001"},"investigationId":{"$oid":"000000000000000000000401"},"schemaVersion":1,"version":2,"attemptNumber":1,"idempotencyKeyHash":"<FICTIONAL_KEY_DIGEST>","requestFingerprint":"<FICTIONAL_INPUT_DIGEST>","inputVersion":1,"inputSnapshot":{"description":"Documentation-only example; no provider dispatch occurred.","evidenceRefs":[{"evidenceId":{"$oid":"000000000000000000000801"},"contentVersion":1,"checksum":"<FICTIONAL_CONTENT_DIGEST>"}],"problemStatement":"Investigate the supplied fictional discrepancy.","expectedBehavior":"Expected supplied quantity to affect total.","actualBehavior":"Fictional displayed total differs.","environment":"Synthetic documentation fixture"},"repositorySnapshot":{"connectionId":{"$oid":"000000000000000000000201"},"repositoryId":{"$oid":"000000000000000000000301"},"githubRepoId":"90030001","installationId":"90020001","connectionEpoch":1,"repositoryEpoch":1,"branch":"main","commitSha":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"},"status":"accepted","active":true,"startedAt":null,"completedAt":null,"cancellationRequestedAt":null,"dispatches":[],"provider":null,"model":null,"providerUsage":null,"safeFailure":null,"sourceFiles":[],"clarifications":[],"result":null,"contentState":"present","createdAt":{"$date":"2030-01-01T09:04:00Z"},"updatedAt":{"$date":"2030-01-01T09:05:00Z"}}
```

### evidence example
```json
{"_id":{"$oid":"000000000000000000000801"},"ownerId":{"$oid":"000000000000000000000001"},"investigationId":{"$oid":"000000000000000000000401"},"schemaVersion":1,"version":0,"kind":"note","label":"Fictional observation","inlineText":"Documentation-only observation.","contentVersion":1,"checksum":"<FICTIONAL_CONTENT_DIGEST>","contentBytes":31,"processingStatus":"ready","redactionStatus":"user_reviewed","deletionState":"live","deletionRequestedAt":null,"createdAt":{"$date":"2030-01-01T09:03:00Z"},"updatedAt":{"$date":"2030-01-01T09:03:00Z"}}
```

### verification_records example
```json
{"_id":{"$oid":"000000000000000000000901"},"ownerId":{"$oid":"000000000000000000000001"},"investigationId":{"$oid":"000000000000000000000401"},"schemaVersion":1,"version":0,"idempotencyKeyHash":"<FICTIONAL_KEY_DIGEST>","requestFingerprint":"<FICTIONAL_INPUT_DIGEST>","runId":null,"findingIds":[],"fixIds":[],"testIds":[],"basedOnContextVersion":1,"method":"manual_reproduction","checkDescription":"Documentation example only; no check executed.","expectedResult":null,"observedResult":null,"outcome":"not_run","supportEvidenceIds":[],"environment":null,"testedCommitSha":null,"changeContext":null,"notes":"This cannot qualify for resolution.","recordedBy":{"$oid":"000000000000000000000001"},"reportSource":"user","observedAt":null,"recordStatus":"incomplete","supersedesId":null,"createdAt":{"$date":"2030-01-01T09:06:00Z"},"updatedAt":{"$date":"2030-01-01T09:06:00Z"},"contentState":"present","sourceRestricted":true}
```

### execution_controls example
```json
{"_id":"investigation-v1","schemaVersion":1,"version":1,"policyVersion":1,"maxActiveRuns":1,"activeRunCount":1,"windowStartsAt":{"$date":"2030-01-01T00:00:00Z"},"windowEndsAt":{"$date":"2030-01-02T00:00:00Z"},"maxDispatchReservations":10,"dispatchReservations":0,"maxDispatchReservationsPerOwner":3,"createdAt":{"$date":"2030-01-01T00:00:00Z"},"updatedAt":{"$date":"2030-01-01T09:05:00Z"}}
```

Example counters/limits are invented application numbers, not actual provider usage or quota. The illustrative run is accepted but not dispatched, and no result is fabricated; do not use this JSON as seed or evidence of an investigation run. Planned tests generate coherent complete records, actual byte sizes and digests.

## Client DTO and field selection rule
Never return raw Mongoose documents or spread request bodies into models. Default exclude passwordHash, refreshHash/previousRefreshHash, authVersion, credentialEnvelope, idempotency/fingerprint/checksum values, operational counters, dispatches, purge metadata and raw input/source content. Select source/evidence/check content only in an explicitly authorized bounded view after current owner/repo/deletion checks; sanitize code/links. Safe summaries derive status/qualification and cannot expose inaccessible private excerpts. DB fields such as ownerId/version/internal IDs are not a final REST schema; transport fields are planned in PLAN-003, not now.


