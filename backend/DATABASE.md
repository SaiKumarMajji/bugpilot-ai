# Database lifecycle and safe testing

BE002 reuses installed Mongoose 9.13.6 / its MongoDB driver 7.9.1, one explicitly constructed connection per application. No module import loads actual environment files, opens listeners, connects, reads keys or calls providers. `app.ts` accepts a cached readiness function. `server.ts` is the composition root; `config/database.ts` owns lifecycle, `mongoose-adapter.ts` owns supported client operations. The adapter exposes its connection only for future module-owned model registration, never a generic HTTP repository.

## Configuration and lifecycle

Existing `MONGODB_URI` name retained; no new environment variable. Central parsing requires an explicit database and driver-supported URI/options. Certificate/hostname bypass rejected; production requires TLS (SRV default or explicit tls/ssl=true). No actual URI is logged or included in errors. Core config, including existing JWT settings, is still required even though authentication is not yet implemented.

Typed deployment policy: connect/server-selection/socket 5 s, pool min 0 / max 10, wait queue 2 s, startup 15 s plus bounded cleanup, operation maxTimeMS 5 s, transaction callback/commit deadline 10 s, commit maxTimeMS and majority write-concern wait 2 s, cleanup phase 2 s. No implicit environment file. URI values cannot override explicit connection policy. No unrestricted query debugging, automatic collection/index creation, query buffering or automatic retryable reads/writes.

States: disconnected -> connecting -> connected; failure -> failed; shutdown -> disconnecting -> disconnected (or failed). Concurrent `connect()` calls share one attempt. Failed attempts are cleaned and may be explicitly retried after the underlying attempt settles; no overlap with a timed-out late open. No custom startup retry loop. Runtime topology monitoring/recovery is driver-managed; reconnect events invalidate readiness and require fresh capability checks. A bounded background check every 5 s refreshes cached capability; evidence older than 15 s cannot advertise readiness. No HTTP request performs a live dependency probe.

## Transaction capability and helper

Startup reads `hello`: require sessions and either replica-set wire version >=7 or mongos >=8. URI names and connection-object existence are insufficient. Then execute a real **read-only snapshot transaction** against `__bugpilot_capability`; missing collection is not created. Standalone/unknown/failed/unverified capability blocks startup. Runtime state is named `read_verified`: this proves transaction commands/read access, not write privileges or real multi-document write rollback. Required write verification belongs to the isolated integration gate; never write a probe to the actual application database.

`database.transaction(callback)` requires current readiness. `runTransaction` uses the supported core session APIs with snapshot read concern, majority write concern and primary preference, commits once, aborts failed work where applicable and ends the session in finally. Nested transactions rejected. **Zero application callback retries**: transient errors and unknown commit results fail safely; reconcile durable state with the same operation key before any later intentional retry. Driver-internal bounded command retries are distinct from application callback replay. Installed driver's `withTransaction` ignores timeoutMS, so its 120 s retry behavior is not used.

Callbacks must be short, sequential DB-only operations, with stable IDs allocated before entry, explicit session on every operation, and `signal.throwIfAborted()` between operations. Pass signal only where the installed API supports it (read cursor APIs support it; insertOne options do not). No parallel operations, manual commit/abort, external calls, file I/O or irreversible side effects. Deadline bounds the caller and prevents late callback commit; arbitrary JavaScript cannot be forcibly cancelled. In-flight driver work remains subject to socket/server bounds and session abort/close. Do not reuse Mongoose document instances after rollback without restoring their state: this core helper does not provide Mongoose save-change tracking rollback.

Successful commit remains success if session-end cleanup fails; a safe diagnostic is recorded. Unknown commit is never claimed rolled back. No nontransactional fallback. Future domains must add operation-key reconciliation, owner/parent guards, CAS/version/context/consent/fencing rules in their own services.

## Health, startup and shutdown

| Path | Result |
| --- | --- |
| GET /api/v1/health/live | 200 `{"status":"live"}` |
| GET /api/v1/health/ready | 200 `{"status":"ready"}` or 503 `{"status":"not_ready"}` |

Minimal OpenAPI health exception, no normal data envelope or infrastructure details; correlation/security/no-store headers retained. Unknown query/body rejected. Optional providers do not gate readiness. Public rate-limit implementation remains in its owning security task; do not expose this loopback-only foundation as production-ready.

Startup validates configuration, connects and establishes read transaction capability before listening. Startup failure closes partial resources and exits nonzero. Runtime DB loss fails readiness. Shutdown marks not-ready immediately, stops admission/listener, drains HTTP within 5 s, then closes DB. Forced HTTP shutdown still performs bounded DB cleanup before main exits. Repeated stop is idempotent. SIGINT/SIGTERM handlers are registered only by explicit main execution, including during startup. Native OS signal delivery needs manual deployment testing.

## Errors, identifiers, queries and indexes

Boundary IDs are lowercase 24-hex only; `parseObjectId` rejects object/number/uppercase/implicit casting with VALIDATION_ERROR. A valid ID proves no ownership. Known DB availability/transaction/conflict errors map to existing approved catalog codes without raw message/cause/query/index/keyValue. Unknown cast/schema failures stay internal, not automatically client fault. Duplicate-key becomes RESOURCE_CONFLICT only with explicit owning-domain context; default is safe INTERNAL_ERROR. No registration domain behavior added here.

BE003 owns collection-specific schemas, timestamp/version/serialization rules and explicit indexes. No global base schema or generic repository. Require strict local schemas, immutable ownership, approved BSON IDs and UTC Dates, explicit version predicates/increments, allowlisted DTO fields. Reject raw request filters/updates; services construct validated owner/parent/live predicates and allowlisted updates. No raw regex, unbounded query, sensitive projection or mass assignment. Auto-index/auto-create are off. Future index deployment must review existing duplicates/definitions, create only approved additive indexes explicitly, wait/verify in isolated tests, then assess query plans. Never sync/drop indexes automatically. TTL cleanup is eventual; enforce expiration in application authorization.

## Windows CMD verification

```bat
cd /d I:\bugpilot-ai\backend
npm run typecheck
npm run build
npm test
rem Separate explicit integration command; needs the already approved cached binary.
npm run test:integration
```

Unit tests use injected doubles and synthetic settings only. Integration harness generates its own URI from an owned temporary loopback-only WiredTiger replica set, uses a fixed pinned binary, and never loads actual .env/MONGODB_URI. It refuses missing/outside-workspace binary cache; it does not automatically download. Synthetic test collection/index only; no database/collection drops. After stopping owned processes, only its verified workspace-local temporary directory is recursively removed. Do not set an application URI to run tests.

For explicit manual application startup, first provision an authorized isolated transaction-capable target and secure core configuration in a fresh shell. Set MONGODB_URI locally without copying it into evidence. `npm start` connects; do not run against the actual application database without explicit approval. Check from another CMD:

```bat
curl.exe -i http://127.0.0.1:4000/api/v1/health/live
curl.exe -i http://127.0.0.1:4000/api/v1/health/ready
```

Stop with Ctrl+C; do not reuse public synthetic JWT values for real accounts. Testing loss/recovery must control only the owned isolated fixture. There is no production deployment, auth/session, business model, retention, provider or live application-DB verification claim.

Actual command outcomes, corrections and integration status: [BE002 verification](../evidence-pack/04-test/BUILD-BE-002-verification.md). Approvals and download strategy: [test setup](../evidence-pack/03-build/BUILD-BE-002-test-setup-proposal.md).

Reference guidance checked alongside installed source/types: [Mongoose connections](https://mongoosejs.com/docs/connections.html), [Mongoose transactions](https://mongoosejs.com/docs/transactions.html), [MongoDB driver transaction APIs](https://www.mongodb.com/docs/drivers/node/current/crud/transactions/). Current public documentation may describe a newer patch than the installed versions; local type/runtime checks govern this implementation.
