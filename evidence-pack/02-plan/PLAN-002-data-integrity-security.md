# PLAN-002 — Data integrity and security

Stage 2 — Plan; no models/queries executed. Uses [schemas](PLAN-002-collection-schemas.md) and [indexes](PLAN-002-indexing-query-strategy.md), PLAN-001 ADR-004/006/007 and R-001..018/R-024. User-approved requirement: **transaction-capable MongoDB, no silent standalone fallback**. Capability/topology and real transaction behavior remain NOT VERIFIED.

## 1. Enforcement layers
1. Zod boundary validation accepts explicit scalar/structured fields only; no client Mongo filters/operators/update documents.
2. Strict Mongoose document/subdocument validation enforces types/enums/lengths/UTF-8 totals and local reference rules; reject unknown fields and unauthorized immutable-field changes.
3. Database unique/partial/TTL indexes enforce documented uniqueness/cleanup. Deploy compatible collection validators for critical BSON types/enums and bounded embedded shapes, not just developer TypeScript assumptions.
4. Service authorization validates active user/session, parent owner/deletion state and current GitHub access. MongoDB references are not foreign keys.
5. Version predicates/transactions enforce concurrent state. Every mutation explicitly increments version; automatic model-save options do not protect every update API.

Official [Mongoose validation](https://mongoosejs.com/docs/validation.html) and [optimistic concurrency](https://mongoosejs.com/docs/guide.html#optimisticConcurrency) checked 2026-12-29: unique is index configuration, and update validators/optimistic behavior have specific scopes. Future implementation must validate the actual installed version and update paths, not assume all query updates run full document validators. No measured behavior is claimed here.

## 2. Owner-aware patterns (design notation, not endpoint contracts)
- Actor identity comes from authenticated session, never body.ownerId. Creation fills ownerId from actor; nested owner comes from verified parent.
- Parent lookup: _id + ownerId + deletionState live. Child lookup: _id + ownerId + investigationId with parent owner/live check. Foreign/missing objects share safe unavailable response.
- Mutations also require expected version/context/status. No match -> conflict/unavailable, not an unscoped retry by _id.
- Cross-references and embedded finding/fix/test IDs must resolve to the same owner/case/run before writing; owner/parent fields immutable after creation. ownerId duplication is justified for query scoping, not independent authority.
- Repository selection checks same owner/connection/installation and live user/app/repo access. Stored visibility/name/ID/configured installation is not sufficient.
- Evidence/source/check DTOs are allowlisted after current access checks; never populate arbitrary supplied ID paths or return all fields from a lookup.

## 3. Concurrency and duplicate integrity
| Operation | Atomic/transaction design | Contention/failure behavior |
| --- | --- | --- |
| Registration | Canonical email + actual IX-01 unique index; hash generated server-side with existing library | Parallel duplicate create: one winner, safe generic response for loser, no index-value echo |
| Session rotation | Single session CAS on owner/status/current refresh digest/rotationVersion and unexpired dates; replace digest, retain one predecessor for detection only | One winner; consumed token never mints. Concurrent loser cannot clear winner cookie or auto-revoke healthy session; replay/race policy remains auth approval gate |
| Logout/account block | Persist session revoke or account status/authVersion invalidation before success | Failure means revocation unconfirmed; private UI can hide but server does not claim persisted logout |
| Connection/repo link | Unique owner connection/repo indexes; transaction checks connection owner/local installation uniqueness and current external proof | Duplicate reconnect returns same logical association; same ID different invalid owner never relinked |
| Draft create | IX-10 owner/createKeyHash + canonical createFingerprint | Same key/same payload returns existing owned live draft; different payload conflicts; pending/purged tombstone returns unavailable, never resurrects deleted case |
| Case edit | Owner/live/version CAS; meaning-changing edit increments contextVersion and clears/reopens stale resolution | Concurrent stale client gets conflict; no last-write-wins overwrite |
| Evidence add/replace/remove | Short transaction validates parent/caps/owner, child state and counters, bumps contextVersion, invalidates dependent active run/resolution | No orphan visible accepted evidence, wrong count/byte cap or stale current result. Duplicate detection is bounded hash+content candidate, not global hash uniqueness |
| Run admission | Short transaction checks case owner/context, allocates attempt number, inserts idempotent active run, updates parent current/latest pointer and control active count | Unique IX-14/15/16 plus conditional cap checks prevent multiple logical actives. No acknowledgement until commit; ambiguous commit reconciled by same key |
| Provider dispatch | Short transaction reserves global + owner app budget and appends bounded dispatch intent | Network occurs AFTER commit, NEVER inside retryable transaction; reserved count not actual token/billing claim. Unknown send remains conservatively reserved |
| Run terminal/cancel | Transaction conditional active=true flips once, clears matching case currentRunId and decrements shared active count once | Duplicate terminal/cancel idempotent, no negative count. Late output discarded after cancel/context/delete |
| Result publication | Transaction verifies current run/inputVersion/owner/live state and local connection/repo epochs; write-fences relevant access docs before publishing | Local disconnect/account-delete barrier serializes with publication; do not rely on snapshot read alone to prevent write-skew. Recheck proof/access outside transaction immediately before stage as required |
| Check record / correction | Append with IX-19 idempotency and IX-20 one successor; validate same case/run/support/context | No overwrite, correction forks/cycles blocked. Failure/correction invalidates current qualifying resolution |
| Explicit resolution | Transaction checks owner/current case version + qualifying complete supported user pass + relevant failure ledger, sets resolvedVerificationId | Check creation, failure or context edit also writes case/version so concurrent incompatible resolution conflicts/retries safely |
| Disconnect / revoke | Local status+accessEpoch transaction blocks current source/derived views; publication write-fence uses same local records | No universal installation fallback; physical cache purge may follow asynchronously with access denied meanwhile |
| Delete barrier | Transaction sets case pending, increments version/context, clears resolution/current publication, marks active run cancelled and releases active count | Cleanup follows in small idempotent batches; failed physical deletion never clears barrier |

### Session policy boundary
Store only digest, one predecessor digest and timestamps, not raw refresh tokens or an unbounded reuse history. Expiry/status/authVersion checked on every relevant request; TTL delayed removal cannot authorize renewal. Different device sessions are separate records. A predecessor is not a grace credential; race-safe client single-flight/server response handling must satisfy EC-AUTH-06 without weakening replay denial. Exact race window/revocation policy/lifetimes remain DBP-03/H-04, not an implicit implementation decision.

## 4. Transaction protocol and side-effect boundary
Approved target must support required multi-document transactions; standalone capability failure stops affected operations, not quietly swaps to weaker semantics. Use established driver/Mongoose transaction APIs, finite retry budgets and safe error mapping. Allocate stable operation IDs before any retryable callback and keep callback DB-only/idempotent. Unknown commit result is reconciled via unique operation key and current durable state, not a second provider call.

External GitHub/Gemini request, file write/deletion and human interaction cannot be made atomic with MongoDB. Provider network requests are never inside a transaction callback that might run again. Before a provider attempt commit its intent/budget; crash between reservation and send yields conservative unknown/interrupted state. Actual usage stays null unless observed. Same logical operation is idempotent, not a promise of exactly one upstream execution/charge.

Global control and owner usage share an application UTC bucket; rollover transaction changes window/counters without resetting active work. This is not a provider's quota clock; enforce actual provider wait/limit signals separately once verified. Owner/global application caps must be approved before live dispatch. If document/version/counter cap would overflow, stop safely rather than wrap/reset.

For critical publication/resolution, merely reading status in a snapshot transaction is insufficient if another transaction can revoke it without touching the same write set. Use conditional write-fences on relevant account/connection/repository version/status/epoch records and case/current run, so local revoke/delete competes. accessEpoch changes only on access changes, not every fence; version can increment for serialization without falsely changing captured source context. No external network call held inside that transaction. Immediate unseen remote revocation is not promised; PLAN-004 must define bounded proof freshness/revalidation. Already-delivered data or sent provider context cannot be recalled.

Single-process deployment remains required until a separate lease/multi-worker coordination design is approved. At startup block new admission, find active runs and reconcile them transactionally to interrupted/unknown, release each active slot once, then verify control count against actual active records. Do not set counters to zero without reconciling records or reset dispatch budget on restart. A second server instance cannot independently run this startup protocol against a live coordinator.

## 5. States and result relevance
| Entity | Allowed transitions / guard |
| --- | --- |
| Case disposition | open -> resolved only explicit owner+qualifying current pass; resolved -> open on owner reopen/new relevant failure/context change/support purge. No model path to resolved |
| Run | accepted -> running; accepted/running -> completed/partial/awaiting_clarification/failed/cancelled/interrupted. Terminal run never resumed; explicit later rerun creates new attempt/key |
| Clarification | open -> answered or skipped once; same owner; next context/run uses answer, old run input stays frozen. Proposed round cap/reset needs approval |
| Result | None until structured/citation validation succeeds; completed/partial output belongs to exact run/context. Purged output unavailable, not silently regenerated |
| Evidence | live content immutable; replacement creates new ID and invalidates old dependencies; live -> pending -> hard removal |
| Check | Append observation/correction; outcome not_run/pass/fail/inconclusive. Qualification computed from current graph, not stale recordStatus alone |
| Deletion | live -> pending -> purged noncontent tombstone -> hard delete after approved dedupe window; no transition back |

An independently fixed/tested commit can differ from analyzed buggy commit. Verification.basedOnContextVersion binds the original symptom/context, while testedCommitSha/changeContext describe the user's actual tested change. A new analysis context makes earlier check historical even if the user reported a pass; explicit requalification needed. Passing one check does not prove universal correctness or AI causality. Missing support/environment/observed outcome remains incomplete/inconclusive, never manufactured verification.

## 6. Data security and serialization
| Data | Storage decision | Protection |
| --- | --- | --- |
| Password | Established password hash only | Credential-only selection, never client input/DTO/log; no custom password cryptography |
| Refresh credential | Digest only; one prior digest for detection | No raw token/log; active session/version/expiry authoritative |
| JWT/Gemini/app client/private-key secrets | Nonpersistent in ordinary collections | Existing server configuration/restricted secret mount; never user doc or evidence |
| GitHub user authorization secret | Optional authenticated-encryption envelope only after approval | Key outside DB and versioned rotation/expiry/revoke; absent policy -> no persistence, never plaintext fallback |
| Evidence/source/patch/test/check text | Minimum bounded necessary content, confidential classification | Owner+parent+current source access; no public URLs/list serialization; transport/at-rest capability verified on chosen host later |
| Raw AI response/prompt/hidden reasoning | Not persisted by default | Validate candidates in bounded memory; store only permitted structured user-facing explanation/output |
| Internal fingerprints/counters/purge/error state | Minimal bounded operational state | Hidden DTO fields; no secret/raw error values; finite retention |

NoSQL/operator injection: reject unknown/nested operator inputs, allowlist fields and operators internally, no arbitrary client $set/$where/pipeline/projection/sort. Reject mass assignment of ownerId/status/resolution/active/counter/credential/version and timestamps. Updates must validate complete relevant invariants; no save-hook-only reliance. Use restricted DB credentials/network/TLS, safely redacted failure codes and bounded connection/query times, not credentials in logs.

Lists never return raw Mongoose records. Select minimal DTOs; secret fields excluded by default and additionally stripped explicitly. Owner checks apply to aggregation/joins and downloads too. Avoid unbounded regex, offset scans, arrays/document growth or arbitrary populate paths. Data encryption at rest/backup controls remain host verification gates, not assumptions based on a free-tier label.

## 7. Lightweight schema/index evolution
- schemaVersion=1 initially for each collection and run.result schema; readers support only documented versions, not permissive arbitrary Mixed fallback.
- Backward-compatible optional field additions first: define validator/default/serialization change and tests, deploy tolerant known-version reader then writer. Meaning changes/removals get reviewed explicit migration; no spontaneous rewrite at model import.
- Maintain small reviewed migration scripts only when needed in an authorized Build task: fixed migration ID, dry-run counts without content, bounded batches/checkpoints, test DB rehearsal and safe rollback/restore plan. No migration platform dependency now.
- Unique index rollout checks normalization/duplicates first, resolves safely, creates named indexes explicitly and verifies definitions; app cannot claim uniqueness before index exists. No syncIndexes dropping production indexes at startup.
- Destructive content purge is not reversible migration; do not promise rollback restores deleted personal data. Restore policy must reapply deletion state and never resurrect erased content.
- Development seed data and immutable demo fixtures are synthetic, explicit opt-in and never run against real user data. Documentation examples are not executable seeds or valid credential fixtures.

## Outstanding approval/proof
DBP-01 topology is approved; actual connection/transactions/indexes/validators not tested. DBP-02..06 inventory/limits/session/token/privacy/retention choices remain proposed. Critical missing deployment capability/secret custody/data policy blocks affected Build/private-data release, not permission to relax guards. All tests in the next document are planned only; no DB operation performed here.

### Count-cap concurrency clarification
Caps based on totals across records (active sessions, connected repos, owned live cases) cannot rely on a snapshot count alone: concurrent inserts could both pass. The short transaction must also conditionally write-fence the same owning account/connection record before counting/inserting, so competitors conflict and re-evaluate; evidence uses the case's transactional byte/count counters. Finite caps are policy proposals, not provider limits. All aggregate byte/document caps need actual BSON-size calculation and Unicode boundary tests in implementation; no size/throughput benchmark is claimed now.
