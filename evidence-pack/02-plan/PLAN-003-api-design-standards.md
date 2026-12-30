# PLAN-003 — API design standards

Stage 2 — Plan. API design only; no application routes/models/middleware, DB connections or GitHub/Gemini calls. Backend will be implemented and tested before frontend feature implementation, as instructed. Prior MongoDB transaction requirement remains mandatory with no unsafe standalone fallback. Human approved the authentication contract, deterministic comparison/static demo scope, and exact preview plus explicit consent; these decisions are recorded in the contract review; detailed provider algorithms stay in separately authorized PLAN-004.

## Contract source and versioning
Use /api/v1 as the application prefix. OpenAPI paths are relative to that server prefix; documentation inventory prints full paths. Select OpenAPI **3.0.3** for broad tooling compatibility, not a claim it is the latest version. The [official specification](https://spec.openapis.org/oas/v3.0.3.html) was checked 2026-12-29. Public placeholder servers are nondeployed examples; no actual host/secret config is exposed.

The OpenAPI artifact defines DTO shapes; endpoint inventory adds ownership/transaction/idempotency/rate/test rules. Semantic validation, byte budgets and external policy checks are normative even where JSON Schema cannot express them. All artifacts are proposals for human review until approved; unknown fields must not be silently accepted. Do not serialize MongoDB documents or expose internal collection CRUD.

Lowercase plural resource paths and lowerCamelCase fields, operation IDs and query names. Domain actions such as runs, reopen and resolution are explicit resources/actions where useful. Internal users/sessions/control budgets/provider credentials have no arbitrary CRUD API. One result response bundles source-linked hypotheses/fixes/tests rather than many fragmented output endpoints.

## HTTP and serialization
| Topic | Contract |
| --- | --- |
| Content | application/json requests/responses unless documented redirect/no-content exception; baseline has no accepted multipart/file body |
| Resource IDs | Canonical lowercase 24-hex internal resource IDs; stable external GitHub IDs remain positive decimal strings, never JS-rounded numbers |
| Timestamps | UTC ISO8601 with milliseconds and Z; use server times for recording, user observedAt may be null if unknown |
| Null/omission | Responses include every required field; unknown/absent nullable values are null. Optional request omission leaves field unchanged/defaulted; explicit null clears only documented nullable fields. Unknown keys rejected |
| Numbers | Bounded finite JSON integers; no numeric-string coercion except documented scalar query parsing; no raw provider token guesses |
| GET | Read representations; incidental safe cache revalidation does not authorize new connection/actions or external AI generation |
| POST | Create/meaningful command, explicit scope and idempotency policy; accepted run never means analysis complete |
| PATCH | Allowlisted fields only, no JSON Patch/operator document or arbitrary status setting |
| DELETE | Commit access barrier before acknowledging background purge; completion reported only after verified local content removal |
| 200 / 201 | Existing representation/update or new resource respectively; 201 includes Location where applicable |
| 202 | Durable run acceptance or deletion pending; contains reference/state, never a fabricated outcome |
| 204 | Empty body, no Content-Type JSON payload; request ID/cache/security headers allowed |
| 303 | Fixed safe browser redirect after OAuth; never includes credentials/provider messages in Location |
| Errors | Safe code/message/field issues/request ID, truthful retry category; no raw stack/provider/DB values |

HTTP status/conditional semantics follow [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html); 428 and 429 are documented in [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html). These sources inform semantics, not executed API behavior.

## Envelopes and resource boundaries
Success: success=true, data, meta.requestId; optional meta.resourceRevision/parentRevision/replayed for documented writes. No global required message field; messages belong only where useful, such as non-enumerating registration receipt. Collections use data.items and meta.page with nextCursor/hasMore/limit. Single resources use data DTO directly.

Error: success=false, error.code/message/retryable, optional safe fields/retryAfterSeconds/details, meta.requestId. Field issues contain path/code/message only, never rejected value. Details only allow a safe owned existingResourceId for a duplicate; no arbitrary provider/stack metadata.

Deletion receipt exposes resource ID/scope/pending-or-complete and contentUnavailable, not deleted text. Own investigation detail may return its minimal deletion receipt while its content is blocked; foreign/missing IDs remain uniformly unavailable. Child content actions require live parent. A purged tombstone has a bounded existence window; later 404 means status unavailable, not a new promise of provider-side erasure.

Generated tests remain not_executed; actual user results are separate attributed verification records. Model hypotheses and validated source ranges are not verified bug resolution. No hidden model reasoning, system prompts, raw provider payloads, credential/hash/budget documents or private filesystem locations in DTOs.

## Mutation revisions and request replay
Use X-Expected-Revision, an opaque case/repository/connection/run mutation precondition specified per operation. Get current revision from an authorized representation or write meta; it maps to existing version guards, adds no database field, and is never ownership proof. Missing required precondition ->428, stale ->412; client reads current state and reconciles, not silently overwrites. Scope of the header (parent case versus run metadata) is explicit for every operation.

Idempotency-Key and X-Operation-Created-At are required only where PLAN-002 already has persistent operation keys: draft creation, run admission and verification creation. Keys are 16..128 allowlisted opaque characters; operation timestamp is UTC. Proposed replay window 24h, maximum future skew 60s. Stale original request ->409 IDEMPOTENCY_EXPIRED even if a later tombstone has expired. The client must preserve key/body/precondition/operation timestamp exactly for a transport retry; a new intentional operation gets a new key/time.

Within the valid window: authenticate/check ownership first, then existing-key lookup and canonical request fingerprint before reapplying a stale mutation precondition or consuming transient context state. Same key/payload returns the existing current authorized representation with replayed=true and no second write/provider dispatch; different payload ->409. Unavailable/purged original ->safe unavailable, never new upsert. Include method, resource scope, request timestamp, body and original precondition in fingerprint; no raw payload logged.

Other mutations use documented domain idempotence/conditional writes, not invented persistence fields. Evidence addition under a stale case revision cannot insert twice; acknowledgement loss requires state reconciliation. Repeated cancellation/deletion has a no-further-effect state rule. Clarification duplicate answers compare stored bounded answer/skip state. No exactly-once upstream AI execution/billing guarantee.

## Collection query conventions
Default page size20, maximum50; explicit smaller per-resource caps remain. Only fixed sort: createdAt descending with id descending; run history uses attempt number order behind an opaque cursor. Cursor <=512 chars, bound to filter identity; every page rebuilds authenticated owner/parent predicates. No user filter/sort object, unrestricted regex, offset, expand/populate or unbounded total count.

Basic investigation history accepts status open/resolved and bounded createdFrom/createdTo UTC range; query names/types are explicit in OpenAPI. Advanced free-text search/dashboard remains scope-controlled. Repo/branch pagination uses opaque provider cursors bound to authorized installation/repo, never arbitrary provider URL. Empty collection is200 with []/hasMore=false/nextCursor=null; failure is not an empty success.

## Compatibility and frontend integration
Axios uses the agreed base prefix and explicit DTOs; private responses Cache-Control:no-store. Memory-only access credentials, cookie/CSRF details follow the user-approved contract in API contracts/security. Client does not decode opaque revisions/cursors or persist private evidence/tokens. It maps safe field paths to labels, treats 412 as reconciliation, and preserves acknowledged versus unsaved state.

Accepted work is followed via its status reference; polling is bounded/backed off, stops at terminal/clarification states or view inactivity. Aborting Axios stops waiting/polling, not the accepted job; explicit cancellation has its own safe API. No automatic repeat of analysis/generation on timeout, 401, query reload or component remount. Backend completion/contract tests precede frontend feature work; frontend integration requirements here do not authorize frontend changes.

## Standards and local tooling verification
Public OAS/HTTP/Zod documentation was read; no deployment/rule/provider eligibility revalidation. Existing Python PyYAML and frontend Ajv/ajv-formats were found. No dedicated OpenAPI validator was found in checked tools. Completed checks distinguish YAML parse/duplicate keys, local references/operations, schema compilation and example validation; counts are in the session log. Full OAS conformance validation remains unavailable. No installs or live request tests are authorized.
