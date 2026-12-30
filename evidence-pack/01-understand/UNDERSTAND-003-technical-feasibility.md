# UNDERSTAND-003 — Technical feasibility

Stage 1 — Understand. Recommendations only; no final architecture, schema or application endpoints. Sources of truth: [approved PRD](UNDERSTAND-001-product-requirements.md) and all six UNDERSTAND-002 documents. Completion of earlier work does not supply answers to unresolved policy questions.

## Verdict and evidence strength
**Conditionally feasible as a bounded demonstration in approximately one month; not implementation-ready or a delivery guarantee.** The stack fits the workflow, but the backend has no source files. Authentication, user-specific GitHub access, provider/privacy gates and automated testing require substantial foundational work. Available developer hours and exact deadline are unknown.

Preserve individual accounts, small JS/TS repositories, one revision per case, text evidence, clarification, bounded retrieval, cited hypotheses, reviewable fixes/unrun tests, manual verification and saved history. Conditional screenshots/comparison/demo/search/graphs/settings remain conditional. Do not cut authorization, provenance or honest verification to fit the window.

Evidence levels: local file/package metadata observed; official documentation checked **2026-12-29 UTC**; recommendations requiring approval/tests. No build, lint, application test, MongoDB connection, GitHub authentication, Gemini generation or deployment was performed. No sensitive content sent externally and no paid calls.

## 1. Existing repository assessment
| Area | Observed finding | Implication |
| --- | --- | --- |
| Root | frontend/, backend/, evidence-pack/, README.md, AGENTS.md; no root package manifest/ignore found | Separate package tooling; root secret ignore policy missing |
| Frontend | Vite counter starter, main.tsx, CSS/assets, 20 UI component files | UI building blocks, not product functionality |
| Backend | Empty scaffold directories in src/config, constants, middleware, routes, types, utils, modules and services; scoped rg found no files | Named directories are not working modules |
| Tests | Empty frontend e2e/unit/integration/fixturescls and backend fixtures/helpers/unit/integration directories | No test files; fixturescls naming may be accidental, not corrected |
| Scripts | Frontend dev/build/lint/preview; backend only failing test placeholder, main=index.js missing | Need authorized backend dev/start/build/typecheck/lint/test setup |
| TypeScript | Backend strict ES2022/NodeNext src -> dist; frontend app/node configs omit strict, root uses references/baseUrl | Frontend strictness, compiler compatibility, test compilation and production sourcemaps need decisions/checks |
| Tool versions | Node v24.14.0, npm 10.8.3 observed in this task | Unpinned runtime; earlier setup npm reading is historical |
| Installed trees/locks | npm.cmd ls --depth=0 --ignore-scripts succeeded for both; no invalid/missing top-level package reported; v3 lock roots match manifests (0 mismatches) | Local consistency only, not builds/imports/security audit |
| Env/ignore | Actual .env files exist, not opened; no templates found. Backend ignores env/secrets/keys/build/logs/uploads/tmp; frontend ignores env/build/test output but not arbitrary key files | Root files outside these protections could be staged; ignored is not equivalent to untracked |
| Git | status and rev-parse again returned no usable output; git resolves to C:\Windows\system32\git | Tracking/history/secret-free commits not verified |

### Declared versus installed dependencies
Full manifests and installed lists were inspected; exact output is in the conversation. Installed does not mean functional.

| Key package | Declared | Installed |
| --- | --- | --- |
| React / react-dom | ^19.3.1 each | 19.3.1 each |
| Vite / @vitejs/plugin-react | ^8.4.5 / ^6.3.1 | 8.4.6 / 6.4.0 |
| Tailwind / @tailwindcss/vite | ^4.3.5 each | 4.3.5 each |
| radix-ui / shadcn | ^1.10.0 / ^4.24.1 | 1.10.0 / 4.24.1 |
| Redux Toolkit / react-redux / Axios | ^2.17.0 / ^9.3.3 / ^1.23.0 | Matching versions |
| Frontend TypeScript / ESLint / typescript-eslint | ~6.0.3 / ^10.17.0 / ^8.76.0 | 6.0.3 / 10.17.0 / 8.77.0 |
| Backend TypeScript / tsx | ^7.1.2 / ^4.23.16 | 7.1.2 / 4.23.16 |
| Express / Mongoose / Zod | ^5.3.0 / ^9.13.6 / ^4.6.7 | Matching versions; Zod present both sides |
| bcryptjs / jsonwebtoken | ^3.0.3 / ^9.0.3 | Matching versions |
| cookie-parser/cors/dotenv/rate-limit/helmet/morgan | Existing backend declarations | Installed; controls not implemented merely by installation |
| Monaco / XYFlow / Recharts / TanStack table / dropzone | ^4.7.0 / ^13.1.0 / ^3.11.3 / ^9.3.8 / ^20.2.3 | Matching versions; potential excess for text/card baseline, not removed |

Other existing router/forms/toast/theme/date/helper packages remain preserved. UI components already import cn/Radix/toasts/theme helpers and CSS imports shadcn; do not classify these as safely removable without dependency/build review.

Installed engine metadata: Vite/plugin ^20.19.0 or >=22.12.0; ESLint ^20.19.0 or ^22.13.0 or >=24; Mongoose >=20.19.0; Express >=18; tsx >=18; backend TS >=16.20.0. Local Node satisfies these sampled ranges. Frontend typescript-eslint peer >=4.8.4 <6.1.0 includes frontend TS 6.0.3, but not backend TS 7.1.2 if copied over. Both @types/node are 26.6.12 against runtime 24: do not use newer-only APIs. No version alignment/upgrade authorized. [Vite guidance](https://vite.dev/guide/) checked, but installed metadata and actual later compilation govern this project.

Missing foundations: reviewed Git/root ignore, safe env templates/validation, backend entry/scripts/central errors, session/ownership policy, strict frontend checks, tests/CI, deployment config and redacted observability. No vulnerability or registry-provenance audit was run.

## 2. Stack and additional-library assessment
React/Vite/Tailwind/Radix fit a responsive form-light workspace; accessibility still needs testing. Redux Toolkit should not duplicate private evidence into persistent browser stores unnecessarily. Axios is available for client requests. Express/Zod/Mongoose suit bounded validation and ownership-scoped persistence. Prefer one backend application and narrow provider/network interfaces.

| Need | Existing/lightweight path | Additional candidate, alternatives and maintenance burden | Essential MVP addition? |
| --- | --- | --- | --- |
| Input/config/AI validation | Zod, explicit scalar/ownership checks | No second validator for ordinary input | No |
| Auth/password/session | jsonwebtoken, bcryptjs, cookie-parser, Node secure randomness | No custom cryptography; extra auth framework only after demonstrated gap; select algorithm/expiry/password/revocation policy in Plan | No |
| Logging/rate limits/security | morgan, helmet, cors, express-rate-limit | Safe settings/log redaction mandatory; no extra logger or distributed limiter for single-instance candidate | No |
| Uploads | Text only baseline | Multipart parser such as multer only after approval; adds type validation/storage/cleanup/patch burden. Alternative leave uploads disabled | Deferred |
| API docs | Human-readable contracts after approved design | Swagger/OpenAPI tooling optional, not needed in Understand | No |
| JSON comparison | Bounded deterministic comparison, no AI | JSON.parse alone loses duplicate-key/precision information. If enabled, evaluate maintained lossless/duplicate-aware parser versus carefully tested strict prevalidation; no custom general parser casually | Conditional, selection unresolved |
| JSON Schema | Formal contracts deferred | Ajv candidate later; dialect/remote-ref/resource safeguards add burden. Alternative keep unsupported | No |
| Cause graph/diff | Accessible linked cards/inert excerpts | Existing XYFlow/Monaco only if justified; no new graph/diff library | No |
| Gemini | Bounded REST via built-in fetch | @google/genai optional convenience, SDK churn versus REST glue; both need timeout/output tests | Optional |
| GitHub | Existing established JWT signing plus bounded REST | Octokit/auth-app optional renewal/pagination help; still not per-user authorization. Avoid custom cryptographic algorithms | Optional |
| Backend tests | Node runner/assert, existing tsx or compiled tests, native HTTP requests, provider stubs | Real controlled test database for integrity tests; no automatic memory-DB binary download assumed | Capability essential, new runner not required |
| Frontend automation | No runner/DOM configured | Choose Vitest + React Testing Library + DOM environment/user-event, OR @playwright/test browser flows. Do not add both by default; browser downloads/CI time/version maintenance matter | Exact tooling approval required |
| Automated accessibility | Manual keyboard/screen-reader plus automated check | Optional @axe-core/playwright if browser strategy selected; other audited scanner alternative; automation not full conformance | Tool decision pending |

Official tooling sources checked: [Node 24 tests](https://nodejs.org/docs/latest-v24.x/api/test.html), [Vitest](https://vitest.dev/guide/), [Playwright](https://playwright.dev/docs/intro). Exact compatible versions must be checked before any authorized install. No library installed or removed.

## 3. Existing environment contract
No actual values inspected. Required below means validated when capability enabled. Invalid core config blocks readiness; an approved draft/demo-only mode may disable unavailable integrations visibly, never silently claim live success.

| Variable | Required when | Proposed validation and development/production boundary |
| --- | --- | --- |
| NODE_ENV | All modes | Explicit supported mode, no insecure production fallback |
| PORT | Server | Valid listening integer; honor host binding requirements |
| CLIENT_URL | Browser use | Exact approved origin; local dev origin versus production HTTPS; no credentialed wildcard |
| MONGODB_URI | Durable accounts/workspace | Supported nonempty URI; redacted failures; remote TLS/network controls; connectivity separately tested |
| JWT_ACCESS_SECRET | Auth | Independent high-entropy secret, no placeholder/default/reuse |
| JWT_REFRESH_SECRET | Auth | Independent from access/GitHub secrets; rotation/revocation policy |
| JWT_ACCESS_EXPIRY | Auth | Bounded positive duration, approved short access lifetime |
| JWT_REFRESH_EXPIRY | Auth | Valid duration and approved session/revocation lifetime |
| AI_PROVIDER | AI | Supported explicit provider; no silent replacement/paid fallback |
| GEMINI_API_KEY | Live Gemini | Required secret; presence not validity or free-tier proof |
| GEMINI_MODEL | Live Gemini | Explicit model verified for account/capability/context/free suitability; no guessed default |
| GITHUB_APP_ID | App integration | Valid identifier, not user authority |
| GITHUB_CLIENT_ID | User authorization | Matches app; distinct from app ID |
| GITHUB_CLIENT_SECRET | User authorization | Server-only; never client/model/log |
| GITHUB_PRIVATE_KEY_PATH | Private-key app auth | Server-managed restricted secret file, outside served/build paths; not read in this task |
| GITHUB_INSTALLATION_ID | Optional initial developer hint | Validate if supplied; never universal authorization/default for other users |
| DEMO_MODE | Mode selection | Strict boolean; fixture isolation; cannot bypass real-data authorization |

Local keys must remain ignored and OS-access-restricted; production needs a restricted read-only secret-file mount provisioned securely. If the no-cost host cannot support this, block that deployment option. No private key was read/copied and no files changed.

Possible additional configuration needs, **not introduced**: GitHub callback/public backend origin (CLIENT_URL is browser origin, not automatically backend URL); trusted proxy policy; provider timeout/context/request budgets; retention/cleanup; storage location only if uploads approved; webhook signing secret only if webhooks chosen; token-at-rest protection secret if provider refresh tokens persist. Prefer typed constants for initial nonsecret limits rather than many environment switches. New variables/secret contracts need human approval. Env errors expose variable names only. Vite variables are public and must never contain backend secrets. Cookie/CORS/CSRF/TLS/session policy remains a Plan decision.

## 4. MongoDB feasibility
MongoDB/Mongoose fit users, sessions, repository associations, investigations, bounded evidence metadata/text, findings, fixes, test drafts and verification records. Scope every lookup/write by owner and validate IDs/scalars; ODM casting is not authorization. Never pass client objects directly as query operators.

Index needs: unique identity/logical request protection, owner/history lookup, current run/update guards, session expiry lookup/cleanup. These are requirements, not final schemas/index definitions. Cleanup timers are not immediate security deletion. Multi-content saves/deletions need recoverable consistent outcomes; evaluate atomic operations/transaction support on actual deployment before choosing mechanisms.

Do not embed unbounded evidence/runs/output forever: MongoDB caps BSON documents at 16 MiB. [MongoDB limits](https://www.mongodb.com/docs/manual/reference/limits/) support bounded content and separate lifecycle management. Bound output and history as well as input.

Recommend baseline text/metadata in MongoDB and **no binary uploads**. If screenshots later approved, store separately from normal investigation documents, privately owner-authorized. Local nonpublic durable disk works only for a local demo; ephemeral hosted disk cannot retain evidence reliably. GridFS is a candidate within MongoDB but consumes storage/cleanup capacity; private object storage adds service/credentials/policy. Do not select a paid bucket or finalize storage now.

Atlas Free is a proof-of-concept candidate with finite shared capacity/region constraints and preview-limited backup support; no assumed backup guarantee. [Atlas Free limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) checked, but no account, connection, restore or capacity verified. Restricted DB identity/network access, bounded pool, conflict tests and honest unavailable states needed. Local MongoDB fallback requires an available authorized instance, not installed here. Durability claims need an actual restore procedure and retention/deletion treatment.

## 5. GitHub integration feasibility and permissions
App authentication is not end-user authorization. An established JWT library can sign app credentials for narrowly scoped installation tokens; key stays server-only. Token renewal must follow expiry metadata, not fixed token length. See [installation token generation/scoping](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app) and [installation authentication](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation); installation tokens are short lived (documented one hour). No credentials were tested.

Recommended feasibility route: authenticated BugPilot user explicitly authorizes the GitHub App; bind callback to that session using a one-time authorization transaction; obtain GitHub identity server-side; discover the installations/repositories that user and app can both access. Revalidate for new reads/analysis and fail closed on uncertainty/revocation. Returned installation ID and app-wide visibility are insufficient. GITHUB_INSTALLATION_ID may be a developer hint, never another user's access grant. [GitHub user tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app) document user/app permission intersection and user-specific discovery. Plan must choose user-token reads or explicitly authorized installation-token reads, secure provider token persistence/refresh and revocation detection.

Initial scope recommendation: GitHub.com, one accessible repo and branch resolved to immutable commit, small JS/TS text files, bounded tree/path/stack-trace discovery, manual eligible-file hint fallback. Public/private read capability is technically possible; private-source transmission is a separate privacy gate. No enterprise variants, arbitrary download URLs, submodule traversal, execution or exhaustive monorepo indexing. Handle empty/truncated trees, pagination, binary/large files, rename/deletion, missing branch, source drift and revoke explicitly.

Request Contents: read and minimum repository metadata/read permissions needed by selected discovery endpoints; confirm endpoint requirements before app changes. Do not request Issues/PR/Actions/Checks/Administration/organization write access or any repository write. [Permission guidance](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app) and [content API](https://docs.github.com/en/rest/repos/contents#get-repository-content) checked. Contents API accepts commit refs and documents directory/file-size limits; product caps should be much tighter. Read response allowance/wait headers, bound retries and cache only under current authorization. [Rate status docs](https://docs.github.com/en/rest/rate-limit/rate-limit) checked; actual account/token allowance not queried. No settings/permissions/repos modified.

## 6. Gemini feasibility and material privacy gate
| Capability | Assessment/boundary |
| --- | --- |
| Natural language/clarification | Plausible structured extraction and short questions; user corrects facts and sees skipped gaps |
| Logs/API/source analysis | Bounded text reasoning candidate, not correctness proof; deterministic diff must run locally if enabled |
| Screenshot analysis | Needs verified selected model image support, upload/privacy controls/limits; remains Should |
| Relevant files | Start with paths/errors/filename ranking; optional model ranks only approved candidates, never unrestricted file tools |
| Causes/fixes/tests | Generate hypotheses and reviewable artifacts; validate through human rubric/actual checks; never auto-apply/execute |
| Structured output | Official [structured-output docs](https://ai.google.dev/gemini-api/docs/structured-output) support schema-shaped responses and require application value validation; JSON validity does not establish semantic truth or citation relevance |
| Context/timeouts | Input/output bounds and verified model budget; NFR byte caps are not token counts. Attempt transport cancellation, discard late output, bound safe retry |
| Availability | [Model catalogue](https://ai.google.dev/gemini-api/docs/models) accessed; configured model/account/tier/region/context support not verified and actual env not read |
| Quotas | [Rate-limit docs](https://ai.google.dev/gemini-api/docs/rate-limits): model/tier-dependent project limits. Actual allowance unverified; shared budget includes every user/demo, not each key independently |
| Cost | [Pricing](https://ai.google.dev/gemini-api/docs/pricing) documents limited free access, not guaranteed selected-model eligibility/capacity. No billing or upgrade allowed |

**Blocker: confidential data versus unpaid service.** Accessed [Gemini terms](https://ai.google.dev/gemini-api/terms) describe product-improvement use of unpaid input/output, possible human review and restrictions on sensitive/confidential/personal submissions. They also set regional/client conditions needing audience/account review. Consent/redaction cannot automatically make arbitrary private source permissible. Recommend non-sensitive public/synthetic live fixtures pending policy approval; this changes the release/data boundary and needs human approval, not silent removal of private-repository requirements. GitHub access and external transmission permission are separate. No paid tier or alternate provider authorized.

Minimal abstraction to evaluate: one internal structured request/result with timeout/cancel/error/usage metadata, one Gemini adapter, and a deterministic test/demo fake with persistent mode label. No plugin registry, multi-provider fleet, autonomous agent or model tool-execution loop. Preserve existing AI_PROVIDER/GEMINI_MODEL names. Output is untrusted: validate shape/size, evidence IDs, source revision/path/line, supported assertions and inert rendering. Prompt wording alone is insufficient.

JSON comparison and future schema validation are local deterministic operations without AI. AI may explain an already validated diff; cannot substitute for it. When unavailable, retain authorized drafts/history/text/manual check recording; report limitation and bounded retry. Optional prerecorded demo is not successful live MVP operation.

## 7. Investigation engine feasibility
| Steps from brief | Simplest reliable candidate / gate |
| --- | --- |
| 1–2 accept/normalize | Owned bounded input, validation before provider cost, editable summary without invented facts |
| 3 evidence | Text provenance/redaction and provider privacy gate; deterministic parsing where applicable |
| 4 clarification | Material gaps only, skip allowed, approved turn cap |
| 5–6 select/retrieve | Stack trace/path hints, bounded filename/tree ranking, manual file hint, fixed commit and line mapping |
| 7 analyze | One authorized logical run, frozen input/evidence/source; no model-authorized network/file actions |
| 8–9 validate output/references | Zod/size checks, exact evidence/path/commit/range; reject unsupported references; relevance still human-reviewed |
| 10–12 present causes/fixes/tests | Hypotheses/limitations, review-required change, unrun test. Partial only when validated useful support remains |
| 13 save | Durably acknowledged result; publish only if current run/context/access. Deletion/cancel/supersession wins |
| 14 verify | User independently applies/checks; actual observed support/context recorded; qualifying explicit owner resolution only |

Evaluate one backend process with durable logical operation state, bounded work and restart reconciliation. No vector database, distributed queue, microservices or autonomous agents are justified. Exact coordination/storage belongs to Plan. Even one instance needs durable dedupe/update guards; process memory alone cannot meet restart guarantees. Interrupted work becomes honestly interrupted/retryable, not forever running. Do not blindly resend when upstream completion unknown. **FR-INV-003 tension:** one accepted logical run is feasible; exactly-once upstream AI execution/charging is not a promise without provider support. Approve this interpretation before implementation.

## 8. Security and privacy feasibility
[Risk register](UNDERSTAND-003-risk-register.md) records prevention, detection, safe failure/fallback and planned tests. Required controls: validated scalar inputs and no raw client query operators (NoSQL injection), current ownership on all resources/derived previews (IDOR), inert code/text and safe links (XSS), CSRF protection for relevant cookie flows, exact credentialed CORS and deliberate proxy/cookie policy, session revocation, bounded auth/provider work, no user-controlled remote fetch (SSRF), restricted optional upload types/paths, per-user installations, minimal provider data and guest isolation.

No execution of repository/upload/generated code; no automated repository modifications. No text embedded in evidence/repo/model response can authorize tools or secrets. Diagnostics contain safe identifiers/status/timing only, never source/evidence/credentials. Secret detection is a defense, not a guarantee. Validate known races/failure cases; middleware installation and prompt instructions are not proof of safety.

## 9. Zero-budget feasibility by resource
Candidates only, not selected/deployed. Documentation review is not proof of signup/region/card eligibility/account allowance. No billing enabled.

| Resource | Purpose / free suitability | Limits, verification and cost risk | Fallback/control |
| --- | --- | --- | --- |
| Render static candidate | Frontend; documented free static hosting | Build/bandwidth allowance; supplementary billing risk; account unverified | Local preview later; stop at limits, no upgrade/payment |
| Render Free web candidate | Express demo; documented free instance | Idle spin-down, restarts and ephemeral disk; build/egress constraints; deployment not tested | Local backend, external durable DB, no uptime guarantee |
| Atlas Free candidate | Small proof-of-concept DB | Shared finite capacity/region limits, preview-limited backup; connection/restore unverified | Existing authorized local MongoDB if available; text caps/cleanup |
| Gemini unpaid | Eligible non-sensitive bounded analysis | Privacy/model/project gate, actual quota untested | Labeled fixture and saved drafts; fixture does not satisfy live release gate |
| GitHub App/API | Scoped code reads | User/install permission and rate state unverified | Curated sample and draft preservation; never universal installation bypass |
| Evidence | MongoDB text/metadata baseline | History/derivative growth; binary storage unresolved | Caps/deletion; files disabled until approved durable private store |
| GitHub Actions candidate | Test/build application itself | Public standard runners versus private allowances; artifact/cache/runner charges depend on account | Local trusted app tests, minimal retention/bounded runs, no billing |
| Test/demo tooling | Local stubs and fixtures | Browser binaries/CI resources; no live quota guarantee | Local tests after authorization, clear prerecorded/simulated mode |

Host source: [Render Free docs](https://render.com/docs/free), checked 2026-12-29: free instances have ephemeral filesystem/idle behavior and usage constraints; with payment methods some excess usage may be billed. Durable hosted uploads and cold-start response guarantees are unsuitable assumptions. CI source: [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions), same date: free standard public runners differ from private usage/storage/larger runners. No fixed free minute/storage quota asserted. Other official links are in integration sections.

Proposed budget controls: no billing/automatic upgrades, explicit allowed model, input/output caps, approved account/global request budgets, stop at exhaustion, no hidden rerun loops, bounded artifact/cache/egress, actual usage counters only when available. Free-tier service is not an SLA; a local demo/prerecorded fixture needs evaluator acceptance and cannot silently replace approved live behavior.

## 10. Guest demonstration feasibility (Should, conditional)
Recommend one authored shopping-cart calculation fixture at a fixed revision with synthetic inputs/expected/actual outputs, cited hypothesis, suggested change, unrun test draft and separately attributed actual verification if performed. It is easy to inspect. Alternatives: React state/event bug (UI evidence may need screenshots); API contract mismatch (comparison conditional); input validation failure (simple boundaries); login-token mismatch (avoid real credentials or confusion with production auth).

No demo source created. Later authors must record actual developer-run checks; if no checks occurred, example verification is simulated, never fabricated pass output. Judges need no own repository. Guest data immutable and isolated; no personal uploads/live installation. Recommended prerecorded mode plus optional budgeted live run requires approval and persistent live/prerecorded label. Prerecorded AI output cannot prove runtime integration or satisfy SC-01.

## 11. Timeline and gates
One month is plausible only for focused foundation/security, one complete text-first flow, bounded integrations and tests before extras. Broad uploads, formal contracts, monorepo indexing, public email recovery, graphs, teams and autonomous execution threaten the window or conflict with scope. Defer conditional extras; any Must reduction needs explicit approval. No exact schedule/velocity/deadline is inferred.

Before backend feature implementation: settle session/ownership, user-specific GitHub association and provider-token protection, provider/data privacy, lifecycle/verification, deletion/disconnect semantics, budgets/limits and test foundation. Before live use: authorized non-sensitive integration checks and actual account/model quotas. Before public/private-data release: data policy, geography, recovery, deployment/durability and real release results. Details in exit review remain OPEN.

## Official source register
All sources below were accessed 2026-12-29 UTC through web tools. Verification is documentation-only; ai.google.dev links redirected to aistudio.google.com. Source-linked claims above are summaries, not external service tests. Unrelated media results were not used as authority.

| ID | Official source (links above unless supplied here) | Unverified account/product question |
| --- | --- | --- |
| S-01 | Gemini pricing | Selected project/model no-cost eligibility |
| S-02 | Gemini rate limits | Active allowance and sustainable global budget |
| S-03 | Gemini structured outputs | Configured model capability and actual quality |
| S-04 | Gemini terms | Applicable audience/account/privacy policy and allowable data |
| S-05 | Gemini model catalogue | Actual configured model/context/availability |
| S-06 | GitHub token generation/installation authentication | App credentials, renewal and scoped reads |
| S-07 | GitHub user-token documentation | Two-user/installation mapping and revocation |
| S-08 | GitHub permissions/content/rate docs | Effective app access and rate state |
| S-09 | MongoDB limits/Atlas Free | Connectivity, deployment/restore/capacity |
| S-10 | Render Free | Host eligibility, secret mount and cost safeguards |
| S-11 | GitHub Actions billing | Repo/account allowance and spending controls |
| S-12 | Vite, Node24 test, Vitest, Playwright docs | Actual local compilation/tooling/version compatibility |
| S-13 | [GfG activation guide](https://media.geeksforgeeks.org/auth-dashboard-uploads/main.pdf) | Exact build deadline/timezone, submission rules and runtime Gemini eligibility |

S-13 describes a month-long solo Codex build opportunity, but is an activation guide rather than sufficient runtime-provider eligibility/deadline evidence. Its separate bug-bounty instructions are not automatically rules for BugPilot's build submission. Obtain applicable official build rules or organizer clarification. No form submission or account action performed.

