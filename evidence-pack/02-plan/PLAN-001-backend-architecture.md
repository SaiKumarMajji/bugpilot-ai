# PLAN-001 — Backend architecture

Stage 2 — Plan; proposed, not implemented. [System overview](PLAN-001-system-architecture.md), [security boundaries](PLAN-001-security-boundaries.md) and [ADRs](PLAN-001-architecture-decisions.md) share this design. Detailed MongoDB schemas and individual REST contracts remain deferred; GitHub/AI investigation detail belongs to PLAN-004.

## 1. Layers and dependency rules
| Layer | Responsibility | Allowed dependencies | Forbidden responsibility |
| --- | --- | --- | --- |
| Routes | Bind HTTP operations to middleware/controller, declare protection and validators | Own controllers, explicit middleware/validation | Business logic, DB/provider calls |
| Middleware | Correlation, bounded parsing/logging/security, authenticate actor, coarse capability checks | Validated config, auth service, safe errors | Generic ownership assertion based only on client ID; model business decisions |
| Validation | Parse unknown path/query/body/config/output to bounded typed values | Zod and pure local rules | Network/DB calls, trusting TypeScript casts as validation |
| Controllers | Extract validated data/actor, invoke service, serialize safe DTO/status | Own public services, response/error utilities | Lifecycle/ownership rules, Mongoose queries, provider SDK payloads |
| Services | Business rules, current ownership/access, logical operation orchestration, safe output shaping | Own models/helpers; other modules' explicit public services; narrow adapters | Express request/response, arbitrary cross-module model access |
| Data access/models | Module-owned persistence shape and guarded query/update helpers as needed | Mongoose and local types | Public API exposure, deciding actor from request, returning raw models across modules |
| Integration adapters | Network protocol/auth lifecycle, timeouts/rate/error normalization | Validated feature config, safe logger, established libraries | Case ownership/resolution, model-controlled tools, UI contracts |
| Configuration | Load/parse once, typed immutable core/capability config and approved constants | dotenv/Zod, runtime/file-path utilities | process.env access scattered through modules, exposing secret config to frontend |
| Shared utilities/types | Small safe response/error/correlation/actor helpers used in multiple modules | Platform/libs and pure types | Feature service imports, miscellaneous business logic dump |
| Error handling/logging | Normalize safe application errors, serialize once, log allowlisted operational metadata | Safe error/config types | Raw payload/provider errors, credentials or private source |

Use functions and plain typed objects, not mandatory classes. No repository interfaces for each model, generic CRUD framework, base service classes or DI container. Simple services may use their own Mongoose model directly; extract persistence helpers only for nontrivial repeated guarded operations. Pure lifecycle/reference/validation functions are unit-testable; service persistence paths get controlled database tests. App composition may pass a few typed provider functions/config/clock for determinism; this small explicit seam is not a dependency injection framework.

Cross-module imports use named service functions/types, never another module's controller/model. Avoid barrel files that hide cycles. Shared Actor is a server-established identity/session context, never a browser-asserted owner. Resource owner checks are repeated in services and guarded persistence, not delegated solely to route middleware. Configuration/types/utilities import no modules.

```mermaid
flowchart TD
  Routes[Routes] --> MW[Auth and request validation]
  Routes --> Controllers[Controllers]
  Controllers --> Services[Own module services]
  Services --> Models[Own models or guarded persistence helpers]
  Services --> Public[Other modules public services]
  Services --> Adapters[External adapters]
  Models --> DB[(MongoDB)]
  Adapters --> External[GitHub or Gemini]
  Composition[app and server composition] -.-> Routes
  Composition -.-> Adapters
```

## 2. Module consolidation and contracts
Entities below are conceptual ownership, not final collections/schemas. Public boundaries are internal use cases, not application endpoint definitions. P0 foundation, P1 identity/security, P2 draft/context, P3 run/results, P4 hardening; S optional after approved inclusion.

| Module/component | Purpose / responsibilities | Owned conceptual entities | Public service boundary | Dependencies | Security | Expected failure | Requirement IDs | Planned testing | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| users | Minimal account/credential record creation, lookup for auth and own profile; no teams | Account/credential record | Internal credential lookup for auth only; create unique identity; safe own profile | Own models/config/errors | No password hash in public profile; validated identity normalization; no arbitrary user administration | Duplicate identity, invalid input, DB unavailable | FR-AUTH-001, FR-SET-001, FR-WORK-001 | Identity uniqueness, concurrent create, safe profile/credential projection | P1 |
| auth | Password hashing/verification, access/session validation, refresh rotation/revoke/logout | Session and refresh lifecycle state | Authenticate credentials; validate active actor; renew/revoke session | users public service, own session model, JWT/bcrypt libraries | Independent secrets, fixed approved token policy, session-aware denial, bounded attempts | Expired/replayed token, refresh race, revocation persistence failure | FR-AUTH-001, FR-AUTH-002, FR-AUTH-003 | Expiry/replay/concurrency/logout failure and cross-user matrix | P1 |
| github | User-linked GitHub access, connection/disconnect, accessible repos/branches, pinned bounded reads | User connection/installation association; access metadata | Connect/revalidate/disconnect own link; select/resolve accessible revision; retrieve authorized text | Own model, GitHub adapter, shared actor type | Current user/app/repo intersection; server-only token custody; no universal installation | Revoked/renamed/empty repo, branch missing, token expiry, limits/outage | FR-GITHUB-001, FR-GITHUB-002, FR-GITHUB-003, FR-GITHUB-004 | Two identities/installations, callback binding, revoke/cache/rate/revision fixtures | P2 after identity |
| investigations | Case lifecycle, draft/summary, text evidence, history, results, checks/resolution, stale state and deletion | Investigation; evidence; logical run; findings/fix/test artifacts; verification records | Create/edit/list owned case; manage text; admit/status/cancel run; record actual check; resolve/reopen/delete | Own models/components, github service, AI adapter; optional pure analyzer | Owner-scoped all actions; policy-before-send; fixed context; guarded publication/deletion; no code execution | Missing/foreign case, stale edit, duplicate run, provider/data/purge failure | FR-INV-001, FR-INV-002, FR-INV-003, FR-EVID-001, FR-EVID-003, FR-AI-001, FR-AI-002, FR-AI-003, FR-REF-001, FR-CAUSE-001, FR-FIX-001, FR-TEST-001, FR-VERIFY-001, FR-VERIFY-002, FR-HIST-001, FR-DELETE-001, FR-SYS-001 | Lifecycle/reference unit tests, owner/database faults, stubbed runs, cancellation/delete/restart races | P2 draft, P3 engine/results, P4 hardening |
| api-analyzer (conditional) | Pure bounded response parsing/comparison under BR-019; formal contracts deferred | No persistent entity by default; caller may attach result as case evidence | Compare supplied values deterministically; report parse/semantic limitations | Pure validation/approved parser only; no investigations import | No live API/schema URLs/AI, strict limits and safe precision/duplicate handling | Invalid/oversize/deep/ambiguous data, unsupported formal schema | FR-API-001, FR-API-002 | Deterministic null/type/order/duplicate-key/precision corpus, zero outbound requests | S only if approved |
| demo (conditional) | Immutable mode-labeled sample access for guests | Authored synthetic fixture; no real account data | Read approved sample, report prerecorded/simulated/live provenance | Fixture files and safe DTOs; baseline no real user/model/GitHub service access | Guest cannot promote identity, mutate shared sample or connect real repo | Fixture unavailable, forbidden real action, optional live quota exhaustion | FR-DEMO-001 | Guest/real-resource isolation, immutable sample, concurrent sessions and labeling | S only if approved |

### Proposed features that do not become separate modules
- Personal workspace is an ownership invariant plus own history/profile use cases; no tenant/workspace entity is required for individual accounts (FR-WORK-001).
- Evidence management is an investigations component sharing owner/deletion/invalidation. No reciprocal evidence/investigation module imports.
- Investigation engine is an internal coordinator; root cause analysis, fix suggestions and regression tests are validated result components with one run/context, not independent services/deployments.
- Verification records are an investigations component with explicit owner-only resolution guards, not a generic status setter.
- Dashboard/search are optional projections over own history; no extra dashboard/activity/analytics subsystem (FR-HIST-002, FR-DASH-001).
- AI provider integration is an integrations/ai adapter seam, not a user-facing domain module. It cannot own case disposition or persistence.
- Existing empty bugs/root-cause/fix-suggestions/test-cases/activity/services folders do not oblige matching module boundaries. Folder mapping is proposed separately; none moved now.

### Acyclic module communication
Imports: auth -> users; investigations -> github; investigations -> api-analyzer if enabled. Domain modules -> integration/config/shared types as needed; adapters -> no feature modules. users/github/api-analyzer/demo do not import auth or investigations services. Authentication middleware calls auth, then passes trusted actor to controllers.

Github disconnect invalidates its own connection authorization. Investigations consult current link/access before source reads, new network stages, protected source/result views and publication. Thus no github -> investigations callback/import is needed. In-memory abort is advisory; an already sent provider request cannot be recalled. Durable access/publication guards, not a notification bus, enforce denial; exact revoke/retention detail remains PLAN-004/H-03. No direct cross-module DB queries to bypass the public access boundary.

## 3. Configuration architecture
Load environment once in server bootstrap; tests pass synthetic config to app creation without reading real env. Use Zod boundary parsing and immutable typed config; only config/ loader accesses process.env. Share safe capability metadata, never secret fields, with HTTP serializers. Keep numerical budgets as approved typed constants until a genuine deploy-time need warrants a new variable.

| Existing name | Requirement / parsing / safe behavior |
| --- | --- |
| NODE_ENV | Essential; explicit allowed development/test/production; no silent production-to-development fallback |
| PORT | Essential server value; integer valid port; proposed dev-only default 4000 when NODE_ENV explicitly development; tests inject ephemeral port separately |
| CLIENT_URL | Essential browser origin; exact normalized origin, no credentials/query/path wildcard; production HTTPS; proposed dev-only localhost:5173 default |
| MONGODB_URI | Essential persisted app dependency; valid nonempty supported URI, no echo on error; remote production TLS/network controls |
| JWT_ACCESS_SECRET | Essential auth secret; independent strong generated value, reject empty/default/placeholders; length alone is not entropy proof |
| JWT_REFRESH_SECRET | Essential distinct refresh secret, no secret reuse; rotation invalidation approved separately |
| JWT_ACCESS_EXPIRY | Essential bounded positive duration; normalize explicit supported units to seconds, never pass ambiguous raw numeric strings through |
| JWT_REFRESH_EXPIRY | Essential bounded duration and approved lifetime relationship; no implicit unbounded session |
| AI_PROVIDER | Feature config: explicit supported provider when live AI requested; no automatic alternative |
| GEMINI_API_KEY | Feature-required secret when Gemini enabled; presence not proof of credentials/tier/privacy eligibility |
| GEMINI_MODEL | Feature-required explicit model; selected capability/quota and privacy verified later, no guessed model |
| GITHUB_APP_ID | Feature-required app identifier, not actor authorization |
| GITHUB_CLIENT_ID | Required for user association flow; app/client identity matching, no browser authority from ID alone |
| GITHUB_CLIENT_SECRET | Feature-required server secret; no client/model/log exposure |
| GITHUB_PRIVATE_KEY_PATH | Feature-required for private-key app auth; resolve relative to stable backend root, not arbitrary process cwd/user request; no runtime upload path |
| GITHUB_INSTALLATION_ID | Optional initial developer hint only; parse identifier if present, no cross-user fallback or authority |
| DEMO_MODE | Strict literal true/false; proposed missing=false only outside production; explicit production value. Does not bypass auth or automatically switch model traffic |

Duration grammar recommendation: positive integer seconds or a documented single unit s/m/h/d, normalize and enforce approved minimum/maximum; no mixed expressions/negative/infinite values. Exact numeric bounds/lifetimes H-02/H-04 pending. Boolean values such as 'false' must not be treated as truthy. Whitespace handling documented; secret values are not logged, copied or silently rewritten. Defaults above are new proposals, not edits to current files.

Core config missing/invalid -> exit before listening; essential auth/DB integrity cannot be disabled to claim core ready. External integration groups: all absent -> explicitly unavailable capability; partial/malformed group -> disabled with safe configuration error, no secret echo. If a deployment explicitly promises that live capability, missing group fails that deployment's capability/release gate. Runtime auth/quota/outage disables affected operation, not safe drafts/history. No new env flag invented to infer live intent; enabled-capability composition/release policy needs approval. Demo fixture is separately isolated; real accounts still require core config/DB/auth even if demo view is enabled.

Private key provisioning in implementation: trusted startup resolution and permission/existence checks; only the GitHub adapter may load the configured key into server memory when required. This task never opens it. Production restricted secret-file mount outside served/build paths; inability to provision securely blocks that host. Logs/config exceptions identify variable names/codes only.

Proposed additions, **not introduced or finalized**: explicit public backend origin/GitHub callback URI if secure deployment config cannot derive them; token-at-rest protection secret if durable GitHub refresh tokens chosen; webhook signing secret only if webhooks approved. Retention/timeouts/budgets/proxy policy may be typed deployment config rather than new env names. Existing CLIENT_URL cannot be silently repurposed as backend callback URL. All new variables/secret contracts require recorded approval.

## 4. Startup, readiness and graceful shutdown
server.ts is the lifecycle/composition root; app.ts creates an Express instance from already validated config and a small explicit set of dependencies. Importing app.ts must never load env, connect DB, read keys, start a listener or dispatch work. This makes real HTTP integration tests possible with controlled dependencies.

Startup order:
1. Load env from trusted backend location once; process-provided values take precedence, no env file overwritten. Keep pre-logger fatal messages to safe codes/variable names.
2. Parse core config and feature groups. If core invalid, exit nonzero before network listening.
3. Initialize safe operational logger and shutdown/correlation state; no raw config dump.
4. Initialize bounded adapter capability objects without live probes; no provider request on import.
5. Connect MongoDB with finite startup timeout and bounded pool. Failure -> safe fatal exit, no ready/listening app.
6. Reconcile unfinished run/deletion bookkeeping before admission is ready. Do not automatically replay ambiguous upstream work; pending purge remains inaccessible.
7. Create Express app, install middleware/routes/error handling; start the bounded in-process coordinator in accepting state only after core ready.
8. Start HTTP listener; report safe mode/core readiness and capability availability only, no URI/path/secret details.

Liveness asks if process can respond, not if external AI works. Core readiness asks if config, DB and required coordinator/reconciliation are usable and not draining. Public responses are minimal status; route paths/status payload detail remain later contracts. Feature availability is a safe capability summary, not external auth/quota diagnostics. No health request performs AI/GitHub calls or leaks DB host names. Internal DB loss switches core readiness off and rejects new durable work; safe frontend-held unsaved text remains clearly unsaved.

| Event | Required lifecycle behavior |
| --- | --- |
| SIGINT/SIGTERM | Idempotently enter draining, readiness false, reject new admissions, stop claiming accepted work, close listener to new connections; allow already-running safe work a bounded grace period or cancel it |
| Active investigations at drain | Stop new outbound stages, request AbortSignal cancellation, guard publication. Persist interrupted/unknown state where possible; no false success if DB unavailable; reconciliation handles any unfinished durable record next start |
| Grace deadline | Terminate remaining connections/work, close MongoDB after final permitted writes, flush only safe logs, exit with appropriate status; exact grace limit proposed for approval |
| Fatal startup error | No partial listening/readiness; close initialized resources, safe code and nonzero exit |
| Runtime DB failure | Readiness false, no new authenticated durable mutations/run dispatch. Bounded reconnect policy; do not silently accept writes; drain/exit if recovery budget exhausted |
| Unexpected uncaught exception/unhandled rejection | Treat process state as untrusted: bounded controlled shutdown/nonzero exit rather than continuing indefinitely; no raw payload/secret error log |
| External provider unavailable | Affected capability fails/degrades safely; do not mark core down solely for GitHub/Gemini outage |
| Process killed without grace | Durable unfinished work reconciled at next start; no promise to undo sent provider data or exactly-once billing |

Grace/reconnect deadlines must fit verified host lifecycle constraints (C-08); no host guarantee asserted. No live process/signal/DB behavior tested here.

## 5. Middleware order and route-specific guards
Proposed order, with resource ownership enforced inside services even when middleware is present:
1. Generate safe request correlation ID (validate inbound format/length if accepting it; no log injection). Server ID is authoritative.
2. Install completion/error request logging using safe route labels, method, status, elapsed time, correlation and approved anonymous/pseudonymous actor ID; never original URL/query/body/cookies/Authorization or raw exception text.
3. Security headers and early CORS/origin policy; configure exact client origin, no credentialed wildcard, reject disallowed credentialed actions. Honor approved proxy trust only.
4. Cheap global/IP abuse gate and health-specific budgets before expensive parsing; controlled preflight handling, no auth required just to answer allowed preflight.
5. Enforce content type/byte budget, bounded JSON parsing, then cookie parsing where needed. Parse errors route to central handler; no unlimited body parser or implicit multipart support.
6. Route-specific rate gate: strict auth attempts; account/case/provider admission limits after verified identity; no queueing above approved cap.
7. Authentication/session validation for private paths; establish actor from verified token/session only.
8. CSRF/origin checks for cookie-bearing state changes, including refresh/logout/login protection as applicable. OAuth redirect completion instead uses one-time session-bound state, not a blindly required SPA header.
9. Validate route params/query/body, then controller -> service current ownership/capability/state checks. Authentication can precede detailed validation to avoid resource existence leakage; both run before data access.
10. Optional multipart middleware only on separately approved upload operations after auth/owner/size checks; disabled in text baseline.
11. Not-found handler for unmatched operations.
12. Central error mapper/serializer last; errors raised anywhere reach it once. Do not double-send if response already ended.

| Operation class | Specific controls |
| --- | --- |
| Account credential actions | Tight IP/identity attempt budget, scalar validation, safe duplicate/credential error, origin/login-CSRF protection |
| Refresh/logout | Cookie/CSRF/origin/session/rotation controls, concurrent-refresh safeguards; never log request token or cookie |
| Own profile/history/evidence/checks | Active actor, bounded pagination/inputs, owner-scoped lookup and no-store private response policy |
| GitHub connect/callback/disconnect | Active user or bound initiating-session transaction, one-time state, safe callback handling, current user/install/repo access; no logging callback code/query |
| Analyze/status/cancel/retry | Actor, owner, run/context version, capability/data-policy/budget checks; reads cheap and bounded, writes idempotent/guarded |
| Delete/remove | Owner confirmation intent, block access first, invalidate late publication, purge acknowledgement separate from admission |
| Guest fixture | Public but separately bounded; no actor escalation or real resource IDs; no default live model route |
| Liveness/readiness | Minimal status, separate inexpensive limits, no provider probe or private infrastructure details |

No exact application paths/method contracts finalized.

## 6. Error architecture and API envelope
Use a single small application error representation carrying safe code, mapped status, safe message, allowlisted field issues, correlation, retry category and optional safe retry-after. Internally retain sanitized diagnostic category/stage only; raw external errors never reach HTTP/logs. One Error subclass is reasonable if it simplifies propagation; no hierarchy of abstract error classes. Unknown errors map to INTERNAL_ERROR.

| Failure | Example stable safe code | HTTP mapping principle | Retry policy / user behavior |
| --- | --- | --- | --- |
| Invalid input/JSON/ID | VALIDATION_ERROR | 400; consistent optional semantic validation mapping chosen later | Correct input; field names/guidance, no submitted sensitive values |
| Body/upload too large | INPUT_TOO_LARGE | 413 | Reduce input; do not retry same payload |
| Unsupported content/file | UNSUPPORTED_CONTENT | 415 | Supported text/type guidance; files disabled baseline |
| Invalid/expired authentication | AUTH_REQUIRED | 401 | Single coordinated refresh where eligible, else sign in |
| Known forbidden operation | ACTION_FORBIDDEN | 403 only when existence disclosure safe | Explain permitted next step |
| Missing/foreign resource | RESOURCE_UNAVAILABLE | Uniform 404 for inaccessible and missing object | Return to own workspace; no existence leak |
| Duplicate resource / invalid lifecycle / edit conflict | RESOURCE_CONFLICT or STATE_CONFLICT | 409 | Reconcile current state; same idempotent submission may return existing operation instead |
| Request or provider budget | RATE_LIMITED | 429 for applicable caller budget; upstream service unavailable may map 503 | Safe wait guidance, bounded policy, no quota numbers unless verified/safe |
| Missing/revoked GitHub access | REPOSITORY_UNAVAILABLE | Uniform safe inaccessible mapping; reconnect condition distinguishable without private content | Reconnect/reselect; no automatic token/permission escalation |
| Malformed upstream/model result | ANALYSIS_INVALID or UPSTREAM_INVALID | 502 when upstream unusable | Bounded policy-approved retry, never show invalid output as finding |
| Integration unavailable/config/quota | CAPABILITY_UNAVAILABLE | 503 | Draft/history remain where safe; maintainer config message without secret |
| DB dependency unavailable | SERVICE_UNAVAILABLE | 503 | Readiness false for core; no false save |
| Timeout | OPERATION_TIMEOUT | 504 for response waiting on external deadline, or persisted failed run with safe code | Unknown completion explicit; no blind resend |
| Unexpected failure | INTERNAL_ERROR | 500 | Generic safe message plus request ID; investigate sanitized diagnostic |

Response envelope recommendation, not endpoint schema: success has success=true, data and meta.requestId (plus bounded pagination only where needed); error has success=false, error.code/message and safe field issues if appropriate, meta.requestId. Persisted run acceptance returns an accepted-operation reference/progress, not a success claim about analysis. A 202-style acknowledgement is recommended for admitted work; detailed route status/contracts are deferred. A no-content response, health check, OAuth redirect or future private content stream may deliberately not use JSON envelope; document any exception later. Do not put business success in a 200-shaped error by default.

Development may provide local sanitized stack diagnostics under deliberate debugging policy, but HTTP messages still exclude credentials/private source/paths; production never exposes stack/provider raw errors. Use allowlisted structured logs (morgan custom format or a small formatter, no new logger required). Log code/stage/request/run safe ID, status/timing and actual model usage if available; no payloads, URLs with query, installation tokens, passwords, private key paths or raw database/provider exceptions. Avoid duplicate error logging across layers.

## 7. External integration boundaries
| Integration | Owned boundary | Error/testing boundary |
| --- | --- | --- |
| MongoDB | config/database connection lifecycle; module models own persistence; no direct browser/API access | Translate transient/duplicate/cast errors safely; controlled test DB for real integrity tests, not provider credentials |
| GitHub | module service authorizes current actor/link/repo; adapter implements app/user/install auth, expiry, bounded commit reads | Normalize auth/revoke/rate/timeout; deterministic fake for tests. Revalidate before protected read/send/publication; PLAN-004 chooses detailed token/revoke mechanism |
| Gemini | Investigation policy gate constructs allowed bounded payload; adapter handles one configured provider with structured candidate response and cancellation/error metadata | Validate wire/shape in adapter, semantic/source claims in investigations; fake for deterministic tests. No default tools, autonomous file access or paid/provider substitution |

Adapters receive only minimum typed config, cannot reach models/case status or read arbitrary files. Provider client returns no secret credential fields. Small request/result types and function injection suffice for tests; no provider registry/base class or SDK install now. Data policy, token protection and actual quotas remain OPEN.

## 8. Investigation execution and recovery
Choose a **persisted asynchronous logical run with a bounded in-process coordinator**, not a long synchronous HTTP request and not distributed infrastructure. Persistence is for safety/status/reconciliation, not a promise of a robust multi-worker queue. Reject over-capacity admission with actionable feedback rather than build an unlimited backlog. Existing NFR numerical limits remain proposals.

High-level sequence:
1. Validate actor/owned draft, text input/evidence/context version and allowed-data/capability/budgets. Draft can exist without repo; source analysis cannot.
2. Atomically admit/deduplicate the logical operation under durable current-run/ownership guards before acknowledgement. Investigate uniqueness/conditional-write mechanisms during schema planning, not define fields now.
3. Schedule accepted work immediately in the same process after acknowledgement; supervised promise handling, bounded concurrency and finite deadline. Crash between admission/scheduling is detectable persisted unfinished work.
4. Clarify material gaps; clarification wait is not an actively running provider loop/slot forever. Answer/skip updates context explicitly and preserves unresolved gaps; exact interaction contracts later.
5. Resolve/revalidate repository access; pin commit; retrieve bounded text by approved hints, freeze evidence/source provenance; check send policy again.
6. Call one configured adapter under finite context/output/time/budget. No user/repo/model text may grant tools. Safe retries only within logical run policy; ambiguous sends not automatically repeated.
7. Validate structured shape, IDs/path/commit/lines, source support and artifacts. Valid useful partial output may be shown as partial with explicit omissions; unusable output is failure/insufficiency.
8. Publish only if owner/access/current run/context/deletion/cancellation guards still permit. Persist output durably before marking analysis complete; no updates to human resolution from model output.
9. Human reviews/apply/checks independently; records actual attribution/context/support. Separate qualified owner action supports user-reported resolution, never a model-generated pass.

Browser disconnection stops polling, not necessarily accepted logical work; explicit cancel is a persisted command. Cancel marks run nonpublishable, attempts abort and releases local slot when safe; already sent data cannot be recalled. Version change/removal invalidates dependent results. Delete blocks access first, stops further stages and purges text/derivatives with pending versus complete status.

On restart reconcile unfinished records before admitting new runs: pre-send work can be marked interrupted, sent/unknown work marked unknown/interrupted; neither is blindly reissued. User may intentionally rerun within budget with clear uncertainty. No exactly-once upstream execution guarantee. For one proposed backend instance, startup reconciliation can own that instance's old work; scaling to multiple instances would require approved claim/lease coordination and shared admission budgets before rollout, not just a process-local map.

## 9. Testing architecture (planned only)
Current backend has no usable test script/runner configuration; existing Node/tsx/TypeScript plus built-in node:test/assert and native HTTP are the recommended backend-first path, subject to pinned-version validation. No Supertest/DI container/memory-DB binary dependency is essential. Frontend test tooling remains a separate approved choice; do not copy frontend linter's TS peer assumptions to backend TS 7.

| Test type | Boundary and fixture approach | Important coverage |
| --- | --- | --- |
| Unit | Pure config parsers, lifecycle/ownership guards, reference/size rules; injected clock if needed | Booleans/durations, stale/verified guards, citation range, strict comparison only if enabled |
| Service | Public use cases with deterministic GitHub/Gemini function fakes; persistence behavior in real isolated test DB where needed | Owner checks, current repo access, frozen context, safe partial/failure and no provider send |
| Controller/middleware | Create app with synthetic config, controlled deps, local ephemeral listener in future test run | Serialization/status, body limits, auth/CSRF/CORS, correlation/redaction and not-found |
| API integration | Trusted application routes, two users, real middleware and owned resources | Credential/logout/replay, IDOR, evidence/check/delete/status/cancel round-trip |
| DB integration | Explicit test-only MongoDB target and isolated namespace, not production URI; deterministic cleanup guarded by namespace | Unique logical admission, concurrent updates/refresh, partial deletion and acknowledged-save durability |
| Adapter contract | Fake network responses; do not call external services by default | Auth/rate/timeout, malformed/empty/schema output, actual response mapping and zero unsafe retries |
| Restart/shutdown | Controlled coordinator lifecycle and storage barriers | Admit-before-dispatch crash, response-after-cancel/delete, drain and DB failure |
| Security regression | Inert malicious fixtures, provider/log spies, guest/two-user matrix | R-001..015/R-022/R-024; no execution of hostile fixture content |
| External smoke | Separate opt-in authorized future test with non-sensitive owned fixture and approved accounts only | Actual DB/GitHub/model access, recorded mode/quota/date; not part of deterministic unit tests |

Service seams stay explicit and narrow. Do not replace all Mongoose behavior with a fake and claim database integrity; mocking provider calls is not live verification. Isolate test databases/run IDs and fixture mutation; parallel tests cannot share refresh sessions or delete one another's data. No auto-download/start of new DB tools or network-required tests. Test artifacts contain no production credentials, private source or actual .env values. File organization is in folder plan; completion requires actual DOD/MVP checks once implemented, not this documentation.
