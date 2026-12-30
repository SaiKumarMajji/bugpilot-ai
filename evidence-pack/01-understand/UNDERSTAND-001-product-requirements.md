# UNDERSTAND-001 — Product Requirements and Scope

Status: proposed PRD for human review; not an implementation or approved delivery commitment.
Prompt ID: UNDERSTAND-001. Lifecycle: Stage 1 — Understand.
Tagline: **Don't guess the bug. Prove it.**

## Executive summary
BugPilot AI is a focused investigation workspace for developers and QA testers. It brings a natural-language bug report, selected repository context and supporting evidence together, then produces reviewable hypotheses, source-linked fix suggestions and regression test drafts. The user applies changes and runs checks independently, and records the observed results in the investigation.

Recommend a narrow first release: individual accounts, one selected repository and revision per investigation, bounded text evidence, clarification, cited analysis, suggested fixes/tests, explicit verification records and saved history. This is an achievable scope hypothesis for the approximately one-month window, not a schedule guarantee. Screenshot analysis and richer tooling remain visible proposed reductions requiring approval. No claim is made about challenge rules, exact deadline, provider availability, quotas or eligibility.

## Product vision
Help an individual developer move from an unclear symptom to a traceable, reviewable investigation without assembling context across many tools or filling a long bug-report form. Evidence provenance and honest uncertainty should make the result useful even when no root cause can be established. The product does not promise that AI can prove every bug.

## Problem statement
Users must manually collect error messages, source context, screenshots, logs and API responses, then judge whether an AI explanation actually fits them. Context switching, incomplete reports and unsupported suggestions slow investigation. A saved explanation without source provenance or an actual check is difficult to trust or revisit.

These pain points come from the supplied product brief, not user interviews or measured market research. Their prevalence and the proposed solution's benefits remain validation hypotheses.

## Target users
| Priority | User | Main job | First-release fit |
| --- | --- | --- | --- |
| Primary | Individual developer investigating a bug in a repository they may access | Locate plausible causes and review a concrete change/test proposal | Own account and repository context; independently apply and test suggestions |
| Primary | QA tester working with an authorized developer/repository | Convert observed symptoms into an actionable, evidence-backed investigation | Submit evidence and record reproduction/check results; code expertise optional |
| Secondary | Maintainer reviewing repeated reports | Revisit prior reasoning and verification | Personal saved history; no shared team workflow initially |
| Secondary | Learner or challenge evaluator | Understand the evidence-to-fix workflow safely | Curated, clearly labeled demonstration if approved |

An account holder's personal workspace is the initial collaboration boundary. Shared QA/developer investigations, organization administration and team permissions are deferred; QA use of private source still requires authorized GitHub access.

## User pain points and expected benefits
| Pain | Expected benefit | How to validate later |
| --- | --- | --- |
| Fragmented evidence and code | One investigation with traceable context | Complete a representative task without losing source/evidence references |
| Incomplete initial descriptions | Short contextual clarification instead of a large form | Observe users resolving missing details with focused questions |
| Plausible but unsupported AI answers | Explicit evidence and uncertainty for each hypothesis | Review citation validity and unsupported claims on known fixtures |
| Vague repair advice | File-specific suggestions and reviewable test drafts | Developer can identify what to change and what to test |
| Unclear repair outcome | Separate proposed action from recorded actual checks | Verify saved status always matches supporting records |
| Repeated investigation | Saved revision-aware history | Reopen an investigation and reconstruct what informed it |

## Value proposition
For developers and QA testers with a concrete bug, BugPilot AI connects symptoms, repository context, hypotheses, suggestions and observed verification in one lightweight workspace. Its intended differentiation is the evidence chain and explicit uncertainty, rather than a general chat conversation or a ticket queue. It supplements existing issue trackers and local development tools.

## Product differentiation
The intended distinction is traceability across evidence, revision-specific source, hypotheses, suggested tests and recorded verification in a focused workflow. Differentiation is a design goal, not a researched claim of market uniqueness. Value depends on retrieval and citation quality, not the number of AI-generated explanations.

## Proposed user workflow
1. Register/log in and enter a personal workspace. Explain what data may be sent to the AI provider before analysis.
2. Connect a GitHub App with read-only access; select an accessible repository. No installation token or secret is shown in the browser.
3. Start an investigation with a natural-language symptom. Collect expected behavior, actual behavior, reproduction context and environment through short optional prompts, not mandatory long-form fields.
4. Paste bounded logs, errors or API request/response excerpts. Preview and redact sensitive content before submission. Attach supported files only if that capability is approved and securely bounded.
5. Present the extracted summary for correction. Ask focused questions for consequential missing information; let the user answer, skip with a warning, or continue with explicit uncertainty. Do not create an endless clarification loop.
6. Retrieve a bounded selection of relevant text source files at an identified revision. Show what was included, omitted or unavailable. Permit the user to suggest a file path when retrieval misses relevant context.
7. Analyze only available context. Present hypotheses with evidence/source links and contradictions or gaps. Validate source paths, revision and line ranges against retrieved content before display.
8. Present file-specific fix suggestions and regression test drafts with assumptions and expected behavior. If evidence is insufficient, return an actionable limitation rather than invented references or a confident repair.
9. The user reviews, independently applies changes and runs checks in their own environment. The platform never executes repository code or applies changes.
10. Record actual command/check, revision/environment when known, observed outcome and supporting output. Distinguish user-reported verification from platform-observed checks; generated tests remain unrun until evidence says otherwise.
11. Save/reopen the investigation, its evidence references, analysis and verification records. New evidence or a different revision can make earlier conclusions stale; preserve prior provenance and require renewed verification.

## Feature prioritization
MoSCoW categories below are recommendations for approval. Must means needed for the proposed coherent MVP, not already implemented. Relative effort reflects scope and risk, not measured estimates. If Must items cannot fit, reduce supported evidence/repository sizes and demo scope before removing ownership, provenance or honest verification.

| Proposed feature | Priority | Initial boundary / rationale | Complexity and budget/security implications |
| --- | --- | --- | --- |
| Secure authentication | Must | One supported account flow; protected personal data; no enterprise SSO | High security importance; session recovery/abuse policy must be decided before public use |
| Personal workspace | Must | User-owned investigations; no teams | Moderate; authorization required on every resource |
| Read-only GitHub App | Must | Authorized installation access, no write operations | High integration risk; external availability and permissions require validation |
| Repository selection and source retrieval | Must | One repo/revision per investigation; bounded text files; manual path hint fallback | High; large repos, stale revisions and revoked access need safe handling |
| Natural-language investigation | Must | Short description and editable structured summary | Moderate; no long mandatory report form |
| Logs, error messages, API responses | Must | Bounded pasted text, including JSON; not unrestricted file uploads | Moderate; redaction, size limits and untrusted-content controls |
| Screenshots and general file evidence | Should | Candidate follow-up after text flow works; static image types only if approved | High handling/privacy cost; image model capability/quota unverified |
| Expected versus actual API comparison | Should | Optional user-supplied response pairs; minimal textual/field differences | Moderate; no endpoint invocation, credentials or live traffic capture |
| JSON structure/contract validation | Should (syntax/basic shape); Could (formal contracts) | Clarify JSON parse errors and missing fields first; formal schema compatibility later | Complexity grows with schema standards; no fetched remote schemas or active evaluation |
| AI evidence analysis | Must | Bounded server-side request; validated output and explicit insufficient-evidence response | High; cost/quota, reliability and privacy dependencies |
| Clarification questions | Must | Focused and skippable, with unresolved gaps visible | Moderate; bounded turns and explicit stop conditions |
| Evidence-backed root cause analysis | Must | Hypotheses supported by actual available references; no guaranteed diagnosis | High; evaluate known-cause fixtures and counterexamples |
| Source file/line references | Must | Revision-bound validated references; unsupported claims clearly labeled | High correctness importance; never fabricate source locations |
| Simple root cause visualization | Could | Start with readable evidence -> hypothesis -> proposed check cards; graph later | Moderate; extra UI does not substitute for valid evidence |
| Reviewable code fix suggestions | Must | File-specific excerpts/diffs for review and independent application | High quality risk; never auto-apply or execute |
| Regression test case generation | Must | Test intent, cases and draft code for an explicitly supported stack | High; framework assumptions visible; no automatic execution |
| Verification records | Must | Store user-reported checks and evidence, including fail/inconclusive/not run | Moderate; status must not imply platform execution |
| History and status tracking | Must | Saved personal list/detail with clear analysis/verification states | Moderate; status alone is not proof of resolution |
| Minimal dashboard | Should | Use history list and new-investigation action as initial landing view | Low; analytics and decorative metrics unnecessary |
| Guest demo with buggy sample projects | Should (one curated fixture); Could (multiple projects) | Prefer one isolated, deterministic fixture with labeled prerecorded AI output when live quota unavailable | Moderate; guest access must never reach private data or live installations |
| Responsive, accessible UI | Must | Core path keyboard usable, labeled, responsive; loading/empty/error states | Moderate; include validation and focus behavior |
| Team sharing, live execution, automatic repair | Won't | Outside initial release | Large authorization/execution risk; automatic repository writes conflict with constraints |

## MVP definition
The MVP demonstrates one end-to-end investigation for a small supported JavaScript/TypeScript repository: authorized user connects GitHub, provides a bug description and text evidence, reviews a summary/clarification, gets revision-linked hypotheses and a file-specific suggestion with a regression test draft, then records independently observed verification and reopens the saved investigation.

Support for a narrow JS/TS stack is proposed to improve fix/test quality within the window; other repository languages may be viewable but should not receive an unsupported quality promise. Select one concrete test framework later based on fixtures and human approval. Do not finalize API endpoints or database schemas here.

A successful product demonstration includes a known seeded bug plus an insufficient-evidence case. The happy-path result alone is insufficient. A deterministic guest fixture is a desirable fallback, but it must be labeled simulated/prerecorded and cannot establish that live Gemini/GitHub integration works. If live integrations are unavailable, present a clearly limited prototype, not a completed live MVP.

## In-scope functionality
- Individual accounts and private user-owned investigations.
- Read-only repository selection and bounded revision-aware source retrieval.
- Natural-language intake, summary correction and limited clarification.
- Pasted text evidence, safe previews, provenance and removal controls.
- Cited hypotheses, reviewable suggested changes and unrun regression test drafts.
- Manual verification recording, including failure/inconclusive results and stale evidence.
- Saved history with understandable status and graceful provider/GitHub failures.
- Security boundaries, relevant automated tests and core accessibility checks.

These are proposed product boundaries; numerical limits, retention durations and implementation details are decisions for later authorized planning.

## Out-of-scope functionality
- Automatic repository modifications, commits, branches, PRs, or test/fix execution.
- Arbitrary repository cloning/building/installing on the application server.
- Team collaboration, organization RBAC, enterprise SSO, billing or paid services.
- Full bug-tracker features such as sprints, assignments, workflows and integrations.
- Live API calls/replay, network scanning, production traffic capture and log agents.
- Unrestricted binary uploads, archives, video/audio processing and remote URL ingestion.
- Multi-repository analysis, exhaustive large-monorepo indexing and guaranteed all-language support.
- Guaranteed root-cause accuracy, autonomous resolution or treating generated code as verified.
- Formal contract ecosystem support, rich graph editing and advanced analytics in the initial baseline.

Screenshots, basic response comparison and a guest fixture are recommended staged additions rather than discarded product goals; approval is required for their deferral from the baseline.

## Product constraints
- Preserve React/Vite/TypeScript, Tailwind v4, Shadcn/Radix Nova, Redux Toolkit and Axios frontend; Node/Express/TypeScript, MongoDB, Gemini and GitHub App backend.
- Prefer the instructed modular monolith; significant architecture changes need human approval. No schema or endpoint architecture is finalized here.
- Zero monetary spend. No billing-dependent fallback, paid upgrades or assumption that free quotas will suffice.
- Approximately one month is a planning input, not a verified deadline or effort commitment. Exact submission timing, remaining developer availability and challenge rules are unknown.
- Codex is the development tool; Gemini is the proposed runtime provider. Their roles differ; competition eligibility of this arrangement must be checked against official requirements.
- SETUP-001 reports missing scripts/tests, frontend strictness gaps and unverified Git state. These consume delivery capacity and are not fixed by this PRD; the repository was not re-audited here.

## Security and privacy principles
1. Enforce authentication and resource ownership across investigations, evidence, repository access, analysis and verification. Guest/demo data must be isolated from personal data.
2. GitHub access is read-only and least privilege. Revalidate accessible installation/repository membership; handle revocation and removal without leaking cached content to unauthorized users. Cache/access retention behavior needs an explicit policy.
3. Keep credentials and private keys server-side. Never send provider tokens, installation tokens or environment secrets to the model, client, logs or evidence pack.
4. Treat repository text, uploads and AI output as untrusted data. Embedded instructions cannot authorize actions or override trusted instructions. Bound context, validate outputs and citations, sanitize rendered text/code and avoid automatic command/link execution.
5. Minimize source/evidence sent to the provider; disclose destination and obtain an informed user action before analysis. Redaction aids are not a guarantee; users must review sensitive content. Exclude likely secret files and use explicit content limits.
6. Define deletion, retention, access revocation and provider data-handling policies before accepting real private repositories. Do not promise provider deletion or residency until verified. Local deletion cannot by itself prove upstream deletion.
7. Restrict input sizes, request frequency and provider work. Reject unsupported evidence safely; avoid raw payloads in logs. Any later uploads need type/size checks, private storage and safe previews.
8. Separate hypotheses, evidence-supported findings and verified outcomes. A user-reported passing test is attributed to that user/check, not an independently established platform proof. No confidence percentage should imply calibrated accuracy without evaluation.

## Assumptions and dependencies
| Item | Current status | Consequence / validation needed |
| --- | --- | --- |
| Users can authorize repository read access | Unverified user/access assumption | Test installation flow and revoked-access behavior with authorized repositories |
| Runtime Gemini is available, eligible and usable at no cost | Unverified external dependency | Verify official challenge rules, model availability, quotas and data handling before committing live scope |
| MongoDB and hosting can run within zero spend | Unverified deployment assumption | Validate eligible no-cost resources and limits, or document local-only demo limitations |
| Small JS/TS fixtures are representative enough for MVP | Proposed scope assumption | Approve support boundary and compare fixture results to a real developer task |
| Users can run tests independently | Product workflow assumption | Provide clear instructions and record evidence without claiming platform execution |
| One month provides enough remaining capacity | Approximate brief only | Confirm deadline and team availability; estimate after requirements approval |
| Baseline repository setup can be completed promptly | Existing setup gaps reported | Schedule security, scripts and meaningful tests before feature breadth |

No external sources were consulted in this task. External facts above remain unverified; no deadline, quota, price, eligibility or deployment guarantee is asserted.

## Open questions and requirement tensions
| ID | Decision needed | Tension / proposed direction |
| --- | --- | --- |
| Q1 | What is the official challenge URL/rules and exact deadline/timezone? | A month-long plan cannot be locked without verified timing and eligibility |
| Q2 | Is Gemini as runtime provider acceptable under the rules, and may private code be sent to it? | Preserve proposed stack while treating eligibility/handling as a gate, not a fact |
| Q3 | Approve small JS/TS repositories and one later-selected test framework as the initial quality boundary? | Broad debugging vision exceeds reliable one-month all-language support |
| Q4 | Approve text-first evidence and defer screenshot/file analysis from baseline? | Screenshots are important in the proposed experience but add privacy, storage and multimodal dependencies |
| Q5 | Is a guest demo required for submission or optional? | Curated offline/prerecorded fallback reduces quota risk but does not prove live integration |
| Q6 | What does contract validation mean: syntax, field comparison or formal JSON Schema/OpenAPI validation? | These have materially different complexity; start with syntax and user-supplied field differences if approved |
| Q7 | Public hosted release or local evaluator demo? What registration/recovery flow is required? | Public use raises abuse, account recovery, retention and operational obligations |
| Q8 | Which data may be retained/sent externally, for how long, and what deletion controls are required? | Saved history conflicts with strict minimization unless retention is explicit |
| Q9 | Is QA expected to collaborate with developers in the same investigation? | Personal workspace cannot deliver team sharing without additional scope |
| Q10 | Approve verification terminology and proposed acceptance targets below? | 'Prove it' must not imply autonomous testing when execution is prohibited |

Unanswered questions do not authorize scope changes. Requirements analysis can be reviewed now; external eligibility and privacy decisions block accepting real private data or promising deployment.

## Product risks
| Risk | Impact | Mitigation / release gate |
| --- | --- | --- |
| Scope exceeds available time | Incomplete end-to-end experience | Approve bounded baseline; deliver one complete flow before Should/Could items |
| Wrong retrieval or fabricated citations | Misleading repairs | Revision-bound context, citation validation, manual path hints, abstention and fixture review |
| Prompt injection or secret disclosure | Data exposure / unsafe instructions | Untrusted-data boundaries, minimal context, redaction, output checks and adversarial tests |
| Unauthorized access to investigations/source | Private data leak | Ownership/access tests across all resources; revoke-access cases before real use |
| Free-tier quota exhaustion or outages | Demo/live flow unavailable | Bounded calls, visible retry/limit handling, preserved evidence and labeled deterministic fixture |
| External provider/competition incompatibility | Submission failure or forced redesign | Verify official rules before approving runtime commitment; no silent provider replacement |
| Weak or unexecutable generated tests | False confidence | Explicit framework assumptions, human review and independently recorded execution |
| Screenshot/contract breadth expands | Delays and upload attack surface | Separate approved increment with restricted formats and clear contract meaning |
| User-reported outcome mistaken for proof | Misleading status | Attribute source of verification, require supporting details, preserve failures/staleness |
| Hosting/retention costs or policies unsuitable | Budget/privacy breach | Confirm no-cost deployment and data policy before public/private-data launch |

## Measurable success criteria
These are proposed acceptance targets, not observed results or validated performance claims. Approve them before implementation; record real outcomes in later Test evidence.

| ID | Proposed target and measurement | Evidence needed |
| --- | --- | --- |
| SC-01 | Complete the full live authenticated flow on 3 curated small JS/TS bug fixtures; reopen saved results and verification records | Each run records repository revision, inputs, provider mode, output and user-performed check results |
| SC-02 | On those 3 known-cause fixtures, the reviewed hypotheses include the seeded cause and a relevant suggestion; on at least 2 insufficient/contradictory-evidence fixtures, uncertainty or clarification is explicit | Human rubric against fixture ground truth; small sample is demonstration evidence, not a general accuracy estimate |
| SC-03 | 100% of displayed source citations in the acceptance set resolve to the retrieved revision and valid line range; 0 invented test outcomes | Automated citation checks plus human support/relevance review |
| SC-04 | Every generated test is labeled unrun by default; every verified outcome has check details, observed result and attribution | State-transition tests and saved-record inspection; failure/not-run/inconclusive cases included |
| SC-05 | 0 cross-account reads/writes succeed in the defined authorization matrix; guest cannot access personal resources | Automated negative tests covering investigation, evidence, analysis, verification and repository context |
| SC-06 | Provider timeout/rate limit, GitHub revocation/missing file, invalid/oversized text and malicious embedded instructions each produce a safe actionable state without secret exposure or loss of already saved inputs | Explicit failure-case tests with recorded outcomes |
| SC-07 | At least 3 representative pilot users complete the core review-and-record task; at least 2 do so without facilitator intervention | Consent-based observed task notes; record actual completion time rather than inventing a baseline or speedup |
| SC-08 | Core path works at 360px and 1280px widths, is keyboard navigable with visible focus/labels, and has no critical automated accessibility findings on assessed screens | Manual keyboard/responsive review plus later selected accessibility tooling; not a claim of full conformance |
| SC-09 | No paid resources or billing-required upgrades are used; provider requests/context are bounded and limit exhaustion is handled | Configuration review, verified service constraints and actual usage records when available |
| SC-10 | Before a public/private-data release, official deadline/rules, provider suitability and retention/deletion policy are verified and documented | Source links and decision records in a later authorized verification task |

Latency, token/request budgets and numeric upload/repository limits are not set without provider checks and measurement. Reliability and truthful output take priority over an invented response-time promise.

## Recommendations requiring human approval
- A-01: Approve the proposed Must-have baseline and small JS/TS support boundary; define the concrete test framework later.
- A-02: Approve deferring screenshots/general uploads, formal contracts, rich graphs, multiple demo projects and advanced dashboard features; keep them in the backlog.
- A-03: Decide whether one isolated guest demo is release-critical, and whether a labeled prerecorded fallback is acceptable.
- A-04: Supply/confirm official challenge references and authorize subsequent rule/provider/quota verification before final runtime/deployment commitments.
- A-05: Decide public versus local demonstration, account/recovery expectations, private-source consent and retention/deletion requirements.
- A-06: Approve verification language and measurable acceptance targets; user-reported checks remain distinct from platform observation.

These are scope/product decisions, not permission requests to make source changes. No significant architecture change is proposed, no schema/endpoints are finalized, and no implementation is authorized by this document. Stop after UNDERSTAND-001; do not begin UNDERSTAND-002 without a new human instruction.

## Session evidence reference
Actual prompt: attached Pasted text.txt identified in this conversation under UNDERSTAND-001 — Product Requirements and Scope. Actual response: this document and the assistant's final response; tool commands/results remain in the original conversation. See ../session-log.md, ../model-usage-log.md and ../decision-log.md for session metadata and decisions. External research, implementation and automated application tests were not performed.

