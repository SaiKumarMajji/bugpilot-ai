# PLAN-005 — Components and state architecture

Stage2 — Plan. Stable DTOs: PLAN-003 OpenAPI + design-approved P4 amendments (must synchronize before implementation). One Redux store, one RTK Query server-data API with Axios custom baseQuery; no duplicate domain server slices/thunk caches or TanStack Query. Local form/transient security commands are intentionally noncacheable, not a second server-data strategy.

## State ownership

| Data | Owner / lifecycle | Rules |
| --- | --- | --- |
| Auth phase/epoch/logout outcome | Small authSlice | unknown/restoring/authenticated/anonymous/unavailable; no access/refresh/CSRF tokens or passwords |
| Access token + session/preauth CSRF + expiry | Tiny JS module memory vault | Never Redux state/actions/devtools/browser storage/URL; clear on logout/expiry/actor change |
| Current safe user/capabilities | RTK Query A06 cache | No separate user slice; authSlice holds phase/epoch only |
| Cases/history/evidence/repositories/branches/runs/result/checks | One RTK Query namespace | Query args scoped to authEpoch + resource/filter IDs; explicit safe DTOs, no raw DB model |
| Raw preview/approvedContextJson/consent/key claim | Investigation review component/service session memory | No Redux/query cache/localStorage; discard expiry/change/route logout; command response not a cache entity |
| Registration/login/description/evidence/clarification/check/compare values | RHF/component-local | Reset credentials on settle/navigation; sensitive draft leaves memory on discard/logout, never persist |
| Active section, own IDs, status/date/cursor | Router path/hash/query | Validated allowlist; no form/evidence/token/source/consent data in URLs |
| Menu/dialog/sidepane/wrap/theme override | Local state or tiny uiSlice for shared shell only | Never copies server DTOs; no preference API/persist middleware |
| Request controllers/refresh promise/timers | Service/hook refs | Not Redux serializable state; cleanup on unmount/reset |
| Demo sample | Separate public endpoint cache/tags | Never contains private data; cannot convert into private mutable case implicitly |

RTK Query can cache list/detail projections for distinct request shapes; do not copy them into custom case/result/auth/GitHub slices. Key point is one cache authority plus explicit invalidation, not hand-normalizing opaque revisions. Server revisions are opaque; never compare lexicographically/as numbers or synthesize a larger revision. Private authEpoch changes reset all api state/subscriptions before any new user query. Demo may be re-read after reset, never preserve private content alongside it.

## Component map and boundaries

| Component group | Inputs / responsibility | API/state / constraints |
| --- | --- | --- |
| AppProviders / AuthGate / WorkspaceLayout | Compose theme/router/store/auth restore; safe nav/focus | No product POST in effects, StrictMode-deduped bootstrap |
| LoginForm / RegisterForm / AccountSummary | Labeled credential fields/safe account/logout | Dedicated uncached auth service, safe A06 query; no token props |
| GitHubConnectionPanel / RepositoryPicker / BranchPicker | Current status/reconnect/selection/SHA | G* DTOs; bound selections, no browser credentials |
| InvestigationForm / OptionalContextFields | Description first, expected/actual/env/repo progressive | RHF/Zod; I01/I04 explicit receipt, dirty warning |
| EvidenceList / TextEvidenceForm / EvidenceDetail | Owned labels/text/read/remove/redaction | E01..04; update parent revision sequentially; no file dropzone |
| DataEligibilityNotice | Known visibility/status/policy + next action | Backend determines eligibility; no override or invented secret verdict |
| ContextReview / EvidenceSelection / SourceWindow / ConsentFooter | Exact JSON/readable views/countdown/exclude/regenerate | Uncached I07/R01 command, bind preview ID/hash/revision/config/policy; no auto renew |
| RunStatus / ClarificationForm / RetryPanel | Real statuses/answers-or-skips/unknown-completion acknowledgement | R03/R05/R06, bounded subscriptions and safe current revision |
| FindingsList / EvidenceReference / SourceReferenceView | Typed observations/deterministic/hypothesis separation | R04; source-safe IDs/path/SHA/range, no causal certainty |
| FixSuggestion / DiffView / ReviewControls | Unverified patch/risks/review/application report | R07 run revision, never apply code |
| RegressionDraft / VerificationForm / VerificationHistory / ResolveControl | Unexecuted intent vs actual append/check/explicit resolve | V* + I06; qualification/current-base interpretation, fail/reopen |
| JsonPairForm / DifferenceList | Saved expected/actual evidence refs and strict diff | C01/E*, no native parse/format loss/no AI |
| HistoryList / CursorNavigation | Status/date bounded pages | I02 only; avoid N+1 repository fetch |
| DemoWalkthrough | Static scenario stages and clear provenance | D01/D02 public; no mutation/real case IDs |
| Shared CodeBlock/CopyButton/ErrorState/EmptyState/StatusLabel | Presentation and explicit safe interaction | Pure typed props, no backend/security decisions |

Use existing UI primitives composed with semantic HTML; shared components stay small and evidence-agnostic. Do not introduce a universal dynamic form engine, generic data dashboard or component per DB field. Route-level error boundaries catch render failures, form/API errors handled locally; all untrusted text rendered inert.

## Cache, cancellation and stale responses

One api slice, tag families Investigation(id), Evidence(caseId), Runs(caseId), Run(id), Verification(caseId), Repository(id), Connection, CurrentUser. Feature endpoint injection only for code organization, no separate createApi cache. Mutations invalidate minimal related tags after server receipt. Context changes clear local preview immediately and invalidate dependent result/check summaries. Status polling invalidates/fetches result only once resultState permits, never refetch-triggered POST.

Private content queries keepUnusedDataFor0 proposed, metadata pages<=30s; no persistent hydration. On logout/actor epoch, abort requests/stop subscriptions/resetApiState/clear vault/forms/previews/source sidepane, dispatch safe anonymous state and broadcast logout event only. Disable Redux DevTools/action payload logging for private application sessions, no evidence/credentials in middleware/errors. In-memory query caching is not browser persistence, still treat it as sensitive.

baseQuery records start authEpoch; on response compare current epoch/resource selection/request handle. If stale, reject safely without populating new session cache, even if Axios abort raced completion. Query resource IDs included in cache key, not reused generic “currentResult”. For commands local request sequence ID + preview/generation identity prevents older I07 or mutation response overwriting current selection; never show previous case during new case loading. AbortSignal propagated into Axios; intentional abort not a toast/fake error. Actual parent mutation revisions come from response meta or fresh I03, not optimistic version increments.

No optimistic success/resolution/deletion-complete/analysis-complete. For removal/logout immediately conceal sensitive content, label pending/unconfirmed until receipt, fence late responses. GET can reconcile domain state; no rollback that reveals source after known disconnect/delete. Handle404minimal owned deletion differently from foreign/missing, never infer erasure from missing tombstone.

## Transient preview state machine

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> preparing: Explicit prepare
  preparing --> reviewable: Valid owned response
  preparing --> error: Safe failure
  reviewable --> expired: Five minute expiry
  reviewable --> stale: Inputs or config change
  reviewable --> submitting: Explicit unchecked then approved consent
  submitting --> accepted: Durable run receipt
  submitting --> uncertain: Response lost
  uncertain --> accepted: Same operation reconciled
  uncertain --> stale: No reusable valid preview
  expired --> preparing: Explicit regenerate
  stale --> preparing: Explicit regenerate
  error --> preparing: Explicit retry
  accepted --> idle: Discard preview bytes
```

Diagram describes frontend transient states, not invented Run.status values. closing review before admission discards local bytes; accepted run remains server-side. Uncertain submit retains original key/time/body/precondition in volatile memory for explicit safe reconciliation; page reload loses it, so read saved case/run history first rather than generate a new POST. Never reconstruct consent from cached checkbox or automatically continue.

Typed hooks useAppDispatch/useAppSelector and RTK generated hooks; typed narrow DTO parsing and error unions. Unit tests verify reset/epoch/ordering; component tests verify visible state/accessibility; all planned FET references in testing document, no state code implemented.
