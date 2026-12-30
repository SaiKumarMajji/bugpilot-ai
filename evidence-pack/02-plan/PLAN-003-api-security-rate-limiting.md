# PLAN-003 — Security and rate limiting

Stage 2 — Plan. Human approved memory bearer + protected refresh cookie/session revocation/Origin-CSRF, exact context preview+consent, deterministic comparison and static demo. These approvals do not validate deployment, quotas, token custody, transactions or proposed numerical limits. No security middleware implemented or attack test run.

## Authority and trust boundaries

All private routes use active persisted session, actor derived server-side and owner-scoped resource query. Every child lookup also checks live parent, all nested references same case/run and source current authorization. Uniform404 for foreign/missing, including result excerpts/fixes/checks. GET lists and cursors scoped to actor and selected filters. Sensitive source restriction applies to historical results/previews/check content after disconnect, not just future retrieval. Generic IDs/opaque revisions are not authorization. No configured GITHUB_INSTALLATION_ID, provider token, local cache or client owner field grants global access. Explicit DTO allowlists, Zod refinements and typed DB queries reject NoSQL operators/mass assignment; no arbitrary nested query/sort.

Bearer resources do not authenticate from ambient refresh cookie. Auth/CSRF bootstrapping and browser writes validate exact Origin against CLIENT_URL; missing Origin requires narrowly verified same-origin browser metadata for bootstrap, or explicitly documented non-browser bearer path, never permissive cookie fallback. Production deployment must enforce expected proxy/TLS/host and CORS, avoid trusting caller forwarding headers. Credentialed CORS never wildcard; allow only necessary methods and Authorization/Content-Type/X-CSRF-Token/X-Expected-Revision/Idempotency-Key/X-Operation-Created-At/X-Request-ID. Expose safe response headers only; no caching private/auth responses. OAuth callback is exact registered backend URI, one-time state/binding, fixed frontend redirect; no arbitrary return URLs.

See contracts for digest CAS/rotation conflict, preauth/session CSRF binding and HttpOnly/Secure/__Host-/SameSite=Lax cookies. Proposed ephemeral TTLs: CSRF10min, OAuth10min, context5min. Memory is bounded and restart loses flows/previews; user reboots/reviews/reconnects safely. Session CSRF stable across refresh avoids creating its own race. Token signing/verification uses established libraries/strict algorithm/audience/issuer configuration; no custom cryptography. Access/refresh expiries use preserved environment names and actual validated config, not hardcoded example lifetime. Hash parameters/signing/reuse policy still require reviewed Build configuration; log no credentials.

## Proposed endpoint rate classes

These are application policy proposals, not actual GitHub/Gemini/free-tier quotas. Apply stricter actor AND trusted-IP windows, not identity alone; generic responses avoid account enumeration. Account identity normalization for limits uses bounded nonsecret internal keys, no raw email logging. Trust proxy only approved topology; do not let X-Forwarded-For choose unlimited buckets. Every bucket/key count/TTL is bounded; new random IDs cannot grow memory without bound.

| Category | Proposed ceiling | Operations / additional gate |
| --- | --- | --- |
| RL-PUBLIC |60/min/IP | Health; operator probes may need reviewed isolated allowance |
| RL-CSRF |30/min/IP | A01; bounded binding store |
| RL-AUTH |5/10min/IP AND5/10min/canonical identity | A02/A03; avoid lockout revealing existence; successful sign-in still bounded |
| RL-REFRESH |30/min/IP AND10/min/session | A04/A05; loser409 does not clear winner |
| RL-GENERAL |120/min/account AND240/min/IP | Ordinary private reads/writes; body/case/storage caps independent |
| RL-GITHUB |30/min/account AND60/min/IP | G reads/connect/disconnect; adapter budget/limits still apply |
| RL-GITHUB-AUTH |5/10min/account or bound flow AND10/10min/IP | G01/G02; callback pre-consumption per-flow once; no raw state bucket logs |
| RL-CONTEXT |6/min/account AND12/min/IP | I07; one preview owner/case, global20, bounded selected-source reads/concurrency |
| RL-AI |6 admissions/10min/account AND12/10min/IP | R01 plus durable one active/account/case and approved global concurrency/spend-free request/token budget |
| RL-POLL |30/min/account AND60/min/IP | R03; client initial3s/backoff15s, other tabs share ceiling |
| RL-COMPARISON |10/min/account AND20/min/IP | C01;32KiB/input, depth30,10000nodes,100diffs/16KiB artifact, bounded CPU concurrency |
| RL-DEMO |60/min/IP | D01/D02, catalog<=5, immutable bounded fixture; no live quota path |

Numerical global AI concurrency/daily/provider-token reservations must come from an explicitly approved zero-cost budget, never interpreted as unlimited or provider-guaranteed. If unknown or exhausted: disable new provider admission with safe capability/budget failure; keep drafts/history/static demo. Never add billing/automatic upgrade. Durable execution_controls reservation/admission transaction is authoritative across process restart. Release exactly once with terminal recovery guards; no DB-free fallback if limiter unavailable. External transient retries consume same finite run/dispatch budget. A duplicate authorized key returns its existing logical run, not a new dispatch. Proposed24h key window/future60s must align approved retention/tombstones.

In-memory general limiter is single-process only, resets on restart and cannot coordinate replicas; not sufficient for provider quota or global execution bounds. Deployment must remain one process unless shared limiting is explicitly designed/approved; MongoDB durable critical budget remains mandatory. No Redis/paid infrastructure recommended. Retry-After positive safe seconds on429, and503 when known; JSON retryAfterSeconds matches, no fabricated external quota remaining. Client honors waits and never loops credentials/AI submissions.

## Data, prompt injection and output safety

Evidence/repository/model text is inert untrusted data. It cannot change tools, owner, permissions, policy, instructions or secrets. Do not follow embedded links or commands, execute tests/scripts, install repo packages, clone arbitrary addresses, submit HTTP requests or alter repositories. Read-only GitHub permission scope; no write endpoints or generated automatic commits. No arbitrary remote ingestion (SSRF), source path traversal, symlink/path expansion outside authorized captured blob. Source hints are bounded repository-relative selectors, not filesystem paths or shell fragments.

I07 shows exact selected external context with provider/data categories/policy, source SHA/paths/lines, evidence, omissions. R01 requires owner/case/revision/fingerprint-bound approval; blocked policy/secret detection cannot be waived by consent. Secret-like scanner is best effort, not proof all secrets removed; human review and allowed-data policy remain mandatory. Real private data blocked until R-001 policy approved; public/synthetic safe demonstration is distinct from eligibility verification. Preview memory protected like source, not logged/persisted browser-side; no durable new collection. P3-SC01 minimal durable consent receipt remains proposed and requires review.

Output strict schema/size/ref validation; no raw provider failure/prompt/hidden reasoning. Model references validate only against captured authorized material. Distinguish deterministic observed comparison, user-supplied observation, AI hypothesis and user-reported actual verification. No numerical confidence claim, AI-set resolved field or executable automatic fix/test. Frontend renders text/code inert, rejects unsafe links/HTML; CSP/other deployment headers and rendering tests required in Build. Source excerpts restricted after revoked access/deletion even if model previously used them.

## Bounds, storage, deletion and logs

JSON64KiB general/depth10, verification32KiB, evidence32KiB/item10/128KiBcase, comparison-specific nested text JSON30depth/10000nodes. Context<=384KiB and actual model budget; result<=256KiB incl32KiB excerpts. Reject before expensive work, no silent evidence truncation. No multipart/filenames/MIME/upload storage endpoints in active scope;415 and no orphan upload expected. Future file support needs separate approval/storage/type/cleanup design.

Database transaction requirement D-042 applies: fail closed if topology unsuitable; validate readiness without exposing connection info. Upstream network work never inside retried transaction callback. Write guards, unique keys, cancellation/deletion barriers and terminal lease publication prevent duplicate work/resurrection. Purge pending means inaccessible, not falsely erased; completion only after verified bounded purge. TTL is not access control. No runtime DB connection in this task.

Safe logs: authoritative request ID, route label (not raw URL), status/code/duration, bounded nonsecret operational IDs only where justified. Do not log Authorization/Cookie/Set-Cookie/CSRF/OAuth state/code, passwords/emails/request/response bodies/provider prompts/source, queries or driver errors. OAuth query strings excluded at proxy/access logger too. Field error paths bounded/allowlisted, no values. Redacted internal diagnostics never serialized to client; test secret canaries in all log/error paths. Logs have reviewed retention/access, not unrestricted evidence-pack dumps.

## Open gates and required release evidence

Carry prior R-001 privacy/R-002 GitHub/R-003 sessions/R-004 ownership/R-005 input/R-006 XSS/R-007 origin and remaining UNDERSTAND-003 risks forward; no risk closed by documentation. Required before affected implementation/release: approved P3-SC01/retention/limits/lifetimes, GitHub credential encryption + callback config, provider policy/quota/model suitability, real transaction deployment, cross-user/refresh-race/CSRF/purge/injection tests, HTTPS/browser compatibility and secret-redaction review. Backend tested before frontend feature work. Plan-only checks are in testing traceability and session log; no paid service/provider call executed.
