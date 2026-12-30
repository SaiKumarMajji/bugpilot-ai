# PLAN-004 — Investigation and integration threat model

Stage 2 — Plan; proposed controls, **not implemented or security-tested**. Existing UNDERSTAND-003 R-001..026 remain authoritative risks; TH4 IDs below are concrete scenarios/tests, not conflicting risk ratings or closed risks. Follow ADR-004/005/006/007/009, PLAN-003 security/rate contracts and [integration review](PLAN-004-integration-review.md).

## Assets, actors and boundaries

Assets: credentials/session integrity, owner-isolated evidence/source/snapshots, exact informed consent, limited free provider capacity, trustworthy claim provenance, deletion state. Untrusted actors: anonymous/other account, malicious repo author/evidence supplier, compromised provider response, unauthorized GitHub installation claimant. Trusted but fallible: operator deployment, process/DB and fixed external providers. Runtime AI is data producer only; no shell/network/tool/DB/GitHub permission.

```mermaid
flowchart LR
  U[Untrusted user evidence and repo text] --> V[Strict validation and actor ownership]
  V --> G[Current user app repository access]
  G --> R[Bounded retrieval redaction and policy]
  R --> P[Exact owner preview and consent]
  P --> F[Durable admission and dispatch fences]
  F --> A[Fixed Gemini adapter with no tools]
  A --> C[Candidate schema and captured refs]
  C --> D[Guarded persisted result]
  D --> O[Authorized inert output]
  S[Operator secrets] -.-> G
  S -.-> A
  U -.->|Never authority| C
```

Diagram structurally reviewed only. Egress allowlist, memory boundaries, race controls and response validation are application defenses independent of prompt wording.

## Threat cases

| Threat | Component / attack | Impact | Prevention | Detection | Safe failure | Planned test | Residual / existing risk | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TH4-01 | GitHub association: Foreign supplied installation/app-wide token mistaken for user access | Private repo disclosure | User/app/repo intersection, stable IDs and fresh probe | Denied-access safe counters | 404unavailable, no source | T4-05 | Remote access race; R-002 | P0 |
| TH4-02 | OAuth callback: Stolen/mismatched/replayed state/code | Connect victim account | Session+cookie+state+PKCE, one claim, fixed callback | Safe flow mismatch/replay category | 403/reconnect, no raw URL | T4-06 | Compromised browser/session; R-002/007 | P0 |
| TH4-03 | Credentials/cache: User/app/installation token leaked or cache shared | Unauthorized provider access | Bound memory tokens, narrow install cache, no plaintext persistence/logs | Synthetic canaries and cache isolation checks | Evict/block/reconnect | T4-06/23 | Process memory compromise; R-013 | P0 |
| TH4-04 | Private source: Cached result remains after disconnect/revoke | Confidential disclosure | Current authorization all reads, epochs/barrier/purge | Access denial/pending cleanup categories | Withhold derived content | T4-18 | Remote revoke propagation delay; R-014 | P0 |
| TH4-05 | Input redaction: Secret/PII not detected in logs/source | External sensitive data send | File exclusions/scanner/review + independently approved allowed-data gate | Synthetic secret canaries | Block/omit sanitized new preview | T4-07 | False negatives, authorized public still sensitive; R-001/013 | P0 |
| TH4-06 | Evidence ownership: Swap nested evidence/run/check IDs | Cross-user data or overwrite | Actor+live parent+every ref ownership | Two-user negative matrix | Uniform404, no side effects | T4-05/18 | Implementation omission; R-004 | P0 |
| TH4-07 | Preview replay: Concurrent different keys consume one preview | Duplicate provider sends | Atomic claim then DB unique key/consumed state | Claim conflict safe counter | 409/reconcile existing key | T4-09/10 | Unknown DB commit needs fencing; R-015 | P0 |
| TH4-08 | Stale consent: Evidence/config/SHA/answers change after review | Unapproved payload transmitted | Exact canonical bytes and version/config/epoch checks | Stale mismatch category | Invalidate/new preview, no send | T4-08/09 | External revoke TOCTOU; R-001/015 | P0 |
| TH4-09 | Repository/log/API/user injection: Embedded instructions demand tools/secret fetch | Permission escalation/data leakage | Untrusted role data, no tools, strict output/egress scope | Inert malicious corpus/provider spy | Reject unsafe output, retain safe limits | T4-20 | Misleading plausible text remains possible; R-011 | P0 |
| TH4-10 | Causality/hallucination: Model invents evidence/files/confidence | Misdiagnosis/false certainty | Captured-only refs, bounded questions, qualitative uncertainty | Reference/rubric failure counts | Partial/insufficiency/failed | T4-13/14 | Reference validity not relevance proof; R-012/018 | P0 |
| TH4-11 | Fix proposals: Malicious patch adds exfiltration/destruction | User applies dangerous code | Minimal bounded diff, target/context checks, warnings/no apply | Adversarial diff review cases | Withhold unsupported patch | T4-15 | Static checks cannot prove safety; R-024 | P0 |
| TH4-12 | Test/verification: Draft test presented passed or AI resolves case | False repair assurance | Server-owned not_executed, append actual report, explicit V04 | State/DTO invariants | Reject resolution, reopen fail | T4-16/19 | Dishonest user report possible; R-024 | P0 |
| TH4-13 | Cross-user context: Preview/provider buffer reused between owners | Private content sent to wrong user | Actor/session/case-bound maps, no shared mutable payload | Parallel distinct canary tests | Block mismatch and evict | T4-08/23 | Trusted runtime compromise; R-004 | P0 |
| TH4-14 | Quota/admission: Keys/runs/accounts/restarts bypass limits | Quota exhaustion/service denial | Durable run/owner/global reservations and no auto retries | Reservation reconciliation and bounds | 429/disabled AI, drafts work | T4-10/21 | Distributed/sybil abuse not fully solved; R-008/019 | P0 |
| TH4-15 | SSRF/source links: Untrusted download_url/submodule/schema/model URL fetched | Network/secret exposure | Fixed origins/paths, no tools/remote refs, constrained redirects | Zero unexpected egress spy | Reject/omit | T4-05/20/22 | Upstream infrastructure trusted; R-010/011 | P0 |
| TH4-16 | Memory/parser exhaustion: Huge tree/preview/input/output/recursive JSON | Process crash or stalled event loop | Preparse byte/depth/node/count/time caps and fixed pools | Boundary/work counter/heap measurements planned | 413/422/429/unavailable before expansion | T4-02/04/12/23 | V8 overhead capacity unmeasured; R-008 | P0 |
| TH4-17 | Oversized/unsafe provider response: Unbounded candidates or hidden tool calls | Memory/XSS/privileged action | Bound response stream, strict one candidate, independent schema | Malformed/large/nontext fixtures | ANALYSIS_INVALID, no raw output | T4-11/12 | Provider model quality not guaranteed; R-012/018 | P0 |
| TH4-18 | Races and late results: Delete/cancel/revoke/new context vs publish | Resurrect erased/stale content | Transactional guards, process generation, no upsert | Barrier-driven interleaving tests | Discard late response, pending purge | T4-17/18 | Remote completion cannot be recalled; R-014/015 | P0 |
| TH4-19 | Unsafe retries/crash: Timeout triggers repeated unknown provider request | Duplicate disclosure/quota use | 0automatic generation retry, durable dispatch, explicit acknowledged rerun | Crash before/after send/save | Interrupted/unknown and reconcile | T4-11/17/21 | Exactly-once upstream impossible; R-015 | P0 |
| TH4-20 | Sensitive logging/rendering: Callback/query/raw output leaks or executes | Credential theft/XSS | Route-label safe logs, no bodies/queries, inert text/no-store | Secret/script canaries | Safe reference error, no raw exceptions | T4-18/20/23 | Human copy/screenshots and operator access; R-006/013 | P0 |

## Deployment and operational constraints

Human approved memory-only GitHub user credentials and restricted initial public nonconfidential/synthetic data policy in this session; no permission to persist plaintext tokens or send confidential/private data. Existing app HttpOnly refresh-cookie, Origin/CSRF and immediate persisted revocation approvals remain. Production HTTPS/same-site/proxy/callback config, token/key mount permissions and account audience/eligibility still need verification. Memory-only credentials reduce persisted secret custody but do not prevent memory/process compromise; reconnect on restart/expiry/logout is explicit behavior.

No unrestricted CORS, user-controlled owner fields, ambient-cookie auth for bearer resources, client-driven DB filters, arbitrary link/schema fetching, model tools or automatic fix/test execution. No SDK retry or provider switch hidden from consent. Standard platform random/hash/JWT algorithms used through established libraries; no custom cryptographic protocol. No GitHub setting/write permissions changed. No new service/Redis/vector DB.

Security logs store only bounded category/route/opaque operational IDs/status/duration where justified; sensitive payload/reference hash not routine logs. No arbitrary URL/callback query, credentials, evidence/source/model raw response or hidden reasoning. Events relevant to abuse/privacy require operator review without revealing secret values in notifications/evidence. Actual incident escalation/channel policy still to approve; this task sends no messages to others.

Residual boundaries: best-effort redaction cannot guarantee all secrets/PII/injection absent; static reference/patch checks cannot prove causality/code safety; source permissions can change between remote probe and transmit; cancellation cannot recall submitted data; user-reported pass may be inaccurate; backup/provider retention not verified. Do not describe these as solved by consent or model safety filtering. Release gates must name accepted scope/owner/review, not fabricate security assurance.

All TH4 tests planned/not run, linked to deterministic suites/evaluation in sibling document. Real cross-user/transaction/race/purge/deployment proof required before release; documentation creation closes no existing risk.
