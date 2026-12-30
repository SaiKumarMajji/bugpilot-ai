# PLAN-002 — Indexing and query strategy

Stage 2 — Plan. **Declarative proposed indexes only; none created/explained/benchmarked.** Each collection has its normal unique _id index (ObjectId except execution_controls string singleton). Indexes below support actual planned access paths; exact deployment support and space must be verified later. No automatic production index synchronization/drop from app startup.

## Index catalog
Ordered key notation is a specification, not an executed command. A=ascending (1), D=descending (-1). TTL absent unless explicitly stated. Optional indexes wait for inclusion/policy and actual query evidence.

| ID / collection | Ordered keys | Type / unique | Partial filter | TTL | Supported query | Trade-off / relevance |
| --- | --- | --- | --- | --- | --- | --- |
| IX-01 users | {emailNormalized:1} | B-tree, unique | none | none | Internal exact normalized login/registration lookup | Enforces identity race; whole account email policy must be consistent; no regex login |
| IX-02 auth_sessions | {ownerId:1,status:1,createdAt:-1,_id:-1} | compound, nonunique | none | none | Own active/session cleanup/revocation list | Owner/status equality then deterministic sort; expiry still checked in code |
| IX-03 auth_sessions | {purgeAt:1} | TTL, nonunique | none | expireAfterSeconds:0 | Background removal after absolute Date | Single field; delayed cleanup, not session auth or cascade |
| IX-04 auth_sessions | {refreshHash:1} | B-tree, unique | none (required string) | none | Digest uniqueness defense; normal refresh finds session by verified session ID then compares hash | Hash secret/internal; no raw token lookup or previous-hash acceptance |
| IX-05 github_connections | {ownerId:1} | B-tree, unique | none | none | One link/account and bounded installation snapshot scan | Do not add multikey uniqueness pretending to catch duplicate IDs in one array |
| IX-06 connected_repositories | {ownerId:1,githubRepoId:1} | compound, unique | none | none | Deduplicate owner/repo across rename/disconnect/reconnect | Stable external ID, not fullName identity |
| IX-07 connected_repositories | {ownerId:1,status:1,createdAt:-1,_id:-1} | compound, nonunique | none | none | Connected repo picker/list | Equality owner/status; capped account list handles connection/install subset cheaply |
| IX-08 investigations | {ownerId:1,createdAt:-1,_id:-1} | compound, nonunique | {deletionState:live} | none | Own live history, date range and stable cursor | Query must include live filter; no private payload in list projection |
| IX-09 investigations | {ownerId:1,status:1,createdAt:-1,_id:-1} | compound, nonunique | {deletionState:live} | none | Optional own open/resolved filter + date cursor | Conditional Should filter index; extra write/storage cost, create only if used |
| IX-10 investigations | {ownerId:1,createKeyHash:1} | compound, unique | none | none | Idempotent create/retry and purged tombstone lookup | All deletion states included; no indefinite guarantee after tombstone expiry |
| IX-11 investigations | {deletionState:1,deletionRequestedAt:1,_id:1} | compound, nonunique | {deletionState:pending} | none | Internal bounded pending purge sweeper | Operational query only, never a public cross-user list |
| IX-12 evidence | {ownerId:1,investigationId:1,createdAt:-1,_id:-1} | compound, nonunique | none | none | Own evidence, bounded duplicate candidate scan, case purge | <=10 live proposed; no hash index justified just to compare 10 items |
| IX-13 investigation_runs | {ownerId:1,investigationId:1,attemptNumber:-1} | compound, unique | none | none | Attempt allocation uniqueness, bounded case run history and purge | One index serves equality prefix and attempt order; attempt number only within same case |
| IX-14 investigation_runs | {ownerId:1,investigationId:1,idempotencyKeyHash:1} | compound, unique | none | none | Same logical run retry lookup | Same key/different fingerprint is conflict, not second execution |
| IX-15 investigation_runs | {investigationId:1} | partial unique | {active:true} | none | One accepted/running attempt/case | active bool matches status; all transitions transactional; ownership still separately checked |
| IX-16 investigation_runs | {ownerId:1} | partial unique | {active:true} | none | Proposed one active run/account across cases | Requires approval of account cap=1; cannot silently raise cap without redesigning this constraint |
| IX-17 investigation_runs | {active:1,updatedAt:1,_id:1} | compound, nonunique | {active:true} | none | Startup interrupted-run scan and bounded maintenance | Internal only; no automatic re-dispatch of unknown upstream work |
| IX-18 verification_records | {ownerId:1,investigationId:1,createdAt:-1,_id:-1} | compound, nonunique | none | none | Own append-only verification history/relevance scan | Capped proposed history; immutable createdAt stabilizes cursor |
| IX-19 verification_records | {ownerId:1,investigationId:1,idempotencyKeyHash:1} | compound, unique | none | none | Duplicate check submit prevention | No overwriting previous outcomes |
| IX-20 verification_records | {ownerId:1,investigationId:1,supersedesId:1} | partial unique | {supersedesId:{$type:objectId}} | none | One successor per corrected check, no forks | Null root records excluded; cycles still application validation |
| IX-21 investigations | {deletionState:1,tombstoneUntil:1,_id:1} | compound, nonunique | {deletionState:purged} | none | Internal explicit expiry of noncontent create-dedupe tombstones | Not TTL: preserves coordinated policy, bounded tombstone window |
| IX-22 investigations | {retentionExpiresAt:1,_id:1} | compound, nonunique | {deletionState:live,retentionExpiresAt:{$type:date}} | none | Optional approved inactivity-retention sweep | Do not enable until retention policy approved; query includes matching filter |
| IX-23 users | {status:1,deletionRequestedAt:1,_id:1} | compound, nonunique | {status:deleting} | none | Optional approved account erasure sweeper | Account-deletion policy/flow not automatically included by index design |

execution_controls has only _id lookup. No text/graph/vector/geospatial/index-every-field policy. No index on full source, model text, patch, notes or sensitive raw values. Secondary owner indexes do not authorize public resource listing.

Official docs checked 2026-12-29: [partial indexes](https://www.mongodb.com/docs/manual/core/index-partial/) explain filter/query compatibility and unique filtering; [TTL indexes](https://www.mongodb.com/docs/manual/core/index-ttl/) explain single-field expiration and asynchronous cleanup. This is documentation validation, not observed index use/latency. [Mongoose validation](https://mongoosejs.com/docs/validation.html) distinguishes unique indexes from validators; duplicate-key handling is required after actual indexes exist.

## Query patterns and projections
| Use case | Safe predicate / projection design | Relevant index |
| --- | --- | --- |
| Login | Exact server-normalized email; select passwordHash only for credential verification, never serialize it | IX-01 |
| Session authentication/refresh | _id from verified token, ownerId/status/authVersion and strict now<expiresAt/refreshExpiresAt checks; compare internal digest, no client-selected owner | _id, IX-04 optional uniqueness defense |
| Installation choice | Own connection by ownerId, bounded 20-item local scan plus fresh authorized provider check; no app-wide installation query as authority | IX-05 |
| Repo picker | ownerId actor + connected status, optional validated own connection/install subfilter; safe name/branch/visibility DTO | IX-07, IX-06 exact ID |
| History/date range | ownerId actor + deletionState live; immutable createdAt/_id cursor; minimal title/status/time, authorized current result summary only | IX-08 |
| Status filter | Same ownership/live predicate + status open/resolved, bounded createdAt range; workflowStage is derived and not an invented stored enum index | IX-09 if feature used |
| Dashboard | Reuse own bounded history/list or owner-scoped small aggregate by status; no cross-user global product analytics | IX-08/09; no new collection |
| Evidence/detail/download | Parent _id+owner/live and child _id+ownerId+investigationId+live; current repo check for source-derived content | _id plus IX-12 for lists |
| Runs/status | First owned live case then matching run _id/owner/case; history ordered attemptNumber descending | _id, IX-13/14 |
| Verification | Owned live case, bounded owner/case history; resolve only relevant complete supported check | IX-18/19/20 |
| Duplicate input | Exact operation key + canonical payload fingerprint; identical content with NEW key may be intentional | IX-10/14/19 |
| Internal purge/recovery | Trusted coordinator only; bounded batches, use parent owner for children and recorded deletion barriers | IX-11/17/21/22/23, child owner/case prefixes |

No automatic populate/lookup from arbitrary user-supplied references. Bounded batched enrichment validates same-owner parent/run links and strips secrets; a missing/corrupt foreign child is unavailable, never a fallback to global _id lookup. Server allowlists returned fields; never return full run source/input automatically in list views.

## Stable pagination
Propose default 20, maximum 50 records/page (approval pending). Histories sort createdAt descending then _id descending. Cursor contains only validated last createdAt/_id and filter identity; <=512 chars proposed, not an authorization credential. Next page: own/live/filter predicate AND (createdAt earlier OR equal createdAt with smaller _id). Limit n+1 for hasMore, no offset/skip over unlimited history and no automatic expensive total count.

Attempt history may use immutable attemptNumber descending with same-owner case scope and unique IX-13. Cursor does not supply ownerId, raw Mongo query/sort fields or arbitrary operators. Tampering cannot escape actor scope. CreatedAt ranges use bounded validated UTC dates. Updating titles/results does not reorder creation history; concurrent creation/deletion may change the live dataset, so no false snapshot-complete guarantee across pages. Equal timestamps and gaps/deletion are planned tests.

Metadata search remains Should and not a generic raw regex endpoint. Baseline list/status/date browsing needs no search index. If approved search is needed, add a bounded owner-scoped strategy after query evidence; no scanning all private source/log fields or accepting user regex/update expressions. Do not silently add fields/indexes outside the schema design.

## Creation, evolution and verification
Index build is an explicit reviewed deployment step, not eager syncIndexes/drop at boot. Verify existing data/canonicalization/duplicates before unique creation; safe named duplicate-key errors, no sensitive value echo. Wait for actual indexes in isolated integration tests before testing races; Mongoose unique annotation alone proves nothing. Partial active flags are validated and only mutated by guarded transactions; query paths must include relevant filter to rely on partial index.

Later verification: inspect actual definitions, explain representative owned list/history/recovery queries, record data cardinality/document/index sizes and latency under an approved fixture load. Do not turn this plan into a claim of covered query/no COLLSCAN or measured p95. Revisit extra indexes only from actual query needs; zero-budget index/storage overhead matters. No live database or performance test performed.

Applicable optional view requirements: FR-HIST-002 and FR-DASH-001 reuse scoped history/query indexes. FR-VIS-001 is a computed relationship view over validated run items, not a graph collection/index. FR-UI-001 is a frontend/accessibility concern with bounded safe DTOs; no database-only feature can satisfy it.

