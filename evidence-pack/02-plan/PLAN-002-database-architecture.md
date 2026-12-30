# PLAN-002 — Database architecture

Stage 2 — Plan. **Final recommended proposal for review, not implemented models or a verified database.** Uses existing MongoDB/Mongoose (backend declares Mongoose ^9.13.6). No database connection, collection/index creation, source/dependency/env change or REST endpoint contract in this task.

## Authority and remaining conditions
Source: approved PRD, UNDERSTAND-002 requirements/rules/edges, UNDERSTAND-003 risks/acceptance and PLAN-001 ADR-002/004/006/007/008. Current architecture realization remains proposed where prior approval is not explicit. The user explicitly answered the PLAN-002 clarification: **require transaction-capable MongoDB; no silent standalone fallback**. That decision resolves topology direction, not actual deployment capability. Session replay policy, credential-at-rest provisioning, exact retention/limits and provider-data eligibility remain review gates; conditional schema fields do not authorize those capabilities.

## Recommended collection inventory
One application database, nine collections. Four domain modules remain unchanged; a collection is not a module or new service.

| Collection | Owning module | Purpose / why separate | Primary ownership / growth |
| --- | --- | --- | --- |
| users | users | Account/credential identity and one bounded current usage bucket | _id is actor; one record per account |
| auth_sessions | auth | Independent device/session rotation, revocation and expiry | ownerId -> users; capped active sessions, TTL cleanup |
| github_connections | github | User's GitHub identity, bounded authorized-installation snapshots and optional protected credential envelope | ownerId unique; one connection per account in MVP |
| connected_repositories | github | Stable per-owner repository association, visibility/branch/connection metadata | ownerId + stable GitHub repo ID unique; bounded account list |
| investigations | investigation | Draft/context, current-run/result pointers, owner resolution and deletion barrier | ownerId; no growing child arrays |
| investigation_runs | investigation | Independent attempt/status/provenance; bounded embedded validated output and clarification | ownerId + investigationId; capped/retained history, not embedded forever |
| evidence | investigation | Independently removable bounded text plus metadata; optional comparison variant | ownerId + investigationId; finite count/bytes per case |
| verification_records | investigation | Attributed immutable user check history and corrections | ownerId + investigationId; separate from AI output |
| execution_controls | investigation internal | Single operator-controlled budget/concurrency record so restart cannot reset shared allowance | No user owner; fixed _id and bounded counters, never client-writable |

execution_controls is justified by PLAN-001's durable global admission/budget requirement, not a new queue/analytics platform. No jobs/workspaces/findings/fixes/tests/graph/demo collections are added. No second database. Schemas and fictional examples are in [collection schemas](PLAN-002-collection-schemas.md); relationships and exact indexes are separate documents.

## Entity disposition
| Proposed entity | Decision and rationale |
| --- | --- |
| User / auth session | Separate users/auth_sessions: credentials and expiry/revocation have different lifecycles; no session array on user |
| Personal workspace | Computed ownership boundary, no collection/tenant/RBAC expansion |
| GitHub account / installation | One github_connections record per owner; max proposed 20 embedded installations with local uniqueness. Cached association is not current authorization |
| Connected repository | Separate referenced records keyed by stable GitHub ID; names mutable, not identity |
| Investigation / attempt | Separate investigations and investigation_runs; multiple retries/results have independent retention and size |
| Clarification question/answer | Bounded embedded run interaction records, not an unbounded conversation. User answer creates new case context; next explicit run gets that context |
| Evidence attachment | Separate evidence text records; no binary collection or base64 screenshot baseline |
| API comparison | Conditional evidence variant with refs and bounded summary/differences; do not duplicate full payloads. Formal schemas remain unsupported baseline |
| Retrieved source reference | Bounded captured source windows/files embedded in run; result citations refer to their local IDs and fixed commit |
| AI analysis / root causes / fixes / generated tests | Embedded bounded validated result in originating run; one owner/context/purge lifecycle, no separate collection per output |
| Verification | Independent append-only checks referencing run and embedded finding/fix/test IDs; not editable AI confidence |
| Guest demo session | Static immutable fixture and transient browser view; no persistent demo session/collection, no real owner identity |
| Runtime cancellation handles | Temporary process memory for AbortSignal only; durable active/state/budget guards remain in MongoDB |

## Core design rules
- BSON ObjectIds for internal cross-collection references; singleton control key is the documented string exception. Stable GitHub numeric identifiers use canonical decimal strings to avoid JS precision loss; never names alone.
- UTC BSON Dates, common schemaVersion and explicit mutable-document version. Enumerations and bounds are server validated before persistence; unknown fields rejected. Model casting is not trusted input validation.
- Embed bounded content sharing a run's lifecycle. Independently managed history/evidence/sessions are referenced; parent stores only singular pointers/counters, no growing arrays of IDs.
- ownerId duplication on child collections is deliberate for scoped queries and indexes, but does not replace checking the parent. Transaction creation checks equal owner across parent/child and prevents reparenting. MongoDB references are not foreign keys.
- No raw refresh tokens/passwords/signing keys/app private keys/Gemini credentials. Provider user credentials, if later retained, require an approved authenticated-encryption envelope/key custody policy; no plaintext fallback.
- Validated output may contain user-facing explanations, not hidden model reasoning, raw provider responses or unnecessary raw prompts. Citation validity and evidence support are distinct checks.
- Proposed size/count caps are application safety recommendations, not measured throughput, provider quotas or approved retention. No silent truncation; bounded partial results explicitly identify omissions.

## Lifecycle / state ownership
Investigation disposition is **open or resolved (user-reported)**, separate from run status. Draft/ready/analyzing/awaiting clarification/awaiting verification/error are derived workflow labels from current context and latest run. Do not persist a second competing status machine or add archived/verified states just because suggested in the prompt.

Run statuses: accepted, running, awaiting_clarification, completed, partial, failed, cancelled, interrupted. active=true only for accepted/running. A clarification-producing run releases its active slot and remains historical; bounded answer/skip metadata may be recorded once, the case context increments, and a new explicit run uses the new context. This preserves frozen analysis inputs instead of mutating the source snapshot underneath a running model.

| Event | Guarded database effect |
| --- | --- |
| Create draft | Owner active; unique create request key and payload fingerprint; open, contextVersion=1, no result/verification |
| Edit symptom/repo/evidence or answer clarification | Transaction increments case contextVersion; cancels/nonpublishes affected active run, reopens resolution if its context no longer qualifies |
| Admit analysis | Owner/case/repo policy and limits valid; insert unique run, set current/latest pointer, reserve bounded global active slot in same short transaction |
| Dispatch provider | Reserve app budget and record dispatch intent in short transaction; make network call only after commit, never inside retryable transaction callback |
| Await clarification / terminal analysis | Guard current run/context/cancel/delete state; write validated output or safe terminal code, release active slot once, clear current pointer. Analysis success never resolves |
| Record actual check | Append attributed verification row; incomplete/not-run cannot qualify. Data/links checked against same owner/case/current context |
| Resolve explicitly | Owner action, current qualifying pass and no relevant known failure; transaction links resolution to that record/context; no AI write path |
| New failure/context / reopen | Reopen or mark prior qualification historical; retain permitted history, not false current success |
| Delete/remove | First access barrier and late-publication invalidation; chunked verified purge follows. Pending cleanup cannot present as complete |

Exact qualification/retention numbers remain pending H-01..04. Transitions and retry cases are elaborated in [integrity/security](PLAN-002-data-integrity-security.md).

## Transaction and budget approach
Use single-document conditional updates for ordinary edits/session rotation. Use **short transactions** for cross-document admission, evidence/counters/context change, qualified resolution, cancellation/global count changes and deletion barriers. Never include GitHub/Gemini calls, file I/O, human wait or whole cleanup loops inside a transaction. The existing process remains a bounded coordinator, not a transaction-wrapped remote workflow.

execution_controls plus a bounded users.analysisUsage bucket record application reservations, not provider-billed usage. Each outbound attempt reserves quota before send. Unknown completion remains consumed/unknown conservatively; do not refund or resend speculatively. Global active count and run.active flip together; restart reconciles records before admitting work. One active run per case, proposed one active per account, and a configured shared cap are protected by indexes/transaction checks. Numeric budgets and actual service allowances still require approval/verification.

Missing transaction capability blocks dependent operations/Build sign-off; no standalone workaround invented. Official [transaction production considerations](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/) checked 2026-12-29 confirm standalone deployments do not support multi-document transactions. This is documentation, not verification of the user's topology or Atlas account.

## Evidence, demo and sensitive content
Bounded text/metadata in evidence; captured source/result artifacts in bounded run documents. Text updates create replacement evidence with old content blocked/purged and dependent output invalidated. No public storage URL. Screenshot/general file handling remains deferred; GridFS or a private durable store needs explicit future approval, not ephemeral hosted disk. Retention/purge includes duplicate excerpts in runs, fixes, test drafts, comparison summaries and verification notes.

Guest demo reads an immutable synthetic fixture with explicit prerecorded/simulated/live provenance. No persistent guest personal data, installations, account sessions or shared sample mutations. A live guest mode would need separate approval/budgets and is not modeled as enabled here.

## Approval register and planning readiness
| Decision | Current position |
| --- | --- |
| DBP-01 | Transaction-capable target, no silent standalone fallback: explicitly approved by user during PLAN-002; capability NOT VERIFIED |
| DBP-02 | Nine-collection inventory, embedding/owner duplication and singleton control: proposed for review |
| DBP-03 | Session lifetimes/rotation race policy, provider credential envelope/key provisioning: OPEN; schemas support rejection/safe absence, not implicit permission |
| DBP-04 | Proposed caps, retention/cleanup windows and post-disconnect display/purge: OPEN for approval |
| DBP-05 | Real private provider data/audience/deployment/competition eligibility: unchanged OPEN gates, not solved by storing refs |
| DBP-06 | Conditional comparison/uploads/demo inclusion: unchanged conditional; no Must expansion |

**Ready for PLAN-003 with conditions and human authorization.** Database structure is concrete enough to plan HTTP/resource behavior, while DBP-02..06 must be resolved before affected implementation/release. No next task starts automatically. No live DB, indexes, models or performance tests created/run.
