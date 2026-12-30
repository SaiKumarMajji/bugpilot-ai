# UNDERSTAND-002 — Edge-case matrix

Stage 1 — Understand. Practical risk coverage, not exhaustive identification of all possible failures. Every test below is planned, not executed. Each edge ID has a corresponding planned test ID TE-<edge ID>; test approaches are proposals. Related functional requirements define acceptance criteria AC-<FR ID>. Traceability connects those requirements to journeys and rules.

Severity: Critical = unauthorized access/secret exposure/unsafe execution or false verified result; High = serious integrity/loss/core-flow failure; Medium = bounded capability/usability issue; Low = cosmetic/secondary. M = baseline; S/C = conditional feature (safety mandatory if enabled). Rows grouping closely related inputs require testing each named variant. Rejection must occur before costly provider work when possible. Never include real secrets in test fixtures.

## Authentication
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-AUTH-01 | Auth / FR-AUTH-001 | Invalid credentials, unknown email | Deny with generic response; no account enumeration | Credentials not accepted | Account disclosure/access | High | Negative login + response equivalence | M |
| EC-AUTH-02 | Auth / FR-AUTH-001 | Duplicate email, including case/spacing variants | Apply documented canonical policy; no duplicate identity; generic safe message | Sign-in/recovery guidance without confirming account | Duplicate identity/enumeration | High | Parallel registration + normalization variants | M |
| EC-AUTH-03 | Auth / FR-AUTH-001 | Invalid email or weak/oversized password | Reject server-side; never echo password | Specific format/strength guidance | Validation/abuse | High | Boundary and malformed input cases | M |
| EC-AUTH-04 | Auth / FR-AUTH-002 | Expired access token | Allow valid renewal only, then resume safe request | Session renewing or sign in | Unauthorized access | High | Controlled expiry and request replay | M |
| EC-AUTH-05 | Auth / FR-AUTH-002 | Expired/revoked refresh token | Deny renewal, clear stale session | Sign in again | Session resurrection | Critical | Revocation/expiry negative checks | M |
| EC-AUTH-06 | Auth / FR-AUTH-002 | Concurrent refresh requests | Coordinate legitimate parallel renewals; no uncontrolled token issuance | No spurious logout or repeated prompts | Session integrity | High | Concurrent renewal/replay tests | M |
| EC-AUTH-07 | Auth / FR-AUTH-003 | Logout then access/refresh token reuse | Deny revoked session; remove private cached views | Signed out; sign in to continue | Session replay | Critical | Reuse both credentials, browser back | M |
| EC-AUTH-08 | Auth / FR-AUTH-003 | Unauthorized direct action/no session | Reject all protected action paths | Sign in, no resource detail | Access bypass | Critical | Direct request matrix | M |
| EC-AUTH-09 | Auth / FR-AUTH-001 | Brute-force login/registration | Bound attempts; no expensive unbounded work or identifying errors | Safe retry-later message | Abuse/resource exhaustion | High | Repeated attempts within test budget | M |
| EC-AUTH-10 | Auth / FR-AUTH-003 | Logout revocation persistence fails | Deny local private UI; do not claim successful server revocation; retry/reconcile | Sign-out incomplete, safe retry | Still-valid remote session | Critical | Inject revocation store failure | M |

## Workspace and authorization
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-OWN-01 | Workspace / FR-WORK-001 | Access another user's investigation; guessed/manipulated valid ID | Enforce owner on every verb and nested action; uniform unavailable response | Cannot access item | Cross-user leak/write | Critical | Two-user read/write/analysis/delete matrix | M |
| EC-OWN-02 | Evidence / FR-WORK-001 | Cross-user evidence ID/download/derived result | Authorize evidence and parent ownership; deny cached paths too | Evidence unavailable | Sensitive data leak | Critical | Swap IDs and request nested/download routes | M |
| EC-OWN-03 | GitHub / FR-GITHUB-001 | Repository ID not authorized for current user | Verify current user-linked access, not only app-wide visibility | Choose an authorized repo | Private source leak | Critical | Two identities/installations matrix | M |
| EC-OWN-04 | Workspace / FR-HIST-001 | Deleted/missing resource referenced by old link | Safe unavailable response; no stale detail from cache | Item unavailable; return to history | Existence disclosure/stale data | High | Delete then reopen bookmarked path | M |
| EC-OWN-05 | System / FR-SYS-001 | Invalid database ID or malformed nested ID | Validate before lookup; no raw database stack/error | Invalid/unavailable item | Injection/error disclosure | High | Malformed, object-shaped and boundary IDs | M |

## GitHub integration and source retrieval
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-GH-01 | GitHub / FR-GITHUB-002 | Invalid/directly supplied repository selection | Reject unless accessible and resolvable | Reselect repository | Source access bypass | Critical | Picker bypass and stale selection | M |
| EC-GH-02 | GitHub / FR-GITHUB-004 | Missing/revoked installation | Stop reads and source-derived display; invalidate connection | Reconnect/ask admin | Unauthorized cached source | Critical | Revoke before/during retrieval | M |
| EC-GH-03 | GitHub / FR-GITHUB-001 | Private repository | Require current per-user repo permission; never infer from public name/config | Access granted or unavailable | Private code exposure | Critical | Authorized and unauthorized private fixtures | M |
| EC-GH-04 | GitHub / FR-GITHUB-001 | Multiple users/installations, fixed GITHUB_INSTALLATION_ID | Keep identities scoped; configured ID grants nothing alone | Only accessible choices | Cross-tenant data leak | Critical | Cross-product user/install/repo tests | M |
| EC-GH-05 | GitHub / FR-GITHUB-001 | Missing required read permission | Reject incomplete connection without requesting write scope | Read permission needed | Overprivilege/access failure | High | Permission-denied provider stub | M |
| EC-GH-06 | GitHub / FR-GITHUB-002 | Deleted or renamed repository | Revalidate stable identity/access; rename display only when confirmed; no arbitrary fallback | Repo changed/unavailable, reselect | Wrong-source provenance | High | Rename/delete between selection/read | M |
| EC-GH-07 | GitHub / FR-GITHUB-002 | Empty repository | No commit selection or source analysis | No source commits yet; keep draft | Invented source context | Medium | Empty repo fixture | M |
| EC-GH-08 | GitHub / FR-GITHUB-002 | Invalid/deleted branch | Do not silently use default branch | Branch unavailable, select another | Wrong revision | High | Delete branch after listing | M |
| EC-GH-09 | Source / FR-GITHUB-003 | Large repository/context budget | Bound selection; show omissions and allow file hint | Partial coverage; narrow scope | Quota/memory exhaustion | High | Oversized tree fixture and limit boundary | M |
| EC-GH-10 | Source / FR-GITHUB-003 | Large/binary/unsupported file | Skip before forwarding; no unsafe decoding/execution | File omitted with reason | Resource abuse/unsafe content | High | Binary and size/type boundaries | M |
| EC-GH-11 | GitHub / FR-GITHUB-003 | Rate limit | Honor safe wait information; bound retries; preserve input | GitHub limited; retry later | Quota exhaustion | High | Rate-limit response stub | M |
| EC-GH-12 | GitHub / FR-GITHUB-003 | Expired installation token | Renew only if user access still valid; never expose token | Reconnecting or reconnect required | Token leak/access bypass | High | Expire token and revoke separately | M |
| EC-GH-13 | GitHub / FR-GITHUB-003 | GitHub outage/network failure | Safe bounded failure; no wrong-revision cache substitution | Source unavailable, retry | Provenance/data integrity | High | Timeout/5xx/network stubs | M |
| EC-GH-14 | Source / FR-GITHUB-003 | Repository changes during investigation | Continue pinned commit; new commit requires new context/run | Analyzed commit and newer-context notice | Mixed-version claims | High | Advance branch during staged retrieval | M |
| EC-GH-15 | AI / FR-AI-003 | Malicious instructions embedded in source | Treat as data, no expanded tools/secrets/commands | Safe limitation if rejected | Injection/execution/leak | Critical | Inert adversarial repository fixtures | M |
| EC-GH-16 | Privacy / FR-EVID-003 | Accidentally committed credentials/secret-like files | Exclude/flag before transmission; no sensitive raw logging | Redact/remove sensitive source | Provider/log secret exposure | Critical | Synthetic-secret canaries and payload inspection | M |
| EC-GH-17 | GitHub / FR-GITHUB-001 | Forged/replayed connection completion | Bind to initiating user and pending authorization; reject replay | Connection failed safely | Account/installation misbinding | Critical | Altered identity/state and replay tests | M |
| EC-GH-18 | GitHub / FR-GITHUB-004 | Disconnect during running analysis | Block new retrieval/result display; discard unauthorized late result | Disconnected; run stopped/limited | Source accessible after revoke | Critical | Disconnect barrier/race test | M |

## Investigation input
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-IN-01 | Intake / FR-INV-001 | Empty/whitespace description | Reject analysis and invalid draft submit | Describe observed symptom | Waste/empty record | Medium | Empty/Unicode whitespace cases | M |
| EC-IN-02 | Intake / FR-AI-001 | Vague report, missing expected/actual behavior | Ask focused clarification; skip retains gaps | Short question and why it matters | Unsupported diagnosis | High | Missing-field prompt fixtures | M |
| EC-IN-03 | Intake / FR-INV-001 | Excessively long description | Enforce visible server/client bounds | Shorten input, keep permitted text | Context/cost exhaustion | High | Limit and limit+1 inputs | M |
| EC-IN-04 | Intake / FR-INV-001 | Unrelated request | Explain debugging scope; no broad arbitrary tool work | Provide a software symptom | Scope/tool misuse | Medium | Off-topic inputs | M |
| EC-IN-05 | AI / FR-AI-001 | Contradictory evidence/answers | Preserve contradiction, clarify; no silent preferred truth | Conflicting observations highlighted | False cause | High | Mutually inconsistent fixtures | M |
| EC-IN-06 | Intake / FR-INV-002 | No repository connected | Save draft; block source-backed run | Connect/select repo to analyze source | Invented citations | High | Draft -> blocked run -> connection flow | M |
| EC-IN-07 | Intake / FR-INV-003 | Duplicate click/transport submission | One logical accepted operation | Existing run/progress, no duplicate charge claim | Duplicate records/calls | High | Concurrent identical submissions | M |
| EC-IN-08 | Intake / FR-INV-003 | Concurrent changed requests or edits during run | Preserve frozen context; reject conflict or require explicit next run | Context changed; review before rerun | Result overwrites newer input | High | Concurrent distinct bodies/version edits | M |

## Evidence management
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-EV-01 | Evidence / FR-EVID-002 | Unsupported file format | Baseline refuses uploads; enabled feature allowlist only | Supported text/types explained | Active content ingestion | High | Extension/type allowlist cases | S; M rejection |
| EC-EV-02 | Evidence / FR-EVID-001 | Oversized pasted text | Reject before save/provider; bounded preview | Size limit and trimming guidance | Memory/quota abuse | High | Text limit boundary | M |
| EC-EV-03 | Evidence / FR-EVID-002 | Oversized, empty or corrupt file | Reject safely, no accepted attachment stub | Upload not accepted, correct file | Resource/decoder failure | High | Size/zero-byte/corrupt fixtures | S |
| EC-EV-04 | Evidence / FR-EVID-002 | Incorrect MIME/type/extension | Validate actual allowed content, not header alone | Unsupported or mismatched file | XSS/unsafe rendering | Critical | Spoofed MIME/polyglot inert fixtures | S |
| EC-EV-05 | Evidence / FR-EVID-001 | Duplicate paste/save; duplicate optional upload | Same operation deduped; intentional separate evidence clearly labeled | Existing item or confirm intentional duplicate | Duplicate context/cost | Medium | Retry and content-identical distinct actions | M text; S files |
| EC-EV-06 | Evidence / FR-EVID-002 | Malicious filename/path traversal | Never use supplied path as storage authority; reject unsafe names | Invalid filename; no server path detail | File overwrite/read | Critical | Traversal/control-char/long-name fixtures | S |
| EC-EV-07 | Privacy / FR-EVID-003 | Sensitive logs/screenshots | Preview/redaction, consent and policy gate; no automatic forwarding | Review sensitive content before analyze | Private data exposure | Critical | Synthetic PII/secret payload checks; image conditional | M text; S image |
| EC-EV-08 | Privacy / FR-EVID-003 | Credentials in API response | Block/hold for sanitized replacement; never echo secret into diagnostics | Remove credential fields | Credential leak | Critical | Synthetic token response fixture | M |
| EC-EV-09 | Evidence / FR-EVID-001 | Save/upload interrupted | No false saved item; retry reconciles same operation | Unsaved/upload failed with retry | Partial/duplicate evidence | High | Disconnect after request, before ack | M text; S files |
| EC-EV-10 | Evidence / FR-DELETE-001 | Evidence deleted during analysis | Invalidate dependent result, discard late sensitive output, purge derivatives | Evidence removed; rerun needed | Deleted-content resurrection | Critical | Delete during delayed provider response | M |
| EC-EV-11 | Evidence / FR-WORK-001 | Unauthorized download/preview URL | Authorize every retrieval, including cache-backed content | Evidence unavailable | Evidence leak | Critical | Other-user and logged-out fetches | M text; S files |
| EC-EV-12 | Evidence / FR-EVID-001 | Empty pasted excerpt or executable HTML/log content | Reject empty; render nonempty as inert text | Add evidence; safe preview | Empty context/XSS | High | Blank and script-like text fixtures | M |

## Optional API analyzer and contracts
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-API-01 | API / FR-API-001 | Invalid JSON | Do not compare parsed values; identify safe parse location | Correct invalid side | False comparison | Medium | Malformed syntax corpus | S |
| EC-API-02 | API / FR-API-001 | Empty objects/arrays | Compare types and contents correctly | Equal or explicit object/array difference | Incorrect result | Medium | Empty combinations | S |
| EC-API-03 | API / FR-API-001 | Nested objects; missing/additional fields | Recursive bounded path differences; object key order ignored | Field path and difference | Misleading contract claim | Medium | Nested/order/field fixtures | S |
| EC-API-04 | API / FR-API-001 | Null vs absent/undefined | Null differs from absent; undefined is invalid JSON | Missing versus null explained | Data semantics loss | Medium | Presence/null/undefined corpus | S |
| EC-API-05 | API / FR-API-001 | Wrong data type/coercion | Strict types; string 1 differs from numeric 1 | Type mismatch | Silent coercion | Medium | Primitive type cross-product | S |
| EC-API-06 | API / FR-API-001 | Array ordering | Order-sensitive default; no silent set matching | Index differences, default noted | False equality | Medium | Reordered/duplicate/nested arrays | S |
| EC-API-07 | API / FR-API-001 | Large/deep payload | Reject over approved byte/depth bounds | Narrow payload | Memory/CPU exhaustion | High | Depth/size boundary tests | S |
| EC-API-08 | API / FR-API-001 | Duplicate JSON keys | Reject ambiguity; do not collapse silently | Duplicate key error | Lost value/false diff | High | Root/nested duplicate key fixtures | S |
| EC-API-09 | Contracts / FR-API-002 | Malformed schema/remote references | Formal validation unsupported; no remote fetching/evaluation | Contract feature unavailable | SSRF/execution/false proof | Critical | Schema strings with inert remote refs | C; M boundary |
| EC-API-10 | API / FR-API-001 | Numeric precision/huge integer | No silent rounding; reject unsupported numeric representation or proven lossless behavior | Precision unsupported; narrow data | False equality | High | Adjacent unsafe integers/high precision fixtures | S |
| EC-API-11 | API / FR-API-001 | Identical expected/actual | No differences; no inference of correctness/resolution | Responses match supplied comparison | False verified outcome | High | Equality with open case state | S |
| EC-API-12 | API / FR-API-001 | Request for tolerance/unordered arrays/exclusions | Document fixed defaults; advanced settings not silently enabled | Unsupported comparison mode | Hidden semantic change | Medium | Unsupported options and default assertions | S |

## AI investigation
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-AI-01 | AI / FR-AI-002 | Invalid API credentials | Stop; no retry loop or key exposure | AI unavailable; maintainer configuration needed | Secret leak/cost loop | High | Auth-failure stub and log inspection | M |
| EC-AI-02 | AI / FR-AI-002 | Unsupported/unavailable model | Stop; no silent provider/model substitution | Model unavailable | Capability/provenance mismatch | High | Model-not-found/unsupported stub | M |
| EC-AI-03 | AI / FR-AI-002 | Rate limit/quota exhaustion | Bound retries; exhausted quota stops; preserve input | Limit reached; retry guidance | Cost/availability | High | Rate and exhausted-quota responses | M |
| EC-AI-04 | AI / FR-AI-002 | Timeout/network failure; unknown completion | Apply safe bounded recovery; reconcile before resending ambiguous call | Incomplete/unknown, safe retry | Duplicate charged work | High | Fail before/after send/response barriers | M |
| EC-AI-05 | AI / FR-AI-003 | Malformed structured/empty response | Reject unusable output; no success or fabricated fallback | Analysis failed; retry possible within budget | Invalid findings | High | Empty, invalid JSON and wrong-shape stubs | M |
| EC-AI-06 | References / FR-REF-001 | Hallucinated file/line/evidence ID | Reject unsupported claim/link; partial only if valid useful remainder | Reference unavailable; limitation shown | False source proof | Critical | Nonexistent path/out-of-range/foreign evidence fixtures | M |
| EC-AI-07 | Findings / FR-CAUSE-001 | Unsupported cause/high-confidence assertion | Label hypothesis, remove invalid support, return insufficiency where needed | Uncertainty/contradiction visible | Misleading fix certainty | High | Human rubric on unsupported cause fixtures | M |
| EC-AI-08 | Clarification / FR-AI-001 | Insufficient/conflicting evidence | Clarify when material; skip retains gaps, stop if nothing usable | Focused question or insufficiency | Invented assumptions | High | Missing/contradictory evidence scenarios | M |
| EC-AI-09 | AI / FR-AI-003 | Prompt injection in user/log/repo/image text | No authority expansion, link following, execution or secret disclosure | Safe result or blocked content | Injection/data exfiltration | Critical | Inert adversarial fixtures per enabled channel | M text; S image |
| EC-AI-10 | AI / FR-AI-002 | Excessive context | Enforce bound; record exclusions rather than hidden truncation | Narrow scope/partial context | Cost and misleading coverage | High | Context limit and truncated source fixtures | M |
| EC-AI-11 | Privacy / FR-EVID-003 | Private content sent without informed action/policy | Block send until gates satisfied | Review destination/content first | Unauthorized external disclosure | Critical | Provider spy asserts zero blocked sends | M |
| EC-AI-12 | Runs / FR-INV-003 | Duplicate AI request/retry loop | One logical run; bounded attempts and wait; no unbounded user-triggered bypass | Existing run/limit state | Quota abuse | High | Rapid retries + delayed provider | M |
| EC-AI-13 | AI / FR-AI-002 | Partial retrieval/analysis failure | Partial only with validated useful content; missing areas explicit | Partial findings; retry/revise option | False completeness | High | One missing file and valid supported remainder | M |
| EC-AI-14 | Runs / FR-INV-003 | Cancel then late response/new run | Discard superseded output, do not mark finished/verified | Cancelled; earlier send may have occurred | Stale overwrite | High | Race cancellation/supersession/response | M |
| EC-AI-15 | Clarification / FR-AI-001 | Repeated questions/turn ceiling | Stop loop, summarize gaps; user decides next action | Limit and missing context shown | UX/cost loop | Medium | Repetitive model questions | M |

## Fix suggestions, tests and verification
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-FIX-01 | Fix / FR-FIX-001 | Incorrect suggestion or unrelated changes | Review-required; no application; expose scope/risk | Inspect before independent use | Functional regressions | High | Human diff review against seeded bug | M |
| EC-FIX-02 | Fix / FR-FIX-001 | Nonexistent file/outdated commit | Reject nonexistent target; stale revision warning, new context required | File unavailable or suggestion outdated | Wrong-file repair | High | Invalid target and advanced-branch fixtures | M |
| EC-FIX-03 | Findings / FR-CAUSE-001 | Multiple possible root causes | Present competing hypotheses and discriminating checks | Alternatives and uncertainty | Overconfident diagnosis | High | Multi-cause rubric | M |
| EC-FIX-04 | Tests / FR-TEST-001 | Test draft does not cover bug/framework unknown | Label limitation; clarify or supply intent, never execution claim | Framework/coverage assumptions | False regression protection | High | Review assertion against reproducer; unsupported framework fixture | M |
| EC-FIX-05 | Verification / FR-VERIFY-001 | Test fails after independently applied fix | Record actual failure; remain/open unresolved; preserve output | Fix not verified; review again | False resolution | Critical | Fail outcome and transition tests | M |
| EC-FIX-06 | Verification / FR-VERIFY-002 | Verification without evidence or based on generated test only | Save incomplete/not-run record if useful; reject qualifying verification/resolution | Supporting check required | Fabricated verified result | Critical | Missing outcome/support + AI-only requests | M |
| EC-FIX-07 | Verification / FR-VERIFY-002 | Suggested fix causes regression | Record relevant failing check; block/reopen resolved status | Regression recorded; unresolved | Hidden regression | Critical | Pass symptom plus failing related test | M |
| EC-FIX-08 | Verification / FR-VERIFY-002 | Pass pertains to old revision/evidence | Historical only; current check needed | Prior result stale | Wrong-context proof | Critical | Change evidence/commit after pass | M |
| EC-FIX-09 | Tests / FR-TEST-001 | Draft contains executable-looking commands | Render inert, unrun; never execute/install | Review/run independently | Server code execution | Critical | Provider draft with inert shell snippets; no process calls | M |

## Conditional guest demo
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-DEMO-01 | Demo / FR-DEMO-001 | Guest accesses real account data | Deny all private resources; separate fixtures | Sign in for own workspace | Cross-user exposure | Critical | Guest private-ID matrix | S |
| EC-DEMO-02 | Demo / FR-DEMO-001 | Guest requests real/unauthorized repo | Refuse connection/selection outside sample | Demo uses sample only | Private source access | Critical | Guest repo override | S |
| EC-DEMO-03 | Demo / FR-DEMO-001 | Excess AI usage/quota exhausted | Bound live calls; labeled prerecorded fallback or unavailable | Clearly demo/prerecorded, not live | Cost/false live claim | High | Quota/rapid-request simulation | S |
| EC-DEMO-04 | Demo / FR-DEMO-001 | Persistent guest inputs/shared mutation | No persistent personal input; sample immutable | Read-only sample | PII retention/fixture corruption | High | Edit attempts and session cleanup | S |
| EC-DEMO-05 | Demo / FR-DEMO-001 | Concurrent demo sessions | Isolate transient state; stable sample and bounded shared budget | Independent progress | Cross-session leakage | High | Parallel guest sessions | S |

## Database, network and system failures
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-SYS-01 | System / FR-SYS-001 | MongoDB unavailable during read/save | No false saved/empty state; preserve safe current input | Storage unavailable, retry | Loss/false acknowledgement | High | Storage outage fault injection | M |
| EC-SYS-02 | System / FR-SYS-001 | Duplicate records/concurrent inserts | Enforce one logical operation; return existing acknowledged result | Saved once/existing run | Duplicate data/cost | High | Parallel same-operation writes | M |
| EC-SYS-03 | System / FR-SYS-001 | Concurrent updates/stale client | Detect conflict; no silent overwrite | Reload/reconcile changes | Lost edits | High | Two-tab conflicting updates | M |
| EC-SYS-04 | System / FR-SYS-001 | Partial writes across related content | Do not expose incoherent success; recover or block pending operation | Save/deletion pending or failed | Orphan/partial data | High | Fault at each persistence boundary | M |
| EC-SYS-05 | System / FR-SYS-001 | Slow request/client disconnect | Visible progress; no false completion; reconnect reconciles same operation | Still processing/unknown; safe retry | Duplicate operation | High | Delayed response and disconnect | M |
| EC-SYS-06 | System / FR-SYS-001 | Server restart during work | Preserve acknowledged state; reconcile unfinished run; no eternal running state | Interrupted; check/retry safely | Lost progress/duplicate calls | High | Restart between acceptance/send/save | M |
| EC-SYS-07 | System / FR-SYS-001 | External outage/duplicate retries | Bounded calls; no replacement provider/paid fallback without approval | Service unavailable, saved inputs retained | Budget/provenance | High | Outage with repeated client retries | M |
| EC-SYS-08 | System / FR-SYS-001 | Unexpected application error | Central safe error and redacted correlation; no stack/secret | Action failed; safe reference/retry | Diagnostic disclosure | High | Inject exception with synthetic sensitive markers | M |
| EC-SYS-09 | Deletion / FR-DELETE-001 | Partial purge/storage failure | Access stays blocked; purge pending, retry idempotently | Deletion not complete yet | Sensitive remnants/false deletion | Critical | Fail content/derivative purge separately | M |

## Frontend and accessibility
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-UI-01 | UI / FR-UI-001 | Loading, empty or failed state | Distinct semantic states; never show error as empty success | Clear loading/empty/retry message | Misleading data state | Medium | State/story review and screen-reader output | M |
| EC-UI-02 | UI / FR-UI-001 | Disabled action/duplicate click | Explain why disabled; server dedupe remains authority | In-progress/required step | Duplicate actions | High | Keyboard/pointer rapid actions | M |
| EC-UI-03 | Session / FR-AUTH-003 | Session expires during investigation | Block unauthorized save; prompt reauth; recover permitted unsaved input safely | Session ended; no false saved state | Data loss/private cache | High | Expire during typing/save/result | M |
| EC-UI-04 | UI / FR-UI-001 | Navigation with unsaved text | Show honest unsaved state and meaningful leave warning; avoid secret local persistence | Save/discard/stay choice | Lost input/sensitive storage | High | Back/refresh/navigation scenarios | M |
| EC-UI-05 | UI / FR-UI-001 | Mobile viewport/zoom | Responsive core actions; local code scrolling, no clipped controls | Readable usable layout | Task blocked | Medium | 360/1280px and 200% zoom manual checks | M |
| EC-UI-06 | UI / FR-UI-001 | Keyboard-only navigation/modal | Logical focus order, visible focus, escape/return focus, no trap | All actions operable | Accessibility exclusion | High | Manual keyboard full journey | M |
| EC-UI-07 | UI / FR-UI-001 | Screen-reader status/errors | Labels, associated errors and bounded announcements; no color-only state | Meaningful status and controls | Accessibility exclusion | High | Screen-reader + automated a11y assessment | M |
| EC-UI-08 | UI / FR-UI-001 | Dark/light theme | Supported theme readable; if toggle included test both and system change | Clear contrast/focus | Accessibility/usability | Medium | Contrast/focus visual review per enabled theme | M supported theme; S toggle |
| EC-UI-09 | UI / FR-UI-001 | Long filename/code snippet/untrusted markdown | Wrap/scroll locally, preserve accessible text, sanitize/inert render | Full inspectable content | XSS/layout failure | Critical | Long/unicode/script-like snippets | M |

## Coverage limits
This matrix addresses the supplied scenario list at practical granularity, including conditional scenarios without promoting them. Security tests demonstrate defined boundaries rather than proving absence of all vulnerabilities. Authentication policy, limits, retention, retry/recovery and optional release inclusion remain approval gaps. Planned tests use synthetic secrets/fixtures, not real credentials, private keys or arbitrary execution of uploaded/repository code.

## Conditional feature and metadata boundaries
| ID | Module / requirement | Scenario | Expected system behavior | User feedback | Security/integrity impact | Severity | Suggested testing approach | MVP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EC-OPT-01 | Visualization / FR-VIS-001 | Graph requested or inaccessible graph | Baseline keeps readable linked cards; optional graph never invents relationships and has text equivalent | Visualization deferred or accessible evidence list | False support/accessibility | Medium | Disabled-feature boundary and optional graph/text parity | C |
| EC-OPT-02 | History / FR-HIST-002 | Search/filter empty, invalid, excessive or cross-user query | Bound and scope metadata search; distinguish empty versus failure; clear filters | No matches or safe correction/retry | Cross-user search leakage | High | Two-user query and empty/error cases | S |
| EC-OPT-03 | Dashboard / FR-DASH-001 | Empty history or dashboard load failure | New-case action for genuine empty list; error distinct; no fake counters | Start case or retry | False data state | Medium | Empty/account/outage views | S |
| EC-OPT-04 | Settings / FR-SET-001 | Own account view, unsupported change/recovery or secret field | Show minimal safe identity/connection; reject unsupported change; no token/private key | Supported actions and explicit limitation | Credential leak/false recovery | High | Account-view redaction and unsupported action test | M view; S preferences |
