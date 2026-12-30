# PLAN-003 — Endpoint inventory

Stage 2 — Plan; proposed contracts, not implemented endpoints. User-approved scope includes deterministic API comparison and static guest demo. Auth and exact context-consent flow approved in this session; concrete settings/schema amendment remain reviewable. Backend implementation and testing precede frontend features. All paths below include /api/v1; OpenAPI server already includes that prefix.

## Counts and implementation order

| Module | Count | Boundary |
| --- | ---: | --- |
| Health | 2 | Minimal infrastructure status |
| Authentication | 6 | Explicit DTOs; scoped authority |
| GitHub | 9 | Explicit DTOs; scoped authority |
| Investigations | 7 | Explicit DTOs; scoped authority |
| Evidence | 4 | Explicit DTOs; scoped authority |
| Executions | 7 | Explicit DTOs; scoped authority |
| Verification | 4 | Explicit DTOs; scoped authority |
| API comparison | 1 | Explicit DTOs; scoped authority |
| Static demo | 2 | Immutable synthetic fixtures; no account/DB/provider |

Total: **42 operations, 33 paths**. Priority P0 infrastructure, P1 auth, P2 case/GitHub/evidence, P3 execution/verification, P4 comparison/demo; this is sequencing, not optionality. Personal workspace is implicit; auth/me supplies identity. No generic session/user/workspace/control CRUD.

## Shared rules inherited by every applicable operation

Private operations require active persisted session plus exact owner/live-parent/reference checks (VR-OWNER); foreign and missing resources share404. Cookie-only auth is rejected on bearer resource routes. OAuth callback instead requires its one-time initiating-session binding. Auth public/bootstrap has Origin protections, not resource ownership. Public demo/health never query private data. All body/query/path/header inputs use VR-JSON/FIELDS/ID/TEXT and relevant refinements in validation document. Unknown queries rejected; source references never authorize broader retrieval. Every private read rechecks access, including nested result/source/fix/check content.

Every operation permits optional safe X-Request-ID and returns its authoritative counterpart. JSON body -> Content-Type:application/json and Accept:application/json; no body on204. Browser mutations require approved Origin; cookie/preauth paths require CSRF as specified. Private/auth responses no-store. Errors below are HTTP status sets; exact applicable stable codes are in the validation catalog and reusable OpenAPI responses. Transport ingress431 can precede structured handling. Rate categories and numeric proposals are in security document. TP-EP-* tests are planned, NOT RUN. DB descriptions name conceptual work, never public collection CRUD; transaction=true requires approved topology with no fallback and no upstream call inside callbacks.

## EP-H01 — Report process liveness without dependency details.

| Attribute | Contract |
| --- | --- |
| Module / priority | Health / P0 |
| Method / path / operationId | GET /api/v1/health/live / getLiveness |
| Authentication / authority | public; No private data |
| Headers | X-Request-ID optional |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200; Health |
| Possible HTTP errors | 429, 500; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-PUBLIC; aggregate account/IP and durable AI controls also apply |
| Database operations | None. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-SYS-001 / EC-SYS-08 |
| Planned tests | TP-EP-H01; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-H02 — Report core readiness, including DB and required transaction/coordinator capability.

| Attribute | Contract |
| --- | --- |
| Module / priority | Health / P0 |
| Method / path / operationId | GET /api/v1/health/ready / getReadiness |
| Authentication / authority | public; No private data |
| Headers | X-Request-ID optional |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200/503; Health |
| Possible HTTP errors | 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-PUBLIC; aggregate account/IP and durable AI controls also apply |
| Database operations | Read cached core readiness only; no live provider probe. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-SYS-001 / EC-SYS-01, EC-SYS-06 |
| Planned tests | TP-EP-H02; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-A01 — Get a short-lived preauthentication/session CSRF token and binding cookie as needed.

| Attribute | Contract |
| --- | --- |
| Module / priority | Authentication / P1 |
| Method / path / operationId | GET /api/v1/auth/csrf / bootstrapCsrf |
| Authentication / authority | public; No private data |
| Headers | X-Request-ID optional |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200; Csrf |
| Possible HTTP errors | 400, 429, 500; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-CSRF; aggregate account/IP and durable AI controls also apply |
| Database operations | Optional session/account validity read for existing refresh cookie; bounded ephemeral CSRF state only. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-AUTH-001, FR-AUTH-002 / EC-AUTH-06 |
| Planned tests | TP-EP-A01; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-A02 — Process registration with a uniform sign-in receipt for new and duplicate email.

| Attribute | Contract |
| --- | --- |
| Module / priority | Authentication / P1 |
| Method / path / operationId | POST /api/v1/auth/register / registerUser |
| Authentication / authority | preauth; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; X-CSRF-Token + documented binding |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | RegistrationInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; resource-specific OpenAPI limits |
| Success | 200; RegistrationReceipt |
| Possible HTTP errors | 400, 401, 403, 409, 413, 415, 429, 500, 503; see code applicability catalog |
| Business rules | BR-027; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-AUTH; aggregate account/IP and durable AI controls also apply |
| Database operations | Hash outside transaction; unique normalized-email users insert or same generic receipt; no session issued. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-AUTH-001 / EC-AUTH-01, EC-AUTH-02, EC-AUTH-03, EC-AUTH-09 |
| Planned tests | TP-EP-A02; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-A03 — Authenticate credentials, create a session and return memory-only access plus refresh cookie.

| Attribute | Contract |
| --- | --- |
| Module / priority | Authentication / P1 |
| Method / path / operationId | POST /api/v1/auth/login / loginUser |
| Authentication / authority | preauth; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; X-CSRF-Token + documented binding |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | LoginInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; resource-specific OpenAPI limits |
| Success | 200; Authentication |
| Possible HTTP errors | 400, 401, 403, 409, 413, 415, 429, 500, 503; see code applicability catalog |
| Business rules | BR-024, BR-027; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-AUTH; aggregate account/IP and durable AI controls also apply |
| Database operations | Credential read/verify then account gate/session-cap fence and auth_sessions insert; commit before credential response. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-AUTH-001, FR-AUTH-002 / EC-AUTH-01, EC-AUTH-03, EC-AUTH-09 |
| Planned tests | TP-EP-A03; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-A04 — Rotate an eligible refresh credential once and issue new access.

| Attribute | Contract |
| --- | --- |
| Module / priority | Authentication / P1 |
| Method / path / operationId | POST /api/v1/auth/refresh / refreshAccess |
| Authentication / authority | refresh; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; X-CSRF-Token + documented binding |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | EmptyInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; resource-specific OpenAPI limits |
| Success | 200; Authentication |
| Possible HTTP errors | 400, 401, 403, 409, 413, 415, 429, 500, 503; see code applicability catalog |
| Business rules | BR-024; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-REFRESH; aggregate account/IP and durable AI controls also apply |
| Database operations | Session digest/rotation CAS with account active gate; predecessor denied; losing race never clears winner cookie. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-AUTH-002 / EC-AUTH-04, EC-AUTH-05, EC-AUTH-06 |
| Planned tests | TP-EP-A04; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-A05 — Persist current-session revocation and clear refresh/private client state.

| Attribute | Contract |
| --- | --- |
| Module / priority | Authentication / P1 |
| Method / path / operationId | POST /api/v1/auth/logout / logoutUser |
| Authentication / authority | bearer_csrf; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-CSRF-Token + documented binding |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | EmptyInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; resource-specific OpenAPI limits |
| Success | 204; no JSON body |
| Possible HTTP errors | 400, 401, 403, 404, 409, 413, 415, 429, 500, 503; see code applicability catalog |
| Business rules | BR-024; workflow details in contracts |
| Idempotency | Final session state idempotent; no guaranteed repeated 204. |
| Rate / budgets | RL-REFRESH; aggregate account/IP and durable AI controls also apply |
| Database operations | Revoke own auth_sessions; 204 only after acknowledgement. Repeat with revoked credential is 401 and creates no access. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-AUTH-003 / EC-AUTH-07, EC-AUTH-10 |
| Planned tests | TP-EP-A05; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-A06 — Return safe own identity and capability/policy disclosure.

| Attribute | Contract |
| --- | --- |
| Module / priority | Authentication / P1 |
| Method / path / operationId | GET /api/v1/auth/me / getCurrentUser |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200; CurrentUser |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned account/session read plus safe configured capability summary; no GitHub/Gemini probe. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-SET-001, FR-WORK-001 / EC-OPT-04, EC-AUTH-08 |
| Planned tests | TP-EP-A06; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-G01 — Create an owner/session-bound one-time authorization URL.

| Attribute | Contract |
| --- | --- |
| Module / priority | GitHub / P2 |
| Method / path / operationId | POST /api/v1/github/authorizations / startGithubAuthorization |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | EmptyInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-GITHUB/PATH |
| Success | 200; AuthorizationStart |
| Possible HTTP errors | 400, 401, 403, 404, 409, 413, 415, 429, 500, 503; see code applicability catalog |
| Business rules | BR-002, BR-003; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GITHUB-AUTH; aggregate account/IP and durable AI controls also apply |
| Database operations | Read active actor/session; bounded ephemeral one-time state/cookie. No persistent schema change. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-GITHUB-001 / EC-GH-17 |
| Planned tests | TP-EP-G01; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-G02 — Consume bound OAuth state once, associate authorized identity, redirect to fixed client destination.

| Attribute | Contract |
| --- | --- |
| Module / priority | GitHub / P2 |
| Method / path / operationId | GET /api/v1/github/callback / completeGithubAuthorization |
| Authentication / authority | oauth_callback; One-time binding + active initiating session; association only for its actor |
| Headers | X-Request-ID optional |
| Path parameters | none |
| Query | state required, code optional, error optional |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-GITHUB/PATH |
| Success | 303; no JSON body |
| Possible HTTP errors | 400, 403, 429, 500, 503; see code applicability catalog |
| Business rules | BR-002, BR-003; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GITHUB-AUTH; aggregate account/IP and durable AI controls also apply |
| Database operations | Consume ephemeral state; exchange outside transaction; owner-scoped connection association/update only with approved credential custody. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-GITHUB-001 / EC-GH-04, EC-GH-17 |
| Planned tests | TP-EP-G02; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-G03 — Return own local connection and bounded last-observed installation snapshots.

| Attribute | Contract |
| --- | --- |
| Module / priority | GitHub / P2 |
| Method / path / operationId | GET /api/v1/github/connection / getGithubConnection |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-GITHUB/PATH |
| Success | 200; Connection |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-002; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GITHUB; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned github_connections read; installation snapshots marked by verifiedAt/availability, never permission proof. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-GITHUB-001, FR-GITHUB-004 / EC-GH-02, EC-GH-04 |
| Planned tests | TP-EP-G03; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-G04 — Block local connection/source access and clear stored provider authorization.

| Attribute | Contract |
| --- | --- |
| Module / priority | GitHub / P2 |
| Method / path / operationId | DELETE /api/v1/github/connection / disconnectGithubConnection |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer; X-Expected-Revision (connection) |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-REV; VR-GITHUB/PATH |
| Success | 204; no JSON body |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-018; workflow details in contracts |
| Idempotency | Already locally disconnected is no-effect 204 after owner check. |
| Rate / budgets | RL-GITHUB; aggregate account/IP and durable AI controls also apply |
| Database operations | Own connection status/accessEpoch and protected credential removal; invalidate local access, cleanup gated separately. No global uninstall. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-GITHUB-004 / EC-GH-02, EC-GH-18 |
| Planned tests | TP-EP-G04; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-G05 — List only currently accessible repositories for an authorized user installation.

| Attribute | Contract |
| --- | --- |
| Module / priority | GitHub / P2 |
| Method / path / operationId | GET /api/v1/github/installations/{installationId}/repositories / listAccessibleRepositories |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | installationId required |
| Query | cursor optional, limit optional |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-GITHUB/PATH |
| Success | 200; AccessibleRepository items + meta.page |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 502, 503, 504; see code applicability catalog |
| Business rules | BR-002, BR-003; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GITHUB; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned association read, fresh user/app/install verification and bounded read-only provider page; no local grant from configured ID. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-GITHUB-001, FR-GITHUB-002 / EC-OWN-03, EC-GH-04, EC-GH-11 |
| Planned tests | TP-EP-G05; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-G06 — Connect one currently authorized stable GitHub repository.

| Attribute | Contract |
| --- | --- |
| Module / priority | GitHub / P2 |
| Method / path / operationId | POST /api/v1/repositories / connectRepository |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | ConnectRepositoryInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-GITHUB/PATH |
| Success | 201/200; Repository |
| Possible HTTP errors | 400, 401, 403, 404, 409, 413, 415, 429, 500, 502, 503, 504; see code applicability catalog |
| Business rules | BR-002, BR-003; workflow details in contracts |
| Idempotency | Domain unique owner/stable repository ID; no extra request-key field. |
| Rate / budgets | RL-GITHUB; aggregate account/IP and durable AI controls also apply |
| Database operations | Provider read outside transaction, then user/link access fence and owner/repo unique upsert/insert. Existing same association returns 200. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-GITHUB-001, FR-GITHUB-002 / EC-GH-01, EC-GH-03, EC-GH-06 |
| Planned tests | TP-EP-G06; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-G07 — List own connected/unavailable metadata, redacting inaccessible provider fields.

| Attribute | Contract |
| --- | --- |
| Module / priority | GitHub / P2 |
| Method / path / operationId | GET /api/v1/repositories / listConnectedRepositories |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | none |
| Query | cursor optional, limit optional, state optional |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-GITHUB/PATH |
| Success | 200; Repository items + meta.page |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | ownerId/state history query (IX-07); safe metadata only, no code content. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-GITHUB-002, FR-WORK-001 / EC-GH-06, EC-OWN-03 |
| Planned tests | TP-EP-G07; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-G08 — Read a bounded current branch page for an authorized connected repository.

| Attribute | Contract |
| --- | --- |
| Module / priority | GitHub / P2 |
| Method / path / operationId | GET /api/v1/repositories/{repositoryId}/branches / listRepositoryBranches |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | repositoryId required |
| Query | cursor optional, limit optional |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-GITHUB/PATH |
| Success | 200; Branch items + meta.page |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 502, 503, 504; see code applicability catalog |
| Business rules | BR-011; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GITHUB; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned repository/link read and fresh access proof; provider branch page. Selection later re-resolves exact commit. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-GITHUB-002 / EC-GH-07, EC-GH-08, EC-GH-11 |
| Planned tests | TP-EP-G08; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-G09 — Disconnect one owned repository locally without deleting user case notes.

| Attribute | Contract |
| --- | --- |
| Module / priority | GitHub / P2 |
| Method / path / operationId | DELETE /api/v1/repositories/{repositoryId} / disconnectRepository |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer; X-Expected-Revision (repository) |
| Path parameters | repositoryId required |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-REV; VR-GITHUB/PATH |
| Success | 204; no JSON body |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-018; workflow details in contracts |
| Idempotency | Already locally disconnected is no-effect 204. |
| Rate / budgets | RL-GITHUB; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned repository status/accessEpoch fence; block dependent views/publication and schedule approved cached-content cleanup. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-GITHUB-004 / EC-GH-18 |
| Planned tests | TP-EP-G09; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-I01 — Create a minimal owned natural-language draft.

| Attribute | Contract |
| --- | --- |
| Module / priority | Investigations / P2 |
| Method / path / operationId | POST /api/v1/investigations / createInvestigation |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; Idempotency-Key + X-Operation-Created-At |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | CreateInvestigationInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-KEY; resource-specific OpenAPI limits |
| Success | 201/200; Investigation |
| Possible HTTP errors | 400, 401, 403, 404, 409, 413, 415, 429, 500, 503; see code applicability catalog |
| Business rules | BR-004, BR-023; workflow details in contracts |
| Idempotency | persistent |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | users cap fence plus unique owner/create-key investigations insert (IX-10); optional repo validation outside transaction then local epoch check. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-INV-001, FR-INV-002 / EC-IN-01, EC-IN-03, EC-IN-06, EC-IN-07 |
| Planned tests | TP-EP-I01; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-I02 — Browse own live history with basic bounded status/date filters.

| Attribute | Contract |
| --- | --- |
| Module / priority | Investigations / P2 |
| Method / path / operationId | GET /api/v1/investigations / listInvestigations |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | none |
| Query | cursor optional, limit optional, status optional, createdFrom optional, createdTo optional |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200; InvestigationSummary items + meta.page |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | owner/live scoped creation cursor and optional status/date filter (IX-08/09); no q/regex/search expansion. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-HIST-001, FR-WORK-001 / EC-OWN-01, EC-UI-01 |
| Planned tests | TP-EP-I02; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-I03 — Return owned current draft/detail or minimal deletion receipt.

| Attribute | Contract |
| --- | --- |
| Module / priority | Investigations / P2 |
| Method / path / operationId | GET /api/v1/investigations/{investigationId} / getInvestigation |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200; InvestigationView |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned parent and bounded same-owner run/check/cleanup enrichment; pending/purged parent returns no content. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-HIST-001, FR-INV-001, FR-DELETE-001 / EC-OWN-01, EC-OWN-04, EC-SYS-01 |
| Planned tests | TP-EP-I03; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-I04 — Edit allowlisted context; resolve selected branch to a captured commit.

| Attribute | Contract |
| --- | --- |
| Module / priority | Investigations / P2 |
| Method / path / operationId | PATCH /api/v1/investigations/{investigationId} / updateInvestigation |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | PatchInvestigationInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; resource-specific OpenAPI limits |
| Success | 200; Investigation |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 428, 429, 500, 502, 503, 504; see code applicability catalog |
| Business rules | BR-007, BR-011, BR-016; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Parent/version CAS and context invalidation, optional current-run cancel/control release; repo resolve outside transaction then access epoch checks. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-INV-001, FR-GITHUB-002, FR-VERIFY-002 / EC-IN-08, EC-GH-08, EC-GH-14 |
| Planned tests | TP-EP-I04; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-I05 — Commit an access barrier and start resumable verified local purge.

| Attribute | Contract |
| --- | --- |
| Module / priority | Investigations / P4 |
| Method / path / operationId | DELETE /api/v1/investigations/{investigationId} / deleteInvestigation |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-REV; resource-specific OpenAPI limits |
| Success | 202/200; Deletion |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-017; workflow details in contracts |
| Idempotency | Same owner pending/purged receipt before stale revision comparison; no upsert. |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Parent pending/context/version barrier plus active-run cancel/control decrement; bounded cascade outside transaction. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-DELETE-001 / EC-SYS-09, EC-EV-10 |
| Planned tests | TP-EP-I05; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-I06 — Explicitly reopen user-reported resolution without rerunning AI.

| Attribute | Contract |
| --- | --- |
| Module / priority | Investigations / P3 |
| Method / path / operationId | POST /api/v1/investigations/{investigationId}/reopen / reopenInvestigation |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | EmptyInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; resource-specific OpenAPI limits |
| Success | 200; Investigation |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-016; workflow details in contracts |
| Idempotency | Already open is no-effect 200. |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned current case CAS, open status/clear resolved pointer; preserve permitted verification history. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-VERIFY-002, FR-HIST-001 / EC-FIX-07, EC-FIX-08 |
| Planned tests | TP-EP-I06; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-I07 — Prepare exact bounded evidence/source context for review before any AI send.

| Attribute | Contract |
| --- | --- |
| Module / priority | Investigations / P3 |
| Method / path / operationId | POST /api/v1/investigations/{investigationId}/context-previews / prepareInvestigationContext |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | PreviewInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; VR-CONTEXT/GITHUB/PATH |
| Success | 200; ContextPreview |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 428, 429, 500, 502, 503, 504; see code applicability catalog |
| Business rules | BR-007, BR-021, BR-022; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-CONTEXT; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned live context/evidence and fresh repo access; fixed-commit source reads; ephemeral owner-bound preview only, no new collection. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-GITHUB-003, FR-EVID-003, FR-INV-002 / EC-GH-09, EC-GH-16, EC-AI-10, EC-AI-11 |
| Planned tests | TP-EP-I07; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-E01 — Add previewed/redacted bounded text evidence; files are not accepted.

| Attribute | Contract |
| --- | --- |
| Module / priority | Evidence / P2 |
| Method / path / operationId | POST /api/v1/investigations/{investigationId}/evidence / addTextEvidence |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | EvidenceInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; resource-specific OpenAPI limits |
| Success | 201; Evidence |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-006, BR-022; workflow details in contracts |
| Idempotency | Conditional mutation; exact same kind/role/text duplicate returns 409 with owned existing ID, no new key field. |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Case caps/owner fence, text evidence insert and counter/context update, invalidate affected run/resolution in one transaction. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-EVID-001, FR-EVID-003 / EC-EV-02, EC-EV-05, EC-EV-09, EC-EV-12 |
| Planned tests | TP-EP-E01; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-E02 — List bounded owned text/comparison metadata without raw content.

| Attribute | Contract |
| --- | --- |
| Module / priority | Evidence / P2 |
| Method / path / operationId | GET /api/v1/investigations/{investigationId}/evidence / listEvidence |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | investigationId required |
| Query | cursor optional, limit optional |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200; EvidenceSummary items + meta.page |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Live parent plus scoped evidence history (IX-12), no raw text in list. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-EVID-001, FR-WORK-001 / EC-OWN-02, EC-EV-11 |
| Planned tests | TP-EP-E02; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-E03 — Return authorized text content or stored comparison artifact as inert JSON.

| Attribute | Contract |
| --- | --- |
| Module / priority | Evidence / P2 |
| Method / path / operationId | GET /api/v1/investigations/{investigationId}/evidence/{evidenceId} / getEvidence |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | investigationId required, evidenceId required |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200; EvidenceDetail |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Parent/owner/scoped child read; comparison input refs validated, source-restricted content gated. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-EVID-001, FR-API-001 / EC-EV-11, EC-OWN-02 |
| Planned tests | TP-EP-E03; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-E04 — Block one evidence item and invalidate/purge dependent sensitive artifacts.

| Attribute | Contract |
| --- | --- |
| Module / priority | Evidence / P4 |
| Method / path / operationId | DELETE /api/v1/investigations/{investigationId}/evidence/{evidenceId} / removeEvidence |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required, evidenceId required |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-REV; resource-specific OpenAPI limits |
| Success | 202; Deletion |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-006, BR-017; workflow details in contracts |
| Idempotency | Existing pending item returns receipt, missing/foreign uniformly 404. |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Child pending plus parent counters/context/run/resolution guard transaction; cleanup outside transaction, case cleanupPending reports progress. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-DELETE-001, FR-EVID-001 / EC-EV-10, EC-SYS-09 |
| Planned tests | TP-EP-E04; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-R01 — Admit one logical AI execution after exact preview consent, including deliberate eligible retry.

| Attribute | Contract |
| --- | --- |
| Module / priority | Executions / P3 |
| Method / path / operationId | POST /api/v1/investigations/{investigationId}/runs / startInvestigationRun |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation); Idempotency-Key + X-Operation-Created-At |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | StartRunInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; VR-KEY; VR-RUN/CONTEXT/REF |
| Success | 202; Run |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-007, BR-008, BR-010, BR-022; workflow details in contracts |
| Idempotency | persistent |
| Rate / budgets | RL-AI; aggregate account/IP and durable AI controls also apply |
| Database operations | Unique run admission/case pointers/active control reservation transaction (IX-13..17); freeze preview input/source; dispatch only after commit. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-INV-003, FR-AI-001, FR-AI-002, FR-AI-003, FR-EVID-003 / EC-IN-07, EC-AI-03, EC-AI-11, EC-AI-12 |
| Planned tests | TP-EP-R01; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-R02 — List own bounded attempt summaries.

| Attribute | Contract |
| --- | --- |
| Module / priority | Executions / P3 |
| Method / path / operationId | GET /api/v1/investigations/{investigationId}/runs / listInvestigationRuns |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | investigationId required |
| Query | cursor optional, limit optional |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-RUN/CONTEXT/REF |
| Success | 200; Run items + meta.page |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned live parent then case/owner attempt order (IX-13). |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-HIST-001, FR-INV-003 / EC-OWN-01, EC-SYS-06 |
| Planned tests | TP-EP-R02; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-R03 — Read status, terminal safe failure and bounded clarification questions.

| Attribute | Contract |
| --- | --- |
| Module / priority | Executions / P3 |
| Method / path / operationId | GET /api/v1/investigations/{investigationId}/runs/{runId} / getInvestigationRun |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | investigationId required, runId required |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-RUN/CONTEXT/REF |
| Success | 200; Run |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-POLL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned live parent and run; return safe status even if result content purged, no hidden AI call. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-INV-003, FR-AI-001, FR-SYS-001 / EC-AI-04, EC-AI-13, EC-SYS-06 |
| Planned tests | TP-EP-R03; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-R04 — Return one bounded validated analysis with hypotheses, references, fixes and unrun tests.

| Attribute | Contract |
| --- | --- |
| Module / priority | Executions / P3 |
| Method / path / operationId | GET /api/v1/investigations/{investigationId}/runs/{runId}/result / getInvestigationResult |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | investigationId required, runId required |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-RUN/CONTEXT/REF |
| Success | 200; AnalysisResult |
| Possible HTTP errors | 400, 401, 403, 404, 409, 429, 500, 503; see code applicability catalog |
| Business rules | BR-012, BR-013, BR-014; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned permitted result/source/support graph; enforce current repo access, provenance and excerpt aggregate cap. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-REF-001, FR-CAUSE-001, FR-FIX-001, FR-TEST-001 / EC-AI-06, EC-AI-07, EC-FIX-02, EC-FIX-04 |
| Planned tests | TP-EP-R04; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-R05 — Make an active run nonpublishable and request best-effort upstream abort.

| Attribute | Contract |
| --- | --- |
| Module / priority | Executions / P3 |
| Method / path / operationId | POST /api/v1/investigations/{investigationId}/runs/{runId}/cancel / cancelInvestigationRun |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required, runId required |
| Query | none; unexpected query rejected |
| Body | EmptyInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; VR-RUN/CONTEXT/REF |
| Success | 200; Run |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-009; workflow details in contracts |
| Idempotency | Already terminal is no-effect current status; no promised upstream termination. |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Run active flip/parent pointer/control decrement transaction; abort handle advisory outside transaction. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-INV-003 / EC-AI-14, EC-SYS-05 |
| Planned tests | TP-EP-R05; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-R06 — Submit all outstanding answers/skips once and update owned context without automatic generation.

| Attribute | Contract |
| --- | --- |
| Module / priority | Executions / P3 |
| Method / path / operationId | POST /api/v1/investigations/{investigationId}/runs/{runId}/clarifications / answerClarifications |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required, runId required |
| Query | none; unexpected query rejected |
| Body | AnswersInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; VR-RUN/CONTEXT/REF |
| Success | 200; AnswersReceipt |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-004, BR-007; workflow details in contracts |
| Idempotency | Exact already-recorded answer/skip batch replays safely; different/stale batch 409, no second context bump. |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Bounded run interaction CAS plus case context/version/reopen transaction; next explicit preview/run consumes changed context. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-AI-001, FR-INV-001 / EC-IN-05, EC-AI-08, EC-AI-15 |
| Planned tests | TP-EP-R06; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-R07 — Record local review/rejection or attributed application report; never apply code.

| Attribute | Contract |
| --- | --- |
| Module / priority | Executions / P3 |
| Method / path / operationId | PATCH /api/v1/investigations/{investigationId}/runs/{runId}/fixes/{fixId} / reviewFixSuggestion |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (run) |
| Path parameters | investigationId required, runId required, fixId required |
| Query | none; unexpected query rejected |
| Body | FixReviewInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; VR-RUN/CONTEXT/REF |
| Success | 200; Fix |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-013; workflow details in contracts |
| Idempotency | Conditional metadata update only; no provider call or proof of applied/verified change. |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned terminal run/local fix metadata CAS only, parent live/access guard; no repository mutation or resolution write. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-FIX-001 / EC-FIX-01, EC-FIX-02, EC-FIX-07 |
| Planned tests | TP-EP-R07; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-V01 — Append actual user-reported outcome or incomplete/not-run record.

| Attribute | Contract |
| --- | --- |
| Module / priority | Verification / P3 |
| Method / path / operationId | POST /api/v1/investigations/{investigationId}/verifications / createVerificationRecord |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation); Idempotency-Key + X-Operation-Created-At |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | VerificationInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; VR-KEY; VR-VERIFY |
| Success | 201/200; Verification |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 422, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-015, BR-016; workflow details in contracts |
| Idempotency | persistent |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owner/current case gate + immutable check insert/unique successor; current reported failure/correction may reopen resolution transactionally. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-VERIFY-001, FR-VERIFY-002 / EC-FIX-05, EC-FIX-06, EC-FIX-07, EC-FIX-08 |
| Planned tests | TP-EP-V01; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-V02 — List attributed owned check history, qualification and correction pointers.

| Attribute | Contract |
| --- | --- |
| Module / priority | Verification / P3 |
| Method / path / operationId | GET /api/v1/investigations/{investigationId}/verifications / listVerificationRecords |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | investigationId required |
| Query | cursor optional, limit optional |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-VERIFY |
| Success | 200; VerificationSummaryItem items + meta.page |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned parent/scoped creation order (IX-18); no unbounded notes/result text. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-VERIFY-001, FR-HIST-001 / EC-OWN-01, EC-FIX-08 |
| Planned tests | TP-EP-V02; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-V03 — Read one attributed check with permitted supporting detail.

| Attribute | Contract |
| --- | --- |
| Module / priority | Verification / P3 |
| Method / path / operationId | GET /api/v1/investigations/{investigationId}/verifications/{verificationId} / getVerificationRecord |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Authorization Bearer |
| Path parameters | investigationId required, verificationId required |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-VERIFY |
| Success | 200; Verification |
| Possible HTTP errors | 400, 401, 403, 404, 429, 500, 503; see code applicability catalog |
| Business rules | BR-001; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Owned parent/check/support graph; current source authorization if sourceRestricted; purged text unavailable. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-VERIFY-001, FR-WORK-001 / EC-OWN-02, EC-FIX-06 |
| Planned tests | TP-EP-V03; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-V04 — Explicitly record user-reported resolution supported by a qualified current check.

| Attribute | Contract |
| --- | --- |
| Module / priority | Verification / P3 |
| Method / path / operationId | POST /api/v1/investigations/{investigationId}/resolution / resolveInvestigation |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | ResolveInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; VR-VERIFY |
| Success | 200; Investigation |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 422, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-015, BR-016; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-GENERAL; aggregate account/IP and durable AI controls also apply |
| Database operations | Case/check/support/current context/failure ledger and access fences in transaction; set resolved pointer only after guards. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-VERIFY-002 / EC-FIX-05, EC-FIX-06, EC-FIX-07, EC-FIX-08 |
| Planned tests | TP-EP-V04; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-C01 — Persist a deterministic strict JSON comparison from two owned response evidence items.

| Attribute | Contract |
| --- | --- |
| Module / priority | API comparison / P4 |
| Method / path / operationId | POST /api/v1/investigations/{investigationId}/comparisons / compareApiResponses |
| Authentication / authority | bearer; Actor scoped; all resource/reference IDs authorized server-side |
| Headers | X-Request-ID optional; Content-Type application/json; Authorization Bearer; X-Expected-Revision (investigation) |
| Path parameters | investigationId required |
| Query | none; unexpected query rejected |
| Body | ComparisonInput; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; VR-JSON/TEXT; VR-REV; Strict JSON comparison semantics in contracts |
| Success | 201; Comparison |
| Possible HTTP errors | 400, 401, 403, 404, 409, 412, 413, 415, 422, 428, 429, 500, 503; see code applicability catalog |
| Business rules | BR-019, BR-006; workflow details in contracts |
| Idempotency | Conditional write; exact saved input-checksum/config duplicate returns owned existing ID, no new key field. |
| Rate / budgets | RL-COMPARISON; aggregate account/IP and durable AI controls also apply |
| Database operations | Read/validate bounded inputs outside transaction; recheck versions/checksums then artifact insert/case counters/context invalidation transaction. |
| Transaction | Required; all-or-nothing plus guards; upstream outside callback |
| Requirements / edge cases | FR-API-001, FR-EVID-001 / EC-API-01, EC-API-03, EC-API-04, EC-API-08, EC-API-10, EC-API-11 |
| Planned tests | TP-EP-C01; shared negative matrix, contract response validation, ownership, rates, transaction abort/race; NOT RUN |

## EP-D01 — List immutable synthetic sample scenarios with explicit prerecorded provenance.

| Attribute | Contract |
| --- | --- |
| Module / priority | Static demo / P4 |
| Method / path / operationId | GET /api/v1/demo/scenarios / listDemoScenarios |
| Authentication / authority | public; No private data |
| Headers | X-Request-ID optional |
| Path parameters | none |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200; DemoScenario bounded items |
| Possible HTTP errors | 400, 429, 500; see code applicability catalog |
| Business rules | BR-020; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-DEMO; aggregate account/IP and durable AI controls also apply |
| Database operations | None; versioned static fixture only. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-DEMO-001 / EC-DEMO-01, EC-DEMO-04, EC-DEMO-05 |
| Planned tests | TP-EP-D01; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## EP-D02 — Read a complete isolated static sample, never a live user case.

| Attribute | Contract |
| --- | --- |
| Module / priority | Static demo / P4 |
| Method / path / operationId | GET /api/v1/demo/scenarios/{scenarioId} / getDemoScenario |
| Authentication / authority | public; No private data |
| Headers | X-Request-ID optional |
| Path parameters | scenarioId required |
| Query | none; unexpected query rejected |
| Body | none; closed DTO in OpenAPI |
| Validation | VR-FIELDS/ID/OWNER; resource-specific OpenAPI limits |
| Success | 200; DemoSample |
| Possible HTTP errors | 400, 429, 500; see code applicability catalog |
| Business rules | BR-020; workflow details in contracts |
| Idempotency | none |
| Rate / budgets | RL-DEMO; aggregate account/IP and durable AI controls also apply |
| Database operations | None; fixed allowlisted static fixture, no provider/real resource lookup. |
| Transaction | No cross-document write transaction; consistent authorized bounded read/CAS/memory as described |
| Requirements / edge cases | FR-DEMO-001 / EC-DEMO-01, EC-DEMO-02, EC-DEMO-03 |
| Planned tests | TP-EP-D02; shared negative matrix, contract response validation, ownership, rates, read failure or state limits; NOT RUN |

## Scope and schema review

Uploads/multipart/screenshots (FR-EVID-002), formal schemas (FR-API-002), cause graph (FR-VIS-001), dashboard metrics (FR-DASH-001), free-text search/advanced history (FR-HIST-002), profile/preferences/recovery/session-list/account-delete extras are deferred. Basic status/date history filters remain on I02. No arbitrary fetch, test execution, repository write, standalone test-regeneration, findings CRUD, archive or webhook endpoint is promised. See P3-SC01 processing-consent receipt proposal in contracts before affected Build; prior PLAN-002 files remain unchanged.
