# PLAN-004 — Source retrieval, redaction and exact context consent

Stage 2 — Plan. FR-GITHUB-003/004, FR-EVID-001/003, FR-INV-003, FR-AI-001..003; BR-006..011/021/022; R-001/008/010..015. EP-I07 prepares; EP-R01 consumes; R06 answers require new preview. Human explicitly approved five-minute expiry in this session. Selection/preview amendments below are proposals; [integration review](PLAN-004-integration-review.md) gates implementation. No context/provider request made.

## Deterministic retrieval-v1

Select one authorized repo commit; branch label is descriptive, SHA immutable. Prefer bounded nonrecursive root tree then targeted child trees (max depth6) in lexicographic deterministic order with priority paths. Maximum12 tree requests,5000 retained entries and2MiB aggregate tree response bytes, subject to total request/deadline cap. Do not interpret an incomplete tree as all files scanned. A recursive tree response is optional only if same byte/entry caps enforced while reading; truncated response leads to targeted nonrecursive reads inside remaining budget, never unbounded recursion/pagination. [Git trees documentation](https://docs.github.com/en/rest/git/trees) describes truncated results and nonrecursive subtree retrieval. Mark tree coverage incomplete and ask a more specific hint if insufficient; exact-path targeted lookup can proceed under same budgets without scanning entire repo. No content fetched for every tree entry.

Candidate extensions initially .ts/.tsx/.js/.jsx/.mjs/.cjs/.json plus safe package manifest/testing config; README .md only if explicitly relevant, never a trusted instruction file. No dynamic config loading. Exclude .env and .env.*, private-key/certificate credentials, .git, node_modules/vendor, dist/build/coverage/.next, minified/generated files, lockfiles, archives, binaries, symlinks (mode120000), gitlinks/submodules (160000) and unusual modes. Exact hints cannot override exclusion. .env.example may also contain actual credentials: exclude by default, future explicit sanitized note evidence instead. Nested paths validated against tree/commit; never OS filesystem traversal or module resolver execution.

| Signal | Score | Matching and purpose | Limitation / tie rule |
| --- | ---: | --- | --- |
| Explicit user safe full path |100 | Exact case-sensitive repo-relative match | Missing path shown, no nearest invented file |
| Stack frame path |80 | Exact matched suffix/full path at segment boundaries, source line hint | Multiple suffix matches remain ambiguous, retain candidates |
| Explicit basename |40 | Exact final segment | Common index.ts low discrimination |
| Function/class token |20 | Bounded case-sensitive token in path basename or selected content | No repo-wide content search; not AST proof |
| API route |15 | Literal route segments vs file/directory tokens | Framework convention uncertain |
| Error/feature tokens |10 each/max20 | Up to8 normalized allowlisted tokens length3..64 match path segments | No fuzzy semantic certainty |
| Source/test/config preference |5 | Supported source first; tests/config only for relevant conventions | Never overrides secret/generated exclusion |
| Same directory/local import |10 | One-hop relative import of top candidate after safe parse | Candidate evidence only, no recursive graph |

Sum eligible signals once per type; no repeated-token score inflation. Tie by exact-path match, total DESC, shallower path then codepoint path ASC; stable across identical input/tree. Rank window anchors from explicit stack line, then literal symbol/error occurrence in selected content, else top-of-file with limitation. Imports: optional at most2 additional one-hop relative targets, included in8file cap; resolve only finite existing JS/TS extension/index alternatives at same SHA; no external package, absolute or URL imports, tsconfig plugins or deeper traversal. Unmatched mention is a limitation, not failed assertion or source location.

Fetch at most8 regular text blobs including dependency targets; <=64KiB decoded each, <=512KiB decoded aggregate, UTF8 valid/noNUL, reject binary/very long lines (>4KiB) or known minification. Bound encoded blob JSON/stream before allocation (<=96KiB each plus small envelope); enforce total HTTP bytes separately. [Git blobs documentation](https://docs.github.com/en/rest/git/blobs) supports explicit read blob IDs and encoded content; BugPilot caps intentionally smaller than service capabilities. Read-only even executable-mode source: read as inert text, never run. Unknown size requires streaming bound, not trust declared size.

Select one contiguous window/file,<=80 original lines/window and<=8KiB/window; coalesce overlapping windows, preserve original1-based line numbers, source aggregate<=32KiB, total preview source items<=8 (OpenAPI ceiling20). A line too large is omitted as a whole with reason; never renumber or conceal slicing. Use one window per unique path to preserve PLAN-002 sourceFiles path uniqueness; distant relevant lines require user selection/new preview, not a silent second same-path source row. No leading/trailing synthetic code presented as actual source. Window metadata includes SHA/path/start/end and stable opaque sourceId mapped to captured approved window. A file's actual code only from returned immutable blob, not provider-generated quotation.

Empty/huge/truncated repo, no matching code, unsupported types, missing referenced files: show omissions and guidance, proceed only to honest limited evidence-based output if selected authorized source exists; no file-specific patch if target absent. Secret/binary/access failures never bypassed because user insists. Ranking is heuristic, deterministic ordering not empirical retrieval accuracy.

## Central application budget proposals

Limits below are application-controlled settings, not Gemini/GitHub quotas or benchmarked capacity. Earlier PLAN-003 ceilings remain outer bounds; this stage proposes stricter dispatch budgets, not wire changes except explicit amendments. Implementation cannot enable external calls until approved limits and selected provider capabilities/data policy verified.

| Resource | Proposed finite policy |
| --- | --- |
| Intake/evidence | Description8000chars; expected/actual4000each; environment2000;10items/32KiB each/128KiBcase; no silent evidence text shortening |
| Tree / fetch |5000entries/2MiB/12tree requests/depth6;8files/64KiB each/512KiB decoded; aggregate preview prep45s and32GitHub requests including retries/probes |
| Source selected |8windows,1/file,80lines/8KiB each;32KiB aggregate, within exact payload budget |
| Exact user JSON payload |48KiB UTF8 serialized hard ceiling; no hidden raw inputs elsewhere |
| Trusted prompt + output schema |16KiB serialized ceiling, immutable version; all total serialized input<=64KiB |
| Input budget estimate | UTF8 byte count as pessimistic planning units, <=65536estimated token units including trusted material; not actual tokenizer or guaranteed universal token bound |
| Provider output | maxOutputTokens proposed4096 only if verified selected model supports; transport body<=384KiB, candidate/public result<=256KiB, depth12,5000nodes |
| Run limits |120s monotonic deadline including pre-dispatch revalidation/provider/local validate/persist; preview prep separate45s; provider per-call75s within remaining deadline |
| Attempts / concurrency | Proposed5 logical runs/case lifetime including cancelled/failed/interrupted;<=2clarification rounds; one active/account/case; global1 |
| Daily app reservations | Proposed10global/3owner UTC-day; no refund for unknown sent request; stricter operator-approved actual free quota wins |
| Preview | Approved5min; one owner/case,2owner total,20global; canonical payload<=48KiB, per-record serialized footprint<=128KiB; reserved global8MiB |

Input estimator deliberately overestimates for ordinary text but is not a provider guarantee. No remote countTokens call before consent; capability validation/large safety margin and model-specific future non-sensitive tests required. If selected model cannot safely support configured estimate/output, disable admission rather than guessing current context size. Do not silently append schema/history/previous result/tool response outside approved payload. String byte caps aggregate before escaping and after JSON serialization, including line labels/redaction placeholders.

Budget selection order: user description/core supplied behavior first, explicitly selected evidence in stable ID order, explicit source hints/stack windows then other ranked windows. Never trim source/evidence invisibly: whole evidence items or complete windows omitted with reason, display omission ledger. If essential item cannot fit, require user exclusion/narrower selection/new preview; no automatic new provider call to summarize large content. Redaction and omissions occur before final hash/review; changing either invalidates prior preview. Max safe context response384KiB remains outer API ceiling, actual displayed data at48KiB dispatch policy.

## Sensitive-data treatment

Fixed bounded detectors, not arbitrary regex execution: known credential assignments/header/cookie fields; token/key-like values; PEM boundaries; credentials in URI authority/query; DB connection credentials; common secret environment variable names; sensitive JSON field names; email/phone/account identifiers as potential PII. Bound matches/input/time, scan only bounded data. Avoid high-entropy-only “safe” claims and catastrophic regex. Never print matched value or keep original secret in omission/error/audit text.

| Category | Action | Useful context preserved |
| --- | --- | --- |
| Private keys, actual env/secrets files | Exclude entire file before contents fetched when path identifies it; block if detected later | Safe generic exclusion reason, not key/path value leak |
| Authorization/Cookie/session/DB credentials | Replace complete value with [REDACTED_CREDENTIAL] in copy | Header/field name and line location; no hash of secret in user UI |
| API key/token/password assignments | Replace bounded value; whole-item block for unsafe uncertain match | Surrounding nonsecret syntax, original line number |
| Sensitive JSON response fields | Structural redacted string/null representation explicitly marked, no claim type preserved | Deterministic comparison uses independently sanitized user-supplied pair; do not recompute hidden originals |
| Potential personal/confidential prose | Hold for user remove/sanitize or refuse | State uncertainty; no automated guarantee |
| Ambiguous false positive | User edits evidence/omits source and prepares new preview | No reveal original matched secret by “show detected value” control |

Redaction copy never mutates original evidence silently; original remains subject to authorized private text view/retention, safe context displays sanitized bytes only. Best-effort scanner cannot make private/proprietary content suitable by deleting token patterns; allowed-data policy independently blocks confidential/private repository context until approved handling exists. In initial recommended live policy only public authorized nonconfidential or synthetic sanitized sample data, no actual sensitive/private data send. Line replacement preserves newline count; canonicalize source CRLF to LF for display/matching with explicit transformation, leave actual line mapping stable. Model quotes checked against approved sanitized text only, never reveal redacted originals. Omission reasons safe enums; ordinary allowed paths visible only to owner after source authorization. Cap visible omission entries50: keep up to49 prioritized concrete entries plus one path=null/context_budget summary marker when more exist; proposed exact-payload limitations (<=10items/500chars) explain aggregated categories/counts only when actually counted, otherwise state additional coverage unknown. Never return an unbounded excluded-file list or pretend every repository file was inspected.

## Exact payload, proposed API corrections and fingerprint

**P4-API01 PROPOSED:** existing PreviewInput only fileHints and ContextContent lacks clarification answers and explicit exclusion controls. Add optional excludeEvidenceIds (<=10 unique owned IDs), excludePaths (<=20 exact safe paths), plus preview content.clarificationAnswers (<=6 bounded answered/skipped items with original question text/status and actual answer or null). Include context format/version and visible limitations/omissions in exact user payload (or wrapper field explicitly identified as transmitted). Add ContextPreview.approvedContextJson (exact canonical text<=48KiB) as authoritative transmitted payload, with content/repository/omissions derived views required to agree; add providerBinding for provider/model/template/schema/config fingerprint. ProcessingPolicy dataCategories adds clarification and maxItems4 together under amendment. Bind provider/model/config/output/template versions visibly in preview metadata. This is necessary to satisfy exclusion/review and avoid hidden transmission of answers. Do not modify prior OpenAPI/API contracts now; affected implementation blocked until amendment reviewed. Excluding data never removes it from saved case; removal/replacement remains explicit evidence API. fileHints are ranking, not an exclusion list.

Proposed internal payload bugpilot-context-v1, never a direct DB document:
- Case opaque reference + supplied description/problem/expected/actual/environment with origin labels (user_provided, extracted_observation, unknown; model inference excluded until user-reviewed).
- Exact selected evidence IDs/kinds/labels/sanitized content; deterministic comparison summary/diff with active config; no unseen raw expected/actual bodies.
- Actual clarification question/answer or skipped status, relevant original run reference for provenance.
- Authorized repository ID+immutable SHA and selected sourceId/path/window line coordinates/text.
- Visible omissions/conflicts/unknowns, constraints are trusted template separately; no tokens/session IDs/owner email/remote URL authority.
The complete transmitted user-data object must be rendered or inspectable verbatim in preview. If UI prettifies, provide exact JSON text view; wrapper hash/expiry/auth metadata not sent unless explicitly listed. “Exact” means canonical payload bytes, not equivalent body reconstructed from latest DB after review.

Use established Node crypto SHA-256 over deterministic canonical UTF8 JSON (fixed schema field order, arrays stable, no Unicode normalization of content) for contextFingerprint. No custom signature/auth scheme; random preview ID32bytes via platform secure RNG, base64url. Internal binding record carries actor/session/case/contextVersion/caseRevision, repository ID/SHA/connection+repo epochs, selected evidence versions/checksums, policy/provider/model/template/schema/config digest, monotonic expiry and byte accounting. Fingerprint is change detection, NOT authorization or proof of nonsecret content. Logs do not store raw payload/secret-derived checksums.

## Temporary memory and single-use admission

Bounded Map with per-record canonical Buffer and bounded reference metadata; reserve128KiB/record before preparation, global8MiB includes payload/index accounting and bounded prep staging. One inflight preparation globally,2MiB tree and512KiB fetched buffers sequential/discarded, total proposed temporary budget16MiB including parser/provider staging; actual heap overhead measured in Build and process hard memory limit separately required. Server rejects when capacity unavailable; no promise V8 heap equals serialized bytes. Maximum20 previews/2owner/1owner-case. Invalidate older same-case preview on successful replacement; never evict silently mid-consumption. Timer cleanup every30s plus lazy expiry on each lookup, unregister exact byte reservations; monotonic clock expiry plus server expiresAt for UI. Deletion/logout/disconnect/config change invalidates matching records immediately. Restart loses all records, no disk/Redis/new collection.

Consumption algorithm (T4-09/10):
1. Validate actor/headers/key/body; check durable same-key authorized run first. Exact replay returns existing logical run before preview expiry/consumed/stale comparison, including unknown-commit recovery; changed fingerprint/body conflicts.
2. Atomically transition ready -> claimed within same JS critical section with no await. Bind request fingerprint/key claim, never let second different key consume concurrently. Validate exact owner/session/case/hash/expiry/current policy/config.
3. Fetch fresh access proof outside transaction; then transaction rechecks live/current versions/epochs/limits, persists frozen snapshot+minimal consent receipt and admission guards. External access proof cannot be atomic with remote GitHub; revalidate before dispatch.
4. On successful commit mark consumed, remove sensitive memory payload; frozen approved sanitized payload must be durably reproducible from run snapshot (P4-DB01). Client202 only after commit. No new key can use consumed preview.
5. Known abort before commit can restore ready only if proof confirms no created run and preview still valid/unchanged; otherwise invalidate/reprepare. Unknown commit keeps claim fenced; reconcile DB by key, never release merely on transport timeout. Same-key retry returns committed run; no provider dispatch until commit known.
6. Dispatch guard ensures current active application session, account, live case/context/evidence/access epochs and same policy/provider/model/template/config fingerprint. If configuration/context changed, stop; never rebuild/expand data. Revalidation reads may observe permissions, not add repository content.

After durable admission snapshot becomes run-owned immutable approved context; five-minute expiry controls admission, not mid-call completion. Dispatch must also be within120s deadline and unchanged session/policy/config. Proposed0automatic provider retries: any new model call needs a new preview and explicit user action; safe DB read/write retries and GitHub GET retries do not expand payload. Single-use consent is for one dispatch, not an unlimited dialogue.

Persist P3-SC01 consent receipt provider/policy/approvedAt/by/contextFingerprint plus P4-DB01 template/schema/model/config binding and exact snapshot mapping; no complete sensitive consent payload in audit logs. Required run input/source data remains private retained application content under purge policy, not audit log. Deletion/removed evidence purges machine-derived copies. All tests T4-04..10/17/18 planned only; preview race, memory accounting/expiry, restart/config change and secret canaries need real implementation evidence.
