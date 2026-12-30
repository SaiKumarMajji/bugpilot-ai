# BugPilot AI backend â€” foundation

BUILD-BE-001 supplies the HTTP/configuration foundation. BUILD-BE-002 adds MongoDB lifecycle, transaction infrastructure and health/readiness. Product modules, authentication, GitHub and Gemini remain unimplemented. See [database operations and test instructions](DATABASE.md) for current behavior; earlier BE001 evidence remains historical.

## Verified tooling and commands

Observed on 2026-12-30: Node 24.14.0, npm.cmd 10.8.3, TypeScript 7.1.2, Express 5.3.0, Zod 4.6.7, Mongoose 9.13.6 and MongoDB driver 7.9.1. Production dependencies and TypeScript configuration preserved. Explicitly approved dev-only mongodb-memory-server-core 12.1.0 installed for isolated real integration testing; lockfile updated.

Windows CMD, from the existing installed workspace:
```bat
cd /d I:\bugpilot-ai\backend
npm run typecheck
npm run build
npm test
```

PowerShell can use npm.cmd explicitly. A local extensionless git executable shadows real Git here; use git.exe for status/diff. No lint setup exists, so no lint pass is claimed.

Scripts:
- dev: existing tsx watch capability for development; its esbuild subprocess is blocked in the current managed execution environment. Use compiled build/start there.
- build: strict NodeNext production compilation into ignored dist/.
- start: compiled dist/server.js, no TypeScript runtime required.
- typecheck: source plus tests, no emission.
- test: compile source/tests into ignored .test-dist/, then Node built-in runner with --test-isolation=none. This avoids test-worker/esbuild process spawns denied here. Tests use separate local instances/configuration and clean up resources; no assertions/skips removed.
- test:integration: separate explicitly approved real MongoDB fixture suite; requires its pinned cached binary and never uses an application URI.

## Configuration

Only config/env.ts reads approved process-setting names; parseEnvironment accepts synthetic input, loadConfiguration optionally reads an explicitly named file. **No actual .env file is loaded implicitly.** Imported app/server modules do not load settings/files, open listeners, register signal handlers or connect services. Optional --env-file path is operator-controlled, never an HTTP input, and supplied process values take precedence.

Required core settings: NODE_ENV, PORT, CLIENT_URL, MONGODB_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, JWT_ACCESS_EXPIRY, JWT_REFRESH_EXPIRY, DEMO_MODE. No implicit development defaults: example values are explicit examples only. MONGODB_URI and JWT settings are validated configuration, not evidence of a connection or implemented authentication.

- NODE_ENV: development/test/production. PORT decimal1..65535; ephemeral0 only explicit test injection.
- CLIENT_URL: exact HTTP(S) origin, no credentials/path/query/fragment/wildcard; HTTPS required in production.
- MONGODB_URI: bounded URI, driver-validated options and explicit database; no insecure certificate bypass. Production requires TLS. Parsing performs no network connection or DNS lookup. Topology and transaction checks occur only at explicit startup.
- JWT secrets: independent,>=32characters, bounded, reject template markers; length is not proof of entropy. Generate/provision secure values independently later. Durations explicit positive s/m/h/d; parser technical bound is not an approved authentication lifetime policy.
- DEMO_MODE: literal true/false only; does not create a demo route or bypass security.
- AI_PROVIDER blank means unconfigured; gemini requires GEMINI_API_KEY and GEMINI_MODEL. Stray/partial groups fail safely.
- GitHub group requires GITHUB_APP_ID, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_PRIVATE_KEY_PATH and design-approved GITHUB_CALLBACK_URL together. Relative private-key path resolves against backend root; file not opened. GITHUB_INSTALLATION_ID is optional hint, never authorization.
- GITHUB_CALLBACK_URL: exact trusted backend /api/v1/github/callback, no credentials/query/fragment/wildcards, HTTPS production.
- Both integrations remain enabled=false even with complete groups. No provider/client/key loading/authentication functionality is implemented.

All17 original names preserved plus approved callback addition. Blank optional template settings mean unconfigured; malformed supplied values fail with safe field names, never submitted values. Complete config is not serialized into logs. .env.example contains fictional placeholders that deliberately fail secret validation; do not treat it as production credentials or copy from actual .env.

## Local startup and database verification

BE002 now connects before HTTP listening. The earlier synthetic_not_connected example is no longer a successful startup recipe. Use [DATABASE.md](DATABASE.md) for isolated test commands and authorized manual startup. Never substitute an actual application URI into automated tests.

## HTTP foundation and extension boundaries

Middleware order: request context/no-store -> Helmet -> exact-origin guard/CORS -> media/query shape -> bounded JSON parser -> /api/v1 router -> canonical404 -> centralized errors.

- JSON object requests only,64KiB UTF8 limit/depth10, no compressed bodies/URLencoded/multipart. Pre-parse guard detects duplicate/escaped keys, prototype/operator/dotted property names, invalid UTF8 and malformed JSON before lossy object parsing. Future semantic schemas still validate values/unknown fields with Zod. This transport guard is not the future lossless API comparator; api_response remains text for BE009.
- Duplicate/unsafe query names rejected, simple scalar query parser. Domain allowlists supplied by future route schemas.
- validateRequest(schema,handler) passes typed parsed values separately, never overwrites Express5 query/params. Use strict body/query/params objects; header schemas select documented headers while ordinary HTTP headers remain allowed.
- X-Request-ID: accept1..64alphanumeric/underscore/hyphen, otherwise replace with server UUID. Correlation only, never identity/ownership; do not put sensitive content in IDs.
- Structured safe logs use static route labels (unmatched by default), method/status/duration/requestID and error category. No raw URL/query/body/header/cookie/error/stack/config. Future routes use routeLabel with a server-defined constant.
- Static approved error messages/field bounds, known/unexpected/async/non-Error/parser failures; headers-already-sent errors safely terminate the stream after safe logging. No default raw-error HTML/stack disclosure.
- Typed success/collection/204 helpers serialize DTOs only; they do not implement pagination business logic or authorize raw documents.
- Exact CLIENT_URL CORS credentials, approved methods/headers/exposed requestID/Location/Retry-After. No wildcard/trust-proxy, no CORS-as-auth assumption. No CSRF/session/rate policies implemented before their owning tasks.
- HTTP binds127.0.0.1. Header receive timeout10s,request receive timeout30s,keepalive5s; not handler/model deadlines.
- Startup handles conflicts with safe logs/errors. stop() is idempotent, drains requests, bounded5s shutdown, abort-aware optional cleanup hook for later DB integration. Forced shutdown logged distinctly, no false clean completion; SIGINT/SIGTERM handlers only installed in explicit main entry.
- Node-level malformed HTTP/header-overflow handling occurs before Express and may not have the JSON envelope. Deployment/proxy/HTTPS/cookie/CSP validation remains later work.

## Relevant files

```text
src/
  app.ts
  server.ts
  config/{env,limits,database,database-policy,mongoose-adapter}.ts
  middleware/{request-context,security,json-structure,validate,errors}.ts
  routes/index.ts
  utils/{app-error,logger,response,database-error,database-id,transaction}.ts
tests/
  config.test.ts
  http.test.ts
  lifecycle.test.ts
  database.test.ts
  database-config.test.ts
  health.test.ts
  helpers/foundation.ts
  helpers/test-db.ts
  integration/database.integration.test.ts
tsconfig.test.json
.env.example
```

Existing empty business scaffolds retained. Production tsconfig and frontend unchanged. Approved dev test dependency/lockfile and workspace cache ignore additions are recorded in BE002.

## Verification and limitations

Current BE002 results and limitations are recorded in [verification](../evidence-pack/04-test/BUILD-BE-002-verification.md) and [implementation](../evidence-pack/03-build/BUILD-BE-002.md). Historical BE001 checks remain in their original records. No commit or push; wait for human review before BE003.
