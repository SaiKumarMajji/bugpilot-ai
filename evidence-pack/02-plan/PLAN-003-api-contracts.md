# PLAN-003 — API contracts and frontend integration

Stage 2 — Plan. Wire source: PLAN-003-openapi.yaml (OpenAPI3.0.3). Inventory adds per-operation semantics; validation/security/testing documents are normative companions. All examples fictional, not observed application responses. No endpoint, database model, provider prompt or fixture implemented here.

## Schema catalog

All request objects reject unknown fields; response DTOs are explicit allowlists. Required nullable fields remain present; optional input fields distinguish omitted (unchanged/default) from null (only supported clear). Schema property bounds are normative; byte/state/auth checks in validation document remain required. The following concise catalog lists top-level fields; nested types, required arrays, enums, oneOf variants and exact constraints are machine-readable in OpenAPI. Public DTOs never expose password/session/refresh digests, credentials, ownership IDs, raw worker controls or raw provider output.

| Schema | Required fields | Optional fields / shape |
| --- | --- | --- |
| ResourceId | — | string |
| ExternalId | — | string |
| Timestamp | — | string |
| Revision | — | string |
| CommitSha | — | string |
| FilePath | — | string |
| Cursor | — | string |
| RequestMeta | requestId | resourceRevision, parentRevision, replayed |
| Page | nextCursor, hasMore, limit | none |
| FieldIssue | path, code, message | none |
| ErrorCode | — | string: VALIDATION_ERROR, INVALID_CURSOR, AUTH_REQUIRED, REFRESH_CONFLICT, CSRF_INVALID, ORIGIN_FORBIDDEN, RESOURCE_UNAVAILABLE, REPOSITORY_UNAVAILABLE, RESOURCE_CONFLICT, STATE_CONFLICT, PRECONDITION_FAILED, PRECONDITION_REQUIRED, IDEMPOTENCY_CONFLICT, IDEMPOTENCY_EXPIRED, EVIDENCE_DUPLICATE, INPUT_TOO_LARGE, UNSUPPORTED_CONTENT, VERIFICATION_INCOMPLETE, RATE_LIMITED, CAPABILITY_UNAVAILABLE, DATA_POLICY_UNAVAILABLE, SERVICE_UNAVAILABLE, TRANSACTIONS_REQUIRED, UPSTREAM_INVALID, UPSTREAM_TIMEOUT, INTERNAL_ERROR, REPOSITORY_REQUIRED, CONTEXT_PREVIEW_EXPIRED, CONTEXT_PREVIEW_CONSUMED, RESULT_NOT_READY, RESULT_UNAVAILABLE, RETRY_NOT_ALLOWED, ANALYSIS_INVALID, ANALYSIS_TIMEOUT, ANALYSIS_INTERRUPTED, EVIDENCE_REMOVED, COMPARISON_INVALID |
| ErrorDetails | — | existingResourceId |
| ErrorPayload | code, message, retryable | fields, retryAfterSeconds, details |
| ErrorResponse | success, error, meta | none |
| Health | status | none |
| ProcessingPolicy | version, provider, summary, dataCategories, allowedDataDescription | none |
| Availability | availability | none |
| Capabilities | github, ai | none |
| User | id, email, displayName, createdAt | none |
| CurrentUser | user, capabilities | none |
| Csrf | csrfToken, expiresAt, scope | none |
| RegistrationInput | email, password, displayName | none |
| LoginInput | email, password | none |
| RegistrationReceipt | nextAction, message | none |
| Authentication | user, accessToken, tokenType, expiresInSeconds, csrf | none |
| Installation | installationId, accountLabel, availability, verifiedAt | none |
| Connection | state, revision, githubLogin, installations, verifiedAt, availability | none |
| AuthorizationStart | authorizationUrl, expiresAt | none |
| Repository | id, revision, fullName, visibility, defaultBranch, state, verifiedAt, createdAt | none |
| AccessibleRepository | githubRepoId, fullName, visibility, defaultBranch | none |
| Branch | name, commitSha | none |
| ConnectRepositoryInput | installationId, githubRepoId | none |
| RepositorySelectionInput | repositoryId, branch | none |
| RepositorySnapshot | repositoryId, branch, commitSha, access | none |
| VerificationSummary | outcome, attribution, current, qualifiesForResolution | none |
| InvestigationSummary | id, revision, title, status, workflowStage, currentRunId, latestRunId, resultAvailable, verification, createdAt, updatedAt, kind | none |
| Investigation | id, revision, title, status, workflowStage, currentRunId, latestRunId, resultAvailable, verification, createdAt, updatedAt, description, problemStatement, expectedBehavior, actualBehavior, environment, repository, retentionExpiresAt, kind, cleanupPending | none |
| CreateInvestigationInput | description | title, expectedBehavior, actualBehavior, environment, repository |
| PatchInvestigationInput | — | description, title, problemStatement, expectedBehavior, actualBehavior, environment, repository |
| Deletion | resourceId, state, scope, contentUnavailable, kind | none |
| EvidenceInput | kind, label, inlineText, redactionStatus | role |
| EvidenceSummary | id, kind, label, role, contentBytes, processingStatus, redactionStatus, createdAt | none |
| Evidence | id, kind, label, role, contentBytes, processingStatus, redactionStatus, createdAt, inlineText | none |
| Clarification | id, question, answer, status, askedAt, answeredAt | none |
| AnswerItem | — | oneOf: closed variant / closed variant |
| AnswersInput | answers | none |
| AnswersReceipt | runId, questions, investigationRevision, nextAction | none |
| SafeRunFailure | code, message, retryClass | none |
| Run | id, investigationId, revision, status, resultState, startedAt, completedAt, retryEligible, failure, questions, model, createdAt, updatedAt, retryRequiresAcknowledgement | none |
| SourceReference | sourceId, repositoryId, commitSha, path, startLine, endLine, excerpt, excerptOmittedReason, validation | none |
| Finding | id, kind, title, description, explanation, evidenceIds, sourceReferences, alternatives, limitations, verification | none |
| FixReview | status, reviewedAt | none |
| ApplicationReport | attribution, reportedAt, changeContext | none |
| Fix | id, findingId, sourceReference, patch, explanation, expectedImpact, risks, review, applicationReport, stale, createdAt | none |
| FixReviewInput | — | reviewStatus, applicationReport |
| TestDraft | id, findingId, fixId, title, description, testType, preconditions, input, expectedResult, framework, code, targetLabel, executionStatus, origin, createdAt | none |
| AnalysisResult | runId, investigationId, state, stale, summary, symptoms, deterministicFindings, hypotheses, fixes, testDrafts, nextSteps, limitations, generatedAt, observedEvidence, provider, model | none |
| VerificationInput | method, checkDescription, outcome | runId, findingIds, fixIds, testIds, expectedResult, observedResult, supportEvidenceIds, environment, testedCommitSha, changeContext, notes, observedAt, supersedesId |
| VerificationSummaryItem | id, runId, outcome, method, attribution, recordStatus, qualification, observedAt, recordedAt, supersedesId | none |
| Verification | id, runId, outcome, method, attribution, recordStatus, qualification, observedAt, recordedAt, supersedesId, checkDescription, expectedResult, observedResult, supportEvidenceIds, environment, testedCommitSha, changeContext, notes, findingIds, fixIds, testIds | none |
| ResolveInput | verificationId | none |
| EmptyInput | — | none |
| InvestigationView | — | oneOf: Investigation / Deletion |
| PreviewSource | sourceId, path, commitSha, startLine, endLine, text | none |
| PreviewEvidence | evidenceId, kind, label, content | none |
| ContextContent | description, problemStatement, expectedBehavior, actualBehavior, environment, evidence, source | none |
| PreviewInput | — | fileHints |
| ContextPreview | previewId, contextFingerprint, investigationRevision, repository, content, omissions, processingPolicy, expiresAt | none |
| ProcessingConsent | provider, policyVersion, allowExternalProcessing | none |
| StartRunInput | contextPreviewId, contextFingerprint, processingConsent | retryOfRunId, acknowledgeUnknownCompletion |
| Difference | kind, jsonPointer | expectedType, actualType |
| ComparisonInput | expectedEvidenceId, actualEvidenceId | configVersion |
| Comparison | id, kind, expectedEvidenceId, actualEvidenceId, configVersion, summary, differences, returnedDifferenceCount, totalDifferences, truncated, comparedAt, createdAt | none |
| EvidenceDetail | — | oneOf: Evidence / Comparison |
| DeterministicFinding | comparisonEvidenceId, configVersion, summary, attribution | none |
| SampleVerification | outcome, provenance, observedAt, notes | none |
| DemoScenario | id, title, summary, resultMode, analysisProvenance | none |
| SampleAnalysis | state, stale, summary, symptoms, deterministicFindings, hypotheses, fixes, testDrafts, nextSteps, limitations, generatedAt, observedEvidence, provider, model | none |
| DemoSample | scenario, description, expectedBehavior, actualBehavior, evidence, analysis, verification | none |

## Authentication and implicit personal workspace

A01 bootstraps CSRF with exact approved Origin or verified same-origin Fetch Metadata (no blind trust in caller headers through untrusted proxy); expires in proposed10min. Preauth binding cookie or active session binds token. Session token binding remains stable across successful refresh, avoiding needless cross-tab races. Restart expires ephemeral bindings; rebootstrap. Register/login use preauth CSRF. A02 returns200 identical generic sign-in receipt for new or duplicate canonical email, never an account/session ID. Hashing work and uniqueness handling must avoid obvious enumeration; constant timing is not promised. A03 authenticates with generic401 on any invalid credentials. Email is trimmed/lowercased, no plus/dot rewriting; registration12codepoints and <=72 UTF-8 bytes, login1..72 bytes, password never normalized/truncated.

Login persists session before returning memory-only access token, actual configured expiresInSeconds, user and session CSRF; sets protected refresh cookie. Current user A06 includes safe capability state/policy, not environment/secret content. No separate workspace/user CRUD; no password reset/email delivery/verification promised. Email ownership is not verified by this release; audience policy remains a gate.

Production cookies: __Host-bp_refresh, __Host-bp_flow, __Host-bp_oauth; HttpOnly, Secure, SameSite=Lax, Path=/, no Domain. Only applicable cookies set by each operation, with expiry bounded by configured session/flow validity. Local HTTP needs explicitly isolated development names/settings; production must fail unsafe configuration. Refresh credential only travels in cookie; access tokens only in Authorization header, never URLs/localStorage/Redux persistence. API token/session data is no-store.

A04 validates Origin/CSRF and refresh digest against active session, then CAS rotates persisted hashes. One winner issues cookie/token; a concurrently consumed immediately previous digest returns409 REFRESH_CONFLICT with no cookie clearing/new token and no automatic family revocation of healthy winner. Prior digest is detection-only, never renewal authority. Client coordinates one refresh flight across requests/tabs where feasible; one bounded retry only after winner completion/cookie propagation, otherwise reauthenticate. Do not claim exact cross-tab ordering or perfect theft detection. Expired/revoked/invalid401 cannot renew. General detected replay beyond the legitimate race requires reviewed revocation policy and tests before release.

A05 requires active bearer plus session CSRF, persists own-session revocation then204 and cookie clear; a network/DB failure is unconfirmed logout, not successful revocation. Repeated revoked token can401 even though desired end state holds. All bearer-resource handlers check persisted session state; no revocation blind spot until JWT expiry. Frontend immediately hides/clears private views on logout/expiry and does not claim backend success without receipt. Deployment must support the cookie/origin policy; cross-site third-party-cookie dependent hosting is not assumed compatible.

## GitHub connection, selection and source disclosure

G01 issues provider authorization URL only from adapter allowlist, sets binding cookie and stores short-lived one-time state tied to actor/session. Proposed flow TTL10min, one active flow/session, bounded memory; restart requires reconnect. G02 requires matching state + binding cookie + still-active initiating session, atomically consumes once before exchange, and validates provider identity/app/installation association. Callback accepts exactly code or provider denial error with state, rejects both/neither. Normal denial/revocation redirects303 to fixed CLIENT_URL/settings/github?connection=failed; success connected. Never returnTo, untrusted Host-derived origin, arbitrary provider error in redirect or token in URL. Protocol-invalid callback may safe400/403 without redirect. Callback origin derivation/registration and encrypted credential custody remain PLAN-004/deployment gates; no new env names silently added.

G03 includes authorized installations and capability state; no redundant installation-list endpoint. G05 lists accessible repositories under both user's provider identity and installation. G06 connects stable external ID plus installation, validates current access outside transaction, then association guard inside commit. Exact existing association200, new201; conflicting association409. G07 returns bounded local connected choices including unavailable state. G08 branches uses authorized selected repository, validates actual branch and immutable SHA. Case creation/update resolves requested branch once, persists/display branch + full SHA; no silent default branch or commit fallback. Empty/deleted/renamed branches require reselection. Renames refresh labels under stable repository ID. Expired installation credential gets at most one safe credential renewal then deny/unavailable; revoked access restricts cached private source as well as new reads. G04/G09 immediately fence local access before cleanup; no upstream repository modifications or implied app uninstall.

There is no arbitrary source/content URL endpoint. I07 retrieves only bounded supported text from selected authorized SHA, applies safe file hints, secret-like/binary/oversize exclusions and explicit omission reasons. It freezes exact context for review; no clone/install/execute, recursive tool/link requests or evidence-directed privileges.

## Investigation, evidence and context workflow

1. A user creates an I01 minimal description draft; title/expected/actual/environment/repository are optional. No-repo draft is valid, source analysis blocked until selection. Server owns status/version/timestamps and all ownership fields.
2. I02 lists own history: status plus inclusive createdFrom/exclusive createdTo; maximum proposed366day bounded interval, createdAt DESC/id DESC. No q/search/arbitrary sort/filter/offset. I03 detail exposes current workflow stage derived from active/latest run and immutable check provenance.
3. I04 allowlist edit; omitted preserves, null only explicit nullable clears. Material input/repository/evidence changes bump context, stale dependent results/check eligibility, reopen as necessary and reject active-run incompatible edits. Client cannot PATCH status/resolved/verification/internal counters.
4. Add E01 text evidence: six supported kinds in schema (including API responses), label/provenance/redactionStatus; unknown redaction blocks processing, not automatic safe forwarding. Evidence immutable; correction is add new/remove old. No multipart/file/MIME/filename/remote URL accepted;415 for unsupported content. <=10 live items, <=32KiB each, <=128KiB per case including artifacts; transactional counters/duplicate digest handling. E02 metadata bounded; E03 private text or comparison detail. Never unrestricted public evidence URLs.
5. I07 exact preview returns opaque ID/fingerprint, case revision, selected commit, final evidence/source text, omissions, and policy (or null if unavailable). TTL proposed5min, one owner/case preview, global20 bounded memory. Replacement/restart/expiry invalidates; no persistent collection. Return only bounded context<=384KiB and actual selected model budget; if not possible require explicit narrower selection. Preview is not a provider send. Review the exact external payload; trusted server instructions/output schema excluded from user-data preview and cannot add unseen user/repo data. Comparison payload serialization is deterministic; selected raw inputs only if actually shown. Any edited/removed data requires new preview.
6. R01 requires approved exact preview ID/fingerprint and current revision, plus provider/policy explicit allowExternalProcessing=true. No missing-policy/secret-data bypass via consent. Server rechecks owner/access/context/limits at admission, persists frozen snapshot before202 and consumes preview only for committed new admission. Existing-key authorized replay resolves before preview consumption/expiry and stale revision comparison; never dispatches again.
7. R03 status polling; R04 bundles validated findings/source/fixes/test drafts. R06 one batch answers/skips all current questions (<=3), no repeating already supplied information; exact same replay safe, changed/stale batch409. Answers alter context and retained bounded clarification state, not automatic external call. Reprepare/review context then deliberate R01 continuation. Proposed maximum2 clarification rounds across case; enforce durable run history counter derivation under case guard, not ephemeral-only. Budget includes clarification/provider dispatches; no unbounded dialogue.
8. Fix review R07 records unreviewed/reviewed/rejected and optional user-reported applied changeContext against run revision; acceptance/application is never a repository write or verification. Generated test drafts remain not_executed; no separate regenerate/execute API.
9. V01 records actual human-reported checks; V04 resolves only after explicit qualified current check. I06 reopens, preserves history. Deletion fences content immediately; see below.

## Execution, state, retry and result semantics

R01 returns202 with RunDTO and Location owned status path only after durable run + case pointers + active account/case/global reservation commit. Unique keys and DB constraints enforce one active per case/account. Bounded same-process worker starts after commit; no external provider operation in a retryable transaction. No unlimited queue or exactly-once upstream billing promise. Budget/reservation counters persist across restarts and releases are idempotent.

Run state: accepted -> running -> completed / partial / awaiting_clarification / failed / cancelled / interrupted. accepted can cancel; recovery may mark interrupted after fenced lease reconciliation. Only accepted/running active; terminal result publication requires still-current run/input/evidence/repository access epochs/live parent/lease. Cancellation records intent and fences publication; it cannot recall an already-dispatched provider request or guarantee no provider cost. Deletion/source disconnect/removed evidence can invalidate pending work; late results never restore it. Poll GET200 represents terminal failure using safe Run.failure, not retroactive HTTP5xx. Result GET409 pending,404 unavailable,200 valid completed/partial content. Awaiting clarification has questions/status; client must not assume result exists.

Retries use the same start endpoint, new explicit key/time and current preview/consent, retryOfRunId same owner/case and eligible failed/interrupted run. retryRequiresAcknowledgement true for unknown completion requires acknowledgeUnknownCompletion=true; old request may have consumed quota. Reference is admission validation, no unapproved persisted lineage field promised. A transport retry preserves original key/time/body/precondition, replayed202 even if current status later terminal. New deliberate run is different intent. Automatic dispatcher retry only within reviewed finite adapter policy/budget; no retry for invalid credentials/unsafe output, and unknown completion is not blindly resent. Worker timeout proposed120s, bounded adapter timeout/retry plan finalized in PLAN-004; never claim benchmark/provider guarantee.

Result aggregate<=256KiB, source excerpts aggregate<=32KiB, findings<=5/fixes<=5/test drafts<=10. Validate output shape, IDs/references/relevance, captured SHA/path/range, byte limits; discard unsupported claim or return valid partial with visible limitations. Reference validation confirms captured location, not causal truth. observedEvidence attribution user_supplied; deterministic comparison findings deterministic_comparison; model claims ai_hypothesis with alternatives/limitations, no calibrated probability/automatic verified status. Model/provider fields actual when recorded, null when unavailable. No raw provider response, internal prompt, hidden reasoning, credential or unbounded context returned. Root-cause graph not in release.

## Verification and explicit resolution

V01 append-only checks: method/checkDescription/outcome required. expected/observed/support/environment/tested SHA/changeContext/observedAt/notes are bounded, nullable/optional as documented. pass/fail/inconclusive require actual observed result; not_run cannot claim observation/pass/time. Missing support/environment/time/changeContext may save incomplete but cannot resolve. Server assigns recordedAt; unknown actual observedAt remains null. User attribution always user_reported, never platform-executed.

A newly created check is based on current case context selected by revision, even if optional runId identifies a historical analysis that suggested the test. It must explicitly describe current actual check/change context; tested fixed commit can differ from analyzed buggy commit. Existing checks are never silently rebound. **Review clarification P3-VC01:** this current-base/historical-origin interpretation permits supporting evidence added after analysis (which correctly stales old result) to support a new actual check without rerunning AI on fixed code. It uses existing basedOnContextVersion/runId schema, not an automatic schema change; reject incompatible old-origin or unrelated references. A relevant current fail reopens/stops resolution; incomplete not_run alone does not erase previously supported outcome.

V04 {verificationId} and current revision: same case/current qualified supported pass, correct source access, no relevant known failing check, transaction sets case resolved and qualified pointer. AI output, reviewed/applied fix, identical API comparison or unrun test never suffices. Corrections are append with supersedesId same-case, one valid successor under transaction; list/detail show immutable history. Removing support/new material context invalidates eligibility/reopens. Historical result retrieval never rewrites verification provenance.

## Deterministic API comparison

C01 accepts expectedEvidenceId and actualEvidenceId of two distinct live same-case api_response text items, plus optional fixed configVersion strict-json-v1. Expected/actual role is explicit in request; no raw arbitrary URL/live executor/schema input. Invalid JSON422 COMPARISON_INVALID; reject duplicate object keys before lossy parse, unsafe integer precision, nonfinite/nonJSON numbers, depth>30 and input>32KiB; bound parser/comparison steps to proposed10000 nodes. Strict types, null distinct from absent; object key order ignored, unexpected and missing keys distinct, array order significant. For arrays use deterministic indexed differences/order label only where equality of elements can be established without heuristic guessing. Empty object/array valid, scalars valid; equality is descriptive, not root cause proof.

Artifact existing evidence kind api_comparison created201; summary/diffs only, no duplicated raw response values. RFC6901 JSON Pointer (escape ~ and /), root empty pointer, path<=1024. Stop safely at100diffs/16KiB artifact/node budget, truncated=true and totalDifferences=null if counting stopped; returnedDifferenceCount equals emitted length. Semantic equality ->0/untruncated. Retrieve via E03 union; remove via E04. Unique duplicate refs/checksums/config409 with owned existing ID, never additional slot charge. Parsing outside transaction, then recheck checksums/versions/live inputs and insert artifact/counters/context invalidation atomically. Failures leave no accessible artifact. Formal JSON schema/OpenAPI validation remains deferred and rejects unsupported schema/settings fields.

## Static guest demo

D01 catalog <=5 curated synthetic scenarios (initial target one cart-total scenario); D02 immutable bounded sample with evidence/hypotheses/fixes/unrun tests/sample check. No guest account/session/write/DB/user repository/provider. resultMode=prerecorded always; analysisProvenance=simulated or recorded_ai only when a real recorded artifact exists. Verification provenance separately simulated or recorded_developer_check, actual observed time only with real evidence. Current spec examples simulated and not_run, not real demo executions. Guests cannot submit private data, mutate fixture, resolve user case or request live analysis. Quota/provider outage does not affect static data; expiration is fixture version/cache replacement, no guest session TTL. Fixture authoring/execution is later Build work, not completed now.

## Deletion, concurrency and durable receipt

I05 returns202 pending access barrier or200 existing complete owned deletion receipt; I03 uses kind discriminator investigation/deletion, never content during pending/purged. Child reads/writes deny once parent barrier set. Same-owner deletion replay resolves before stale revision check after header syntax/ownership; missing/foreign404. Tombstone expiry eventually404; no endless proof of historical existence promised. E04 returns202 with evidence deletion receipt; poll own case cleanupPending for completion, no new deletion-job collection/endpoint. Removal invalidates dependent snapshots/results/check qualification; purge deletes sensitive derivatives, counters and source excerpts as applicable. Retention values and tombstone lifetime remain PLAN-002 approval gates. TTL alone is not immediate authorization/purge proof.

X-Expected-Revision is an opaque mutation precondition, NOT an ETag. Case/evidence/preview/run-start/cancel/answers/check/resolve use case revision; fix review uses run; disconnect uses connection/repo. Return resourceRevision for primary mutable resource, parentRevision for changed case on child write; list/detail resources carry revision. Missing428, stale412 after authorization; domain exact safe replay can precede stale comparison as documented. No last-write-wins merge. Persistent key fields exist only for case/run/check; other writes use revisions/unique-domain receipt, not silently invented key storage.

## Proposed schema amendment and implementation gates

**P3-SC01 — PROPOSED, human review required before affected Build:** add minimal processingApproval receipt to investigation_runs: provider, policyVersion, approvedAt, approvedBy (owner reference), contextFingerprint. Persist in admission transaction with frozen snapshot; no raw prompts/security tokens/preview IDs required. This is durable proof of approved data handling, not hidden reasoning. User approved preview+explicit consent and no new collection; exact fields here remain a reviewable addition to PLAN-002. Prior database documents/models are not edited, no collection added. If not approved, stop affected AI admission implementation rather than silently omit audit evidence.

Unresolved gates: actual transaction topology/index behavior; auth lifetimes/hash parameters and broad replay response; callback origin/proxy/cookie deployment; GitHub credential encryption provisioning and access revalidation; approved provider/data/audience/free-tier/budget policy; finite retention/purge schedules and numeric settings; isolated transaction/race tests. PLAN-004 will design provider/context/output algorithms only after separate authorization; it must not retroactively expand permissions. R-001..007 privacy/auth/ownership/input/render/origin risks and other open risk-register entries remain open until evidence closes them. No paid service/Redis introduced.

## Frontend Axios integration boundary

Backend and its tests must complete before frontend features. Configure one public API base /api/v1; frontend public config never includes backend env secrets. Axios private requests attach current memory access token; credentials=true only for intended cookie auth/flow endpoints (OAuth start needs cookie receipt), correct CSRF binding on auth paths. Exact credentialed CORS origin, never wildcard. Browser Origin is supplied by browser; application must not fabricate it. Preflight allows only required methods/headers, expose X-Request-ID, Location, Retry-After; cross-origin Set-Cookie is not JS-readable. SameSiteLax assumes compatible same-site HTTPS deployment; cross-site hosting requires explicit reviewed redesign, not silent cookie weakening.

Single-flight interceptor refreshes eligible401 once, never intercepts login/refresh recursively; session-revoked failure clears private Redux/query/cache and memory token, routes sign-in. No sensitive browser persistence; cross-tab coordination must avoid broadcasting credential values. Attach AbortSignal on navigation; aborting client request does not cancel server run—R05 explicit cancellation is separate. Persist operation key/time/body/revision in in-flight memory for bounded transport retry; no blind POST replay/new keys on timeout.429 honor Retry-After,503 safe limited read retry; 412 refetch/reconcile,409 inspect specific state/code. Field issues map stable paths to labeled inputs without echoing secret values.

Show saved only on durable receipt;202 analyzing/deleting != completed. Poll R03 at proposed3s initial, backoff to15s with jitter, pause hidden/offline, stop terminal or inaccessible/sessionexpired; no aggressive resultGET loop. Result GET separately once available; display partial/stale/limitations and attribution visibly. History/error/empty/loading distinct; bounded page items preserve cursor/filter; resetting filters resets cursor. Async announcements concise, keyboard/focus retained, long code inert/locally scrollable. No upload progress UI because upload API deferred; unsupported files get clear guidance to approved text evidence. Unsaved sensitive input stays memory with explicit save/discard choice. Demo UI must visibly label simulated/prerecorded sample, never reuse private cache.

## Fictional wire examples

The OpenAPI request/response examples are schema illustrations, not test executions or usable credentials. For semantic examples: I01 body {"description":"Cart total stays at 20 after removing the second item."}; preserve fictional Idempotency-Key and original X-Operation-Created-At on retry. Preview review then R01 uses opaque returned previewId/fingerprint and actual reviewed policy, not the placeholder example values. E01 api_response inputs may hold {"total":10} expected and {"total":20} actual; comparison yields value difference at /total. This is illustrative, no comparison ran. A generated test is initially not_executed; a new actual check starts not_run until a human reports real observations. Success/error envelopes and actual example schema validation results are recorded separately in session evidence.
