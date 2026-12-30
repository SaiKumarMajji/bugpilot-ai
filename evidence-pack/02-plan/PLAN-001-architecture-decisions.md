# PLAN-001 — Architecture decision records

Stage 2 — Plan. These are **recommendations for review**, not approvals, implementations or verified service capabilities. The modular-monolith direction and security restrictions are user requirements; this record does not ask to change them. Significant concrete choices below require human approval before affected Build work. No detailed schemas/individual REST contracts are settled.

## ADR-001 — One modular monolith
- Context: approximately one month, zero spend, personal text-first workflow; R-017/019/021.
- Options: single modular backend; microservices; distributed workers/queue/vector search.
- Recommended decision: one Express/TypeScript process/deployment with feature modules and MongoDB; one React frontend. No Redis/Kubernetes/queue/vector database.
- Rationale: required architecture direction, smallest operational surface for current requirements.
- Trade-offs: single-instance availability/throughput and process-bound execution; not a horizontal-scaling guarantee.
- Risks: host restart/sleep and bounded capacity; actual service constraints unverified.
- Status: user-mandated direction; concrete realization PROPOSED.
- Human approval: review this realization; any later distributed infrastructure requires new evidence/approval.

## ADR-002 — Cohesive feature modules, not a module per output
- Context: empty existing module scaffolds include overlapping bug/root-cause/fix/test/evidence names; FR-INV-001..003 and provenance/deletion rules span them.
- Options: preserve every empty directory as a domain module; one undifferentiated service; consolidate by ownership/lifecycle.
- Recommended decision: four baseline modules users, auth, github and investigation; evidence/runs/findings/fixes/test drafts/verification/history inside investigation. Optional pure api-analyzer and isolated demo only if included.
- Rationale: one owner and context invalidate together; avoids reciprocal service/model imports.
- Trade-offs: investigation has multiple components, split meaningful files internally rather than new deployment/layer.
- Risks: oversized service if component seams ignored; imports auth -> users and investigation -> github must remain acyclic.
- Status: PROPOSED; no source folders moved/deleted.
- Human approval: module/folder realization; conditional modules remain unapproved for inclusion.

## ADR-003 — Typed centralized core/capability configuration
- Context: actual env values must remain secret; no template exists; preserve all 17 names; C-02/03/05/08.
- Options: scattered process.env; fail whole app whenever AI unavailable; typed core startup and explicit external capability groups.
- Recommended decision: one trusted env loader/Zod parser, immutable typed config, core DB/auth/origin failures stop startup; absent/invalid external group disables its feature visibly. Typed policy constants for limits initially.
- Rationale: safe startup and graceful provider-specific degradation without silent live success.
- Trade-offs: core readiness and feature availability need distinct tests; deployment promises must enforce required feature availability separately.
- Risks: partial config accidentally treated enabled, ambiguous booleans/durations, insecure development defaults.
- Status: PROPOSED; development PORT/origin defaults and production explicit mode are proposals only.
- Human approval: parsing/default/lifetime/limit policy and any additional callback/public-origin/token-protection/webhook variable. No env file edited.

## ADR-004 — Memory access token and protected refresh cookie
- Context: JWT secret contract, session revocation/concurrency requirements; R-003/007/026.
- Options: browser-persistent tokens; all-cookie auth; in-memory bearer access plus HttpOnly refresh cookie.
- Recommended decision: in-memory short-lived access JWT, protected host-only production refresh cookie, server-session-aware authorization and atomic refresh rotation. Exact CORS/origin/CSRF controls; same-origin/same-site browser deployment preferred.
- Rationale: avoid durable JS-readable credentials while retaining the existing token contract and immediate session revocation.
- Trade-offs: reload needs renewal; cross-tab refresh races/cookie deployment and lost-response recovery require deliberate handling/tests. HttpOnly does not solve XSS or CSRF alone.
- Risks: stale concurrent response clears winner cookie; reused token accepted; revocation falsely confirmed; incompatible unrelated-domain hosting.
- Status: PROPOSED; exact rotation/replay race policy, lifetimes/password/recovery/account policy OPEN.
- Human approval: browser/session/cookie/recovery design before auth implementation; acceptance EC-AUTH-06/07 and MVP-002/003 must hold. No cryptographic algorithm is invented.

## ADR-005 — Narrow adapters and deterministic core logic
- Context: GitHub and Gemini must be mockable and read-only/policy-gated; R-001/002/010/011/012/018.
- Options: provider calls in controllers; generic plugin/agent framework; small function-based typed adapters.
- Recommended decision: GitHub module owns user authorization, GitHub adapter owns protocol/token expiry; investigation owns data policy and result semantics, Gemini adapter owns candidate structured output/timeouts. Pure local deterministic comparison if included.
- Rationale: tests and authority remain explicit without vendor-framework overhead.
- Trade-offs: some REST glue; optional SDK choice may later reduce protocol maintenance, but no SDK installed now.
- Risks: treating app credentials as user authority, model output as trusted, or adapter JSON validity as source truth.
- Status: PROPOSED; provider privacy/token custody/revocation detail deferred to PLAN-004 and relevant gates.
- Human approval: adapter realization and any SDK/new credential configuration; alternate provider or paid tier not authorized.

## ADR-006 — Persisted logical runs, same-process bounded execution
- Context: long AI work, cancel/delete races, duplicate submissions/restarts; FR-INV-003/FR-SYS-001, R-015/019.
- Options: full synchronous HTTP request; durable queue/worker service; persisted operation with bounded in-process coordinator and status reads.
- Recommended decision: acknowledge only after guarded durable admission, execute in same process with bounded slots/deadline and no unlimited backlog; frontend bounded polling; restart reconciliation marks unfinished/unknown work rather than blindly replaying it.
- Rationale: keeps HTTP responsive and state inspectable with no extra service.
- Trade-offs: not guaranteed completion during host sleep, no exactly-once upstream charging, scaling requires new coordination design.
- Risks: crash between accept/send/save, stale result publication, admission budget reset and hidden duplicate sends.
- Status: PROPOSED; detailed states/indexes/contracts deferred; logical-run interpretation X-02 remains approval gate.
- Human approval: execution guarantee/retry/cancel/restart behavior and budgets before run engine implementation. No separate queue infrastructure approved.

## ADR-007 — Bounded text evidence in MongoDB; binary storage deferred
- Context: text-first baseline and derivative deletion/private-data concerns; FR-EVID-001/003/FR-DELETE-001, R-001/009/014/016.
- Options: embed unbounded case blobs; local hosted files; bounded owner-scoped MongoDB text/metadata with separate lifecycle needs.
- Recommended decision: MongoDB text/metadata and necessary provenance excerpts, no screenshot service in baseline. Separate binary storage from normal case documents only if later approved. Derived sensitive content follows deletion/access policy.
- Rationale: uses existing dependency/resource; avoids ephemeral disk and upload complexity.
- Trade-offs: text/output/history caps and coherent purge required; future binary store may be needed.
- Risks: unbounded document growth, retained deleted text in AI output, backup/provider erasure promises unsupported.
- Status: PROPOSED baseline storage direction; final schemas, retention/purge/disconnect and binary storage OPEN.
- Human approval: H-03 policy, allowed provider data, and any binary service inclusion; no schema finalized.

## ADR-008 — Existing backend test primitives, deterministic adapters
- Context: backend test script is placeholder; current Node/tsx/TypeScript present; R-017.
- Options: built-in Node tests/assert/native HTTP plus isolated test DB; new runner/HTTP packages; live-only provider tests.
- Recommended decision: backend starts with built-in runner and existing tooling after compatibility check, pure unit/service tests, real local app HTTP integration, controlled test DB and provider fakes. Opt-in future live non-sensitive smoke separate from default suite.
- Rationale: no additional backend runner is inherently required; deterministic no-cost checks can establish application boundaries.
- Trade-offs: controlled DB provisioning/cleanup needed; not every test can fake persistence. Frontend automated tooling still needs separate approved choice.
- Risks: mock success mistaken for actual database/provider verification, accidental production DB use, TS/test scope incompatibility.
- Status: PROPOSED; no test config/package/test files created and no tests run.
- Human approval: pinned runtime/test command/type scope and frontend tool choice before changes; any package additions require authorization.

## ADR-009 — Safe HTTP/error/observability boundary
- Context: consistent responses required without endpoint finalization; logs can leak evidence/callback credentials; R-005/006/013.
- Options: raw library/provider errors; elaborate transport framework; one small safe app error plus response helpers/central middleware.
- Recommended decision: stable safe error codes/status principles, data/error envelope with request correlation; route-label-only allowlisted logs; health/redirect/content exceptions documented later.
- Rationale: reliable user feedback and testable failures using existing Express/morgan/tools.
- Trade-offs: maintain a small explicit mapper and safe diagnostics policy, not arbitrary error passthrough.
- Risks: secrets in error messages/original URL/query/log stack, incorrect retry classification and double serialization.
- Status: PROPOSED; example codes/envelope not final individual contracts.
- Human approval: review cross-cutting response/log policy before foundation; no new logging dependency proposed.

## Decision dependencies and unresolved gates
ADR-003/004/005 depend on C-02/03/05 token/origin/data policies; ADR-006/007 on C-04 lifecycle/retention; all deployment claims on C-06..09. These are proposals to resolve conditions, not evidence they are resolved. No new explicit approval beyond this planning request is recorded. Detailed API/database/auth/integration plans proceed only under their separately authorized tasks; PLAN-002 is not started automatically.
