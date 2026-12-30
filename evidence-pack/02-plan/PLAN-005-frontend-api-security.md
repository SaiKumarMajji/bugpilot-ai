# PLAN-005 — Frontend API integration and security

Stage2 — Plan, no transport/middleware/source/env changed. Backend remains authorization/data-eligibility authority. PLAN-003 envelopes/errors/revisions/idempotency plus design-approved P4-API01 and P3-VC01 are forward contract source; synchronize OpenAPI/DTO tests during BE001/003/018 first. All authentication/GitHub/consent restrictions remain. No secret values accessed.

## Transport and configuration

One Axios instance/custom RTK Query baseQuery for durable DTO queries/mutations; catches unknown errors and returns typed data/error, never stores raw Axios config/headers/body in cache/error logs. Dedicated noncacheable auth and preview command methods reuse transport/security policy but never route access/CSRF credentials/approvedContextJson through Redux. No overlapping fetchBaseQuery/thunk server data layer; no global Axios instance shared with arbitrary URLs.

Base default /api/v1 same-origin; proposed public VITE_API_BASE_URL override only if deployed cross-origin must be explicitly reviewed/validated HTTPS origin+prefix, no credentials/query/user-controlled host. No env file added/edited now. All17 backend names remain backend-only, new design-approved GITHUB_CALLBACK_URL nonsecret backend config not a client credential. [Vite env guide](https://vite.dev/guide/env-and-mode) checked2026-12-29: VITE-prefixed values are browser-visible; never place DB/JWT/Gemini/GitHub secrets/key paths there.

Only relative approved API paths or configured API origin; reject absolute URLs from user/model and credential redirection. OAuth authorization URL separately allowlisted GitHub https host/path before navigation, returned safe provider URL only; no API Authorization header forwarded there. Copy request IDs safe, no raw original URL/query/body diagnostics. JSON content-type/Accept, browser-managed Origin, client never forges Origin. Proposed Axios30s ordinary timeout/60s I07 preparation<=backend45s budget; run start returns durable202 quickly, never await provider120s in frontend call. Timeouts proposals not measured SLA.

## Authentication bootstrap and refresh

1. Initial auth unknown ->restoring, hide private content/guard navigation; public landing/demo remain usable.
2. Dedicated A01 CSRF bootstrap and A04 cookie refresh (credentials=true), then A06 bearer safe current user. Token stored only JS memory vault; phase authenticated only after active session verified. Fresh login A03 after preauth bootstrap follows same safe identity establishment.
3. No/expired/revoked refresh401 ->anonymous, clear private memory and route sign-in with allowlisted internal return path. Network/DB503 ->unavailable with explicit Retry/sign-in, not endless loop or false anonymous redirect.
4. One refresh promise per tab, browser Web Locks coordinator where supported, optional BroadcastChannel messages only refresh-start/end/logout/session-invalidated (no tokens/CSRF/private DTOs). No localStorage token/lock payload. Across-tab race still backend CAS; loser409 REFRESH_CONFLICT must not clear winner cookie or revoke healthy session. After winner completion/cookie propagation permit at most one specific refresh retry, otherwise reauthenticate; fallback without Web Locks uses same bounded server-conflict behavior.
5. Session CSRF bound/stable across refresh; bootstrap once on explicit security expiry403, no recursive loop or automatic product mutation replay. Refresh/login/register/logout have dedicated methods excluded from generic401 interceptor.
6. Generic eligible GET/HEAD401 can coordinate one refresh then one safe read replay with original request cancellation/epoch checks. **No automatic product mutation replay**, including R01/I07/V01 after401/timeout/network. Refresh may renew session and show “Review and submit again”; preserve original operation intent for explicit reconciliation, never mint a new run key automatically.
7. Before sending new explicit action, known token expiry can trigger bounded refresh first; if auth succeeds this is first dispatch of action, not replay. Invalidated/cancelled action never sent after delayed refresh.

Only intended cookie auth/flow methods credentials=true: A01..05 and G01 as applicable. Private resource requests attach memory bearer; credentials=false limits cross-origin cookie attachment, but same-origin browser cookies may still travel, so backend must ignore ambient refresh cookie as resource authentication. Logout needs credentials=true to receive cookie clear plus bearer/session CSRF. No readable refresh token JSON. CORS exact frontend origin, required headers only, credentials allowed intentionally; expose safe X-Request-ID/Location/Retry-After. Browser scripts cannot inspect Set-Cookie. SameSite=Lax/Secure/__Host- depends on compatible same-site HTTPS/backend deployment; unrelated-domain cookie workarounds require approval, never silently weaken.

## DTOs, errors, revisions and replay

Success {success:true,data,meta}; failure {success:false,error:{code,message,retryable,fields?,retryAfterSeconds?,details?},meta:{requestId}}. meta.page for collections;204 has no JSON;303 server callback handled by browser, not Axios JSON. Use Zod response/boundary guards for security-critical DTOs, safe generic malformed-data error instead of trusting casts. No raw driver/provider/stack/hash/credential/config fields render.

| Situation/code | Frontend behavior |
| --- | --- |
|400VALIDATION_ERROR | Field path allowlist -> inline errors + first-invalid focus; no rejected values |
|401AUTH_REQUIRED | Bounded auth flow/read replay only; no indefinite interceptors |
|403CSRF_INVALID / ORIGIN_FORBIDDEN | Refresh security binding once where appropriate or explain deployment; no bypass/no automatic product replay |
|404RESOURCE_UNAVAILABLE / REPOSITORY_UNAVAILABLE / RESULT_UNAVAILABLE | Uniform unavailable/reauthorize guidance, conceal source; not foreign existence clue |
|409STATE_CONFLICT / RESOURCE_CONFLICT / EVIDENCE_DUPLICATE | Reconcile current owned state; duplicate existingResourceId only trusted after owner scope |
|409preview expired/consumed/idempotency/retry/result-not-ready | Specific reprepare/reconcile/status action; never fresh hidden provider dispatch |
|412PRECONDITION_FAILED /428REQUIRED | Read current revision, preserve only safe local unsaved edits for explicit compare/reapply; no last-write-wins |
|413/415 | Correct text/byte/type guidance; no file retry path |
|422COMPARISON_INVALID / VERIFICATION_INCOMPLETE | Inline supported JSON policy/check qualification, not AI fix |
|429RATE_LIMITED | Respect Retry-After/backoff; disable immediate repeated action |
|503CAPABILITY/DATA_POLICY/SERVICE/TRANSACTIONS unavailable | Keep non-AI features, explain safe capability/readiness; no provider/DB fallback |
|502/504/500/network/invalid shape | Safe banner/request ID; GET bounded retry allowed, uncertain mutation reconcile; no raw exception |
|Intentional abort | Stop loading silently or show action cancelled locally; no server-job cancellation claim |

X-Expected-Revision uses proper scope: case for case/evidence/preview/admission/cancel/answers/check/resolve, run for fix metadata, connection/repo disconnect own revision. Carry response meta.parentRevision/resourceRevision or fetch authoritative current resource. Opaque values not numeric. I01/R01/V01 only persistent Idempotency-Key+X-Operation-Created-At; random standard platform key16..128 allowlist, preserved exact body/header/time across user-approved transport reconciliation. Same key conflicting body409; retry window24h/future60s still policy proposals. Other writes use domain replay/conditional semantics, no invented durable key fields.

No auto mutation in React effects, RTK refetch, focus/online event or route mount. No generic retry wrapper for POST/PATCH/DELETE. On uncertain R01 receipt read case/runs, explicit same-key request only if volatile original intent known; after reload do not invent key to “resume”. Cancellation aborts client wait, R05 explicitly requests server cancellation without promising provider recall.

## Polling and cache security

Only accepted/running poll R03; initial3s/backoff to15s/jitter proposed, pause hidden/offline, one active subscription per view/query, stop terminal/inaccessible/logout. Respect429/Retry-After and do not fetch result in a tight409loop. No independent interval plus RTK polling duplication; use one controlled RTK polling interval or one hook scheduler, initial implementation choose controlled numeric interval prop supported installed API. [RTK polling docs](https://redux.js.org/toolkit/rtk-query/usage/polling) checked2026-12-29; focus listener setup/cleanup required. Avoid unverified latest dynamic-interval APIs.

AbortSignal goes to Axios; [Axios cancellation](https://axios-http.com/docs/cancellation) supports this approach. AuthEpoch + query IDs/request sequence guard late responses because abort alone races completion. On logout/actor change/delete/revoke: stop polling, abort, clear vault/forms/preview/sidepanes, reset private query state. No Redux persistence, IndexedDB/session/local storage/private service-worker cache, analytics/session replay, error payload logging or Redux DevTools of private state. Public demo cache isolated but may reset with app cache for simplicity. Browser bfcache/pageshow session invalidation must hide private content until revalidation; do not trust back navigation auth state.

## Rendering, links, clipboard and consent

All evidence/repo/AI code/patch/Markdown treated untrusted: render text nodes/pre/code, no dangerouslySetInnerHTML/eval/iframe/script/HTML parser or executable links. No Markdown/highlighter required; any future renderer needs sanitization/review/tests. External GitHub source link built from approved validated repo/SHA/path, fixed https GitHub origin, encode segments, rel=noopener/noreferrer; do not use model-provided href. Backend must reauthorize content, route guard cannot authorize.

Clipboard write only explicit user action on displayed authorized sanitized code/evidence; label unverified/not-run in adjacent UI, never secretly copy credentials/full hidden payload. Use plain text, no clipboard read/HTML. Clipboard denial safe feedback, no false Copied. If access lost disable/hide source/copy and clear cached sensitive text. User clipboard retention outside app cannot be automatically erased or guaranteed recalled.

P4-API01 approved exact approvedContextJson + providerBinding/answers/exclusions rendered inspectably; hash/expiry/consumption server-authoritative. Any edit/repo/model/policy change resets checked consent; no persisted acceptance, no auto renew. Eligibility UI can explain known public/private/blocked/unknown signals but no frontend override for confidential/private/PII/secrets. Public nonconfidential/synthetic-only policy explicit. No remote source URL/HTTP executor/schema fetch/upload/autoapply/run-code UI.

Proposed CSP/security headers and no unsafe script rendering verified later on actual host; do not claim XSS absent from React alone. Safe generic ErrorBoundary clears affected view/focus; screenshots/test reports synthetic/redacted. FET-01..24 plus prior TS-AUTHORITY/TH4 tests cover actual proof later; none executed as frontend tests in this task.
