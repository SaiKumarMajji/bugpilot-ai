# PLAN-001 — System architecture

Stage 2 — Plan. **Proposed for human review, not approved implementation.** This request authorizes conditional architecture planning following the [stage exit review](../01-understand/UNDERSTAND-003-stage-exit-review.md). It does not resolve C-02..09, H-01..07 or approve new data policies. No critical blocker prevents drawing these boundaries; unresolved privacy, authorization and deployment choices block the affected implementation/live release.

## Scope and recommendation
One React application, one Express/TypeScript backend deployment/process and MongoDB for owner-scoped durable state. Keep feature-based modules inside the backend. External GitHub and Gemini communication occurs only through narrow server-side adapters. Use existing packages; no Redis, distributed queue, vector database, microservices, DI container or autonomous agent.

Baseline remains the approved individual, text-first, small-JS/TS investigation flow. Evidence, findings, fixes, test drafts, verification and history share one investigation owner/lifecycle. Screenshots, API comparison, guest demo, graphs and extra settings retain their conditional/deferred priorities. No source folders/files, packages or environment settings are created by this plan.

```mermaid
flowchart LR
  subgraph Client[Untrusted browser]
    UI[React Vite UI]
    DemoUI[Optional labeled sample view]
  end
  subgraph Server[One Express backend - modular monolith]
    HTTP[Validation auth and safe HTTP boundary]
    Auth[Auth and users]
    Cases[Investigations including text evidence and verification]
    GH[GitHub access service]
    Runner[Bounded in-process run coordinator]
    AI[Gemini adapter]
    Sample[Optional immutable demo fixtures]
  end
  DB[(MongoDB - owned durable records)]
  GitHub[GitHub API - read only]
  Gemini[Gemini - allowed context only]
  Host[Operator managed runtime TLS and secret files]
  UI -->|HTTPS app requests| HTTP
  DemoUI -->|public sample request| HTTP
  HTTP -->|sample access only| Sample
  HTTP --> Auth
  HTTP --> Cases
  HTTP --> GH
  Auth --> DB
  Cases --> DB
  GH --> DB
  GH -->|scoped reads| GitHub
  Cases -->|admit logical run| Runner
  Runner --> GH
  Runner -->|validated bounded request| AI
  Runner -->|guarded result publication| Cases
  AI -->|policy permitted payload| Gemini
  Host -.-> Server
```

The diagram's Cases/Runner arrows show execution/data flow, not circular module imports: the coordinator is an internal component of investigations. Module import direction is defined in backend architecture. Browser navigation to GitHub's authorization UI is allowed; credential exchange and source API calls remain server-side. The frontend never directly accesses MongoDB or receives app/private-key/Gemini credentials.

## Components and boundaries
| Component | Responsibility and inputs -> outputs | Dependencies / trust boundary | Failure behavior | Security and MVP scale |
| --- | --- | --- | --- | --- |
| React frontend | Natural-language intake, text preview, summary/clarification, evidence-linked results and manual checks -> authenticated requests and accessible feedback | Axios/Redux/existing UI; all browser data untrusted | Honest loading/empty/error/unsaved state; reconnect/reload reconciles persisted operation | No backend secrets or persistent token/evidence dumps; bounded polling only while needed; one user's own cases |
| HTTP/auth boundary | Request parsing/validation, auth, correlation and safe serialization -> authenticated commands/public DTOs | Config and auth service; crossing browser/server boundary | Uniform safe errors; no raw stack/provider data | Size/rate limits, current session and ownership; no client owner claims |
| Auth/users | Credentials, session issue/rotation/revoke and minimal own profile -> safe actor/account info | Established hashing/JWT libraries, MongoDB | Fail closed on unavailable auth storage/invalid credentials | No team roles; session-aware access validation and per-account limits |
| Investigations | Own drafts/evidence/runs/results/checks/history/deletion -> durable state and reviewable output | MongoDB, GitHub service, AI adapter | Preserve acknowledged state, invalidate stale output, no false resolution | One owner, fixed revision/context, guarded updates/purge; no arbitrary execution |
| Run coordinator | Accept admitted logical work -> bounded progress/terminal run state | Internal investigation services, adapters; not a separate deployment | Cancel/timeout/restart yield honest interrupted/failed state; discard late output | Single backend instance initially, bounded slots and persistent admission; not an unbounded job platform |
| MongoDB | Persist bounded account/session/connection/investigation content and operation state -> owned records | Server-only managed connection; storage results still validated at service boundary | DB unavailable blocks durable operations/readiness, never false save | Least-privilege DB identity/network, bounded data/pool/index needs; schemas deferred |
| Evidence storage | Baseline text/metadata and necessary revision excerpts -> authorized inert content | Within investigation persistence, not a new service | Removed evidence blocks dependent publication and begins verified purge | No binary uploads in baseline; separate private durable binary store needs approval if enabled |
| GitHub service/adapter | User-linked installation/repo access and commit-specific bounded source -> authorized source/provenance | GitHub responses untrusted; credentials server-only | Reject uncertain/revoked access, respect actual rate signals, no latest-commit substitution | Read-only, no global installation grant, no submodule/URL traversal; detailed design PLAN-004 |
| Gemini adapter | Validated allowed context -> candidate structured output/error/usage if known | External model output untrusted; policy gate before send | Quota/permanent failure stops; useful validated partial only; no automatic provider switch | Bound input/output/time/retry, no tool authority; private-data policy OPEN, detailed PLAN-004 |
| Optional guest demo | Immutable synthetic sample -> mode-labeled read-only results | Separate fixture boundary, no real user services/credentials | Static labeled sample or unavailable; no silent live-result claim | No persistent guest personal input/shared mutations; no default live model usage |
| Deployment/operator | TLS, process, config/secret mount, lifecycle and resource limits -> running app | Separate infrastructure trust boundary | Cold start/restart surfaced; fail invalid core config | No paid services, billing/host not selected; secret mount/durable DB/backup viability unverified |

## Durability and execution choice
Recommend persisted asynchronous logical runs executed by a bounded coordinator in the same process (ADR-006). Admission durably records work before acknowledging; frontend receives a run reference and reads status with bounded polling. No request is held open for full AI duration. On restart reconcile unfinished work as interrupted/unknown, with explicit bounded retry instead of automatic paid/ambiguous re-send. Pending work is not promised automatic background completion when the host sleeps. Exact state fields/indexes/contracts remain later planning work.

One accepted logical operation is the guarantee; external model execution/charging exactly once is not claimed. Per-case, per-account and global limits need approval/calibration. Durable cancellation/deletion/current-context guards prevent late publication. AI completion and human-reported resolution remain independent (BR-005, BR-015/016; R-015/R-024).

## Deployment and outage behavior
Prefer one backend instance and a deliberately compatible frontend/backend origin arrangement. Same-origin or same-site reverse-proxied browser deployment is recommended for refresh-cookie reliability; no hosting provider is selected. A split unrelated-domain deployment needs separate cookie/CSRF/browser validation, not an insecure SameSite/CORS workaround.

Core readiness requires valid core config, DB and functioning lifecycle coordinator. GitHub/AI availability is a per-capability state, not a reason to disable safe authenticated draft/history/manual-check use. Fail closed for source access if repository authorization cannot be re-established. Public health reports only minimal status; no hostnames, keys, counts or provider errors. No automatic live probe to external providers from health requests.

Zero-budget candidates and service-policy checks remain inherited from UNDERSTAND-003; this task makes **no external API calls or new service/pricing claims**. Actual hosting/DB/model/competition verification remains C-06..08. A local demo or prerecorded result is a labeled fallback requiring scope/evaluator approval, not full live release proof.

## Conditions carried into Plan
| Gate | Design can proceed with | Still required before affected implementation/release |
| --- | --- | --- |
| C-01 | This user request authorizes PLAN-001 | No blanket approval of all proposed ADRs or subsequent Plan tasks |
| C-02 | Proposed auth/user/GitHub boundaries | Session/rotation policy, user-installation binding, provider-token custody |
| C-03 | An explicit deny-before-send data-policy gate | Approved audience/allowed-data/provider handling; private-source restrictions cannot be bypassed by consent |
| C-04 | Separate run/check/resolution and deletion/revoke guard concepts | Verification semantics, retention/purge and logical-run interpretation approval |
| C-05 | Single process, typed limits, testable composition | Approved numeric budgets, tooling/runtime and actual checks |
| C-06..09 | Mockable adapters and conditional extras | Live verification, deadline/eligibility, no-cost deployment/restore, supported framework/capacity and optional inclusion |

All architectural choices beyond the already instructed modular monolith are proposed. See [ADRs](PLAN-001-architecture-decisions.md), [backend](PLAN-001-backend-architecture.md), [security](PLAN-001-security-boundaries.md), [folder plan](PLAN-001-backend-folder-structure.md) and [sequence](PLAN-001-backend-implementation-sequence.md). No endpoints or MongoDB schemas finalized.

