# PLAN-001 — Security boundaries

Stage 2 — Plan; controls are proposed, not implemented/tested. References: [risk register](../01-understand/UNDERSTAND-003-risk-register.md), [business rules](../01-understand/UNDERSTAND-002-business-rules.md), [acceptance](../01-understand/UNDERSTAND-003-mvp-acceptance-criteria.md). Existing provider-policy findings are inherited from UNDERSTAND-003, not freshly verified. No external calls or secret reads occur in this task.

## Trust boundary diagram
```mermaid
flowchart TB
  subgraph Untrusted[Untrusted data and callers]
    Browser[Browser input and guest requests]
    Evidence[Text evidence and conditional files]
    Repo[Repository text and filenames]
    Output[GitHub and model responses]
  end
  subgraph Trusted[BugPilot server authority]
    Ingress[Size type origin auth and validation]
    Access[Current owner session and repo access]
    Policy[Allowed data and work budgets]
    Domain[Investigation lifecycle and reference checks]
    Egress[Fixed-origin adapters - no model tools]
  end
  DB[(Owned MongoDB state)]
  Secrets[Operator managed secrets - server only]
  Providers[External GitHub and Gemini]
  Browser --> Ingress
  Evidence --> Ingress
  Repo --> Policy
  Output --> Domain
  Ingress --> Access
  Access --> Policy
  Policy --> Domain
  Domain -->|authorized persistence| DB
  Domain --> Egress
  Secrets -.-> Egress
  Secrets -.-> Access
  Egress -->|only approved bounded payload| Providers
  Providers --> Output
```

Edges represent data/control boundaries, not permission to trust upstream content. Repo text must be acquired only through authorized GitHub retrieval, then validated/limited. The model returns candidate data; it never gains tool or database authority. Server operators/runtime are trusted to provision secrets; users/repository authors/AI are not. Raw secret values never cross into browser/model/fixture/log output.

## Boundary controls and planned verification
| Boundary | Validation / limits | Authorization and safe handling | Failure behavior | Risks and planned checks |
| --- | --- | --- | --- | --- |
| Browser -> server | Content type, finite body/query/ID bounds, scalar schemas; safe correlation; no arbitrary object queries | Verified actor/session; service owner-scoped lookup/write; response DTO excludes private fields | Safe 400/401/unavailable/limit errors; no false save | R-003..008; T-FR-AUTH-001/002/003, T-FR-WORK-001 |
| Guest -> demo | Fixture ID allowlist and cheap rate limits; no arbitrary input into live runs | Distinct guest context never treated as real actor; immutable synthetic source/output | Deny real resource actions; labeled static/unavailable mode | R-022; T-FR-DEMO-001 |
| Evidence -> case/provider | Bounded text, safe preview/redaction; uploaded files disabled baseline | Owner checks on evidence plus parent; informed action AND allowed-data policy; no secret/log dumps | Reject/hold disallowed content; deletion blocks reuse and late publication | R-001/009/013/014; T-FR-EVID-001/003, T-FR-DELETE-001 |
| Server -> MongoDB | Explicit query construction, validated IDs/scalars and bounded results; no user operators | Module-owned models; owner/state/run guards on reads/writes, least-privilege DB access | DB outage disables durable work/readiness; no raw driver/cast output | R-004/005/015/016; T-FR-SYS-001 and DB fault tests |
| Server -> GitHub | Fixed trusted API destinations, validated repo paths/commit, bounded list/file bytes and pagination | Current app/user/repo intersection, short-lived credential custody, read only; token does not prove end-user ownership | Fail closed on uncertain/revoked access; no fallback to app-wide install | R-002/010/013/014; T-FR-GITHUB-001..004 |
| GitHub -> context | Validate API shape, identity/ref/size/type; do not follow arbitrary download/submodule/symlink destinations | Preserve selected immutable revision and source provenance; deny secret-like/unsupported files | Visible omission, unavailable or partial context, never latest-content substitution | R-010/011/012; EC-GH-09/10/14/15/16 |
| Context -> Gemini | Approved data categories/provider policy, finite input/output/token/time/retry budgets; minimal context | Explicit user-reviewed action cannot override disallowed private-data policy; no credentials or tools supplied | Block send if privacy/model/budget uncertain; safe draft/history remain | R-001/008/012/018; provider spy + T-FR-EVID-003/T-FR-AI-003 |
| Gemini -> domain | Parse/validate structure/size then evidence ID/commit/path/range and support | Candidate hypotheses only; no arbitrary commands, writes, fetches or resolution fields accepted as authority | Reject invalid output or valid useful partial with limitations | R-011/012/024; T-FR-REF-001, T-FR-CAUSE-001, T-FR-TEST-001 |
| Domain -> browser | Safe DTO/inert code/text, validated link destinations, private no-store policy | Recheck source/derived-result access; no session/provider credentials or secret config | Safe limitation instead of inaccessible excerpt; no unsafe HTML | R-006/013/014/023; rendering and cross-user view tests |
| Operator/runtime -> app | Typed env validation, restricted key file path outside served/build content, safe lifecycle | No secret files committed/copied into artifacts; secrets only to owning server component | Invalid core startup stops; invalid feature disables capability safely | R-013/017/019; config/redaction/startup tests |
| Deletion/disconnect -> in-flight work | Durable nonpublication guards/current access check; cancellation attempts | Content unavailable before cleanup complete; purge derivatives, not just metadata | Late result discarded; failed purge pending and inaccessible | R-014/015; cancellation/delete/revoke race matrix |

## Authentication and browser token strategy (proposed ADR-004)
- Retain existing bcryptjs/jsonwebtoken and separate access/refresh secret names. Hash passwords with approved work policy and supported input limits, reject unsafe/truncating input rather than silently alter credentials. Never build custom cryptography.
- Recommend short-lived access JWT in browser memory only, sent explicitly as bearer credential. Refresh JWT in an HttpOnly cookie; production Secure, host-only, approved SameSite/path lifetime. No token in localStorage/sessionStorage/URLs; no refresh token returned in JSON. Token/user outputs are excluded from request/result logging.
- Validate explicit allowed token algorithm, issuer/audience/purpose, expiration and bound active session. Keep application access/refresh purposes and GitHub app credentials separate. Use existing established library; never infer access from unverified payload decoding.
- Protected actions check current session state so logout/revocation invalidates even otherwise unexpired access tokens. DB unavailable -> deny protected operation safely; do not accept stateless access to bypass revoked-session checks.
- Recommend a same-origin or same-site frontend/backend deployment with exact CORS where cross-origin dev is needed. Secure refresh-cookie behavior must be validated on chosen host/browser. Cross-site deployment is an approval gate; do not automatically choose permissive cookies or wildcard CORS to make it work.
- CSRF/origin protections cover refresh/logout and other cookie-bearing mutations; login has origin/login-CSRF protection too. Use an approved session-bound CSRF token/header arrangement where required, never assume CORS/SameSite alone proves request intent. OAuth callback has separate one-time initiating-session state; no SPA-header requirement that breaks a legitimate redirect.

### Refresh concurrency and revocation
Recommend atomic refresh consumption/rotation against persistent session state; no raw refresh credentials stored in application records/logs. At most one winner issues replacement for a consumed generation. Client single-flight coordinates same-tab refresh and a cross-tab coordination strategy is evaluated before auth implementation. Server must still handle races; a stale concurrent response cannot clear a cookie established by the winner or mint uncontrolled replacement credentials.

Consumed/expired/revoked token never issues new access. Distinguish a bounded legitimate concurrent retry state from a genuinely invalid/revoked session in user feedback; do not blindly revoke an entire healthy session on the first concurrent loser. Conversely, do not accept reused old tokens to hide concurrency bugs. Exact replay-detection/rotation race policy is **OPEN** (H-04/C-02), with EC-AUTH-06/07 acceptance before implementation sign-off. If the only successful refresh response is lost and safe recovery cannot be established, report uncertainty/re-authenticate, not retain plaintext tokens or claim successful renewal. No bespoke cryptographic protocol or token-at-rest mechanism is designed here.

Logout persists session invalidation before claiming server sign-out, clears the refresh cookie and private UI/cache, and denies future access/refresh reuse. If invalidation fails, UI can hide private views but must report server revocation unconfirmed. Other sessions/account-wide logout/account recovery remain explicit product-policy choices, not unrequested new features.

## Ownership, repository access and data custody
A personal workspace is one account's resource scope, not a shared tenant feature. Services take authenticated actor context and validated identifiers; caller-supplied owner/user ID never grants authority. All nested evidence/results/checks/downloads/status/cancel/delete actions enforce parent ownership and availability; no generic authenticated-only evidence endpoint. Use same inaccessible response for foreign and missing objects where disclosure matters.

GitHub app identity, GitHub user identity and BugPilot identity remain distinct. Associate the GitHub connection through an explicit session-bound authorization flow and use current user/app/repo access. Installation IDs are identifiers, not bearer authority. GITHUB_INSTALLATION_ID never authorizes every user. Fixed read-only content/metadata permissions only; no repository writes or permission escalation. PLAN-004 must settle token custody/renewal, revocation observation and user/installation read choice. If durable provider tokens need new protection configuration, require approval rather than quietly storing them unprotected.

On disconnect/current access uncertainty, block new source reads and source-derived result display; check immediately before further network stages/publication. Local invalidation is immediate, external revocation detection may depend on revalidation design; do not promise unobservable instant remote revocation. Already-sent model input cannot be recalled. Exact historical excerpt retention/purge and allowed metadata display remain H-03/C-04 gates.

Allowed external data is independently evaluated from authorization/consent. R-001/X-01 remain OPEN: prior assessment found an unpaid-provider/privacy conflict. This plan does not reverify policies, remove private repo support, approve sensitive transmissions, switch providers or enable billing. Use safe rejection until an approved policy permits the payload; non-sensitive synthetic demonstration is a proposed restricted use case needing approval.

## Specific threat defenses
- **NoSQL injection:** allowlist scalar inputs, reject object-shaped IDs/operators, construct queries explicitly and apply owner/state guards; ODM types alone insufficient.
- **XSS:** render evidence/repo/model code as inert text; avoid raw HTML, scriptable links and unsafe preview MIME. Validate any future Markdown sanitizer; no new renderer dependency here.
- **SSRF/path traversal:** no arbitrary evidence URLs, model-directed fetch, remote schema refs or submodule downloads. Paths must remain within selected authorized repo; secret key/storage paths never derived from browser filenames. Restrict redirects and credential forwarding.
- **Prompt injection:** untrusted text cannot change instruction hierarchy, permissions, retrieval scope or tool access. No model-side autonomous tools. Schema/value/source checks plus safe renderer, not prompts alone.
- **Upload attack:** no multipart baseline; if enabled later, approved types/actual content/size/count/storage and private authorized downloads first. No executable HTML/SVG previews or archives by default.
- **Abuse/resource growth:** cheap preparse limit, auth attempt throttling, per-case/account/global admission and bounded polling/context/output/history/retries/deadlines. Persistent active-run/usage state prevents restart resetting critical budgets; no unlimited backlog.
- **Secrets/logging:** log safe route label/status/code/timing/correlation only, not original URL/query/body/cookies/headers/private paths. Callback codes and database/provider exception messages are sensitive. Secret scanning aids review but is not an absence guarantee.
- **Verification fraud/staleness:** pass/fail/inconclusive/not-run attributed to actual user check. AI suggestions/test drafts cannot set verified/resolved. Relevant failures/context changes invalidate current resolution; immutable revision/provenance preserved only where retention policy permits.

## Security approval and proof gates
ADR-004 browser/session strategy, ADR-006 execution guards, ADR-007 retention/evidence policy and new config additions need human review. C-02..05 design decisions block affected backend implementation; C-06..08 remain live/public/private-data release gates. Planned tests use synthetic credentials/inert malicious content and do not execute user code or access paid services. No security test is claimed executed by writing these documents.
