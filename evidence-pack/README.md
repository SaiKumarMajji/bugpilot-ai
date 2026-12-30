# BugPilot AI evidence pack

Tagline: Don't guess the bug. Prove it.

Existing scaffolding, configurations and installed dependencies predate SETUP-001. They are existing manual setup, not Codex-generated work. SETUP-001 is pre-lifecycle setup, recorded in [setup-001.md](setup-001.md). Stage 1 began with UNDERSTAND-001. The UNDERSTAND-002 request confirms approval of SETUP-001 and UNDERSTAND-001 and authorizes requirements elaboration. The six UNDERSTAND-002 documents are recorded in 01-understand/; their new detailed recommendations await review. UNDERSTAND-003 is now documented in five Stage 1 deliverables; its exit recommendation is READY FOR PLAN WITH CONDITIONS. Open implementation/release conditions remain unresolved. The subsequent user request authorized PLAN-001 and begins Stage 2; six proposed architecture documents are now recorded in 02-plan/. PLAN-002 was subsequently authorized and seven proposed database documents are now recorded in 02-plan/. PLAN-003 was subsequently authorized and seven REST contract documents are recorded below. PLAN-004 was subsequently authorized and its ten integration/AI design documents are recorded below. PLAN-005 was subsequently authorized and its eleven final frontend/roadmap documents plus Plan index are recorded below. No application implementation or Build task has started.

BUILD-BE-001 subsequently authorized Stage 3. Backend foundation implementation is complete for its roadmap scope; typecheck/build and 23 automated tests passed. See [implementation](03-build/BUILD-BE-001.md), [actual verification](04-test/BUILD-BE-001-verification.md), and [backend instructions](../backend/README.md). The preceding planning-only status is historical. No BUILD-BE-002, frontend implementation, live service connection, commit or push has started.

## Stages
BUILD-BE-002 is authorized and implementation/unit tests are recorded in [BE002](03-build/BUILD-BE-002.md), [traceability](03-build/BUILD-BE-002-traceability.md) and [verification](04-test/BUILD-BE-002-verification.md). The user approved the concrete isolated test dependency/binary setup. Real integration status is tracked separately from mocks; no actual application database or provider access, BE003, commit or push authorized.

BE002 final outcome: implementation complete pending review; typecheck/build,44unit/regression tests and1real isolated commit/rollback/standalone/readiness integration test passed. Actual application database/deployment remains unverified. Temporary fixtures stopped and owned data removed. Await BE003 approval.

- 01-understand: requirements, behavior, evidence and uncertainties.
- 02-plan: design, acceptance criteria and approved decisions.
- 03-build: implementation records and diffs.
- 04-test: actual checks, environments and results.
- 05-review: findings and resolutions.
- 06-document: usage and maintenance documentation.
- 07-ship: authorized release checks and references.
- 08-automate: authorized automation and operational checks.

Each stage has a .gitkeep so its otherwise empty directory can be tracked by Git.

## Record template
Use one record per prompt/work unit. Link session, model and decision logs as needed.

```text
Record ID / Prompt ID:
Lifecycle stage: pre-lifecycle setup | numbered stage
Objective and scope:
Actual prompt and response: sanitized text OR original transcript reference
Date/time and timezone: observed value OR not recorded
Actual model: observed value OR not recorded
Reasoning effort: observed value OR not recorded
Token usage: observed value OR not recorded
Duration: observed value OR not recorded (define measurement boundaries)
Codex capabilities used:
Files created or modified:
Commands executed: exact invocation, working directory, observed outcome/output reference
Tests/checks: command, environment, observed result; distinguish not run
Errors and corrections:
Human decisions and approvals:
Git commit reference: actual reference OR not recorded
Open questions and next action:
```

Never fabricate metadata or results. Identify transcript references by session and prompt title; include an export path or durable link only when available. Tool wall times are not total session duration. Exclude secrets and sensitive information; redact before recording. Never export environment files or private keys. Reference approved access-controlled storage for sensitive evidence rather than committing it. Screenshots are optional and must be redacted.





## Stage 2 architecture records
PLAN-001 is proposed for human review, not an approved implementation:
- [System architecture](02-plan/PLAN-001-system-architecture.md).
- [Backend architecture](02-plan/PLAN-001-backend-architecture.md).
- [Proposed backend folder structure](02-plan/PLAN-001-backend-folder-structure.md).
- [Security boundaries](02-plan/PLAN-001-security-boundaries.md).
- [Architecture decision records](02-plan/PLAN-001-architecture-decisions.md).
- [Backend implementation sequence](02-plan/PLAN-001-backend-implementation-sequence.md).

Stage 1 documents retain their historical status text. The PLAN-001 authorization was task-specific; PLAN-002 was subsequently authorized separately. Critical implementation/private-data/live-release gates remain open. No source artifacts were created by the folder plan.


## Stage 2 database records
PLAN-002 proposes nine collections with bounded embedded run outputs, referenced lifecycle records, explicit indexes/ownership and deletion rules. The user approved transaction-capable MongoDB with no silent standalone fallback; deployment capability is NOT VERIFIED. Other limits/session/credential/retention choices remain proposed.

- [Database architecture](02-plan/PLAN-002-database-architecture.md).
- [Collection schemas and fictional examples](02-plan/PLAN-002-collection-schemas.md).
- [Entity relationships](02-plan/PLAN-002-entity-relationships.md).
- [Indexing/query strategy](02-plan/PLAN-002-indexing-query-strategy.md).
- [Data integrity/security](02-plan/PLAN-002-data-integrity-security.md).
- [Retention/deletion strategy](02-plan/PLAN-002-retention-deletion-strategy.md).
- [Planned database testing](02-plan/PLAN-002-database-testing-strategy.md).

No models, live collections/indexes or application source created. The later PLAN-003 request authorized REST API design; historical database proposals remain unchanged.

## Stage 2 REST API records

PLAN-003 proposes42 operations across33 paths. Human approved memory bearer/protected refresh-cookie auth with session revocation and Origin/CSRF, deterministic API comparison, static guest demo, and exact context preview plus explicit consent. Prior transaction-capable MongoDB/no fallback decision preserved. Scope/settings/schema gates remain; no earlier requirements/database documents changed.

- [Design standards](02-plan/PLAN-003-api-design-standards.md).
- [Complete endpoint inventory](02-plan/PLAN-003-endpoint-inventory.md).
- [DTO/workflow/frontend contracts and proposed schema amendment](02-plan/PLAN-003-api-contracts.md).
- [Validation and error catalog](02-plan/PLAN-003-validation-error-strategy.md).
- [Security and proposed rate limits](02-plan/PLAN-003-api-security-rate-limiting.md).
- [Planned tests and34-FR traceability](02-plan/PLAN-003-api-testing-traceability.md).
- [OpenAPI3.0.3 specification](02-plan/PLAN-003-openapi.yaml).

Actual document checks:42 operations/33paths/117schemas/766resolved references,117 schemas compiled and430 operation/error examples validated with existing Ajv. Limited structural/schema checks, not full OpenAPI certification or API runtime tests. All endpoint/DB/provider/security/performance tests remain planned/not run. P3-SC01 consent receipt fields proposed for human review, no new collection/model. Historical recommendation was READY FOR PLAN-004 WITH CONDITIONS; the later user request authorized that planning task. Implementation conditions remain open.


## Stage 2 investigation/integration records

PLAN-004 documents a deterministic preparation/validation pipeline around one structured model call per run. Human reaffirmed formal JSON schema validation deferral, approved five-minute previews, restricted initial live AI to authorized public nonconfidential/synthetic sanitized nonpersonal data, and approved memory-only expiring GitHub user tokens with reconnect after expiry/restart/logout. Earlier transactions/auth/consent/read-only/no-execution decisions remain.

- [Investigation engine and diagrams](02-plan/PLAN-004-investigation-engine-architecture.md).
- [GitHub authentication and authorization](02-plan/PLAN-004-github-integration-architecture.md).
- [Retrieval, redaction and exact consent](02-plan/PLAN-004-context-retrieval-consent.md).
- [Provider architecture and official-source verification](02-plan/PLAN-004-ai-provider-architecture.md).
- [Versioned prompt and candidate schema/examples](02-plan/PLAN-004-prompt-templates-output-schemas.md).
- [Findings, fixes, regression tests and verification](02-plan/PLAN-004-findings-fixes-regression-tests.md).
- [Deterministic analyzer and deferred formal validation](02-plan/PLAN-004-api-analyzer-architecture.md).
- [20 threat scenarios](02-plan/PLAN-004-security-threat-model.md).
- [24 planned suites and8 fictional evaluation cases](02-plan/PLAN-004-ai-evaluation-testing-strategy.md).
- [Integration review, proposed amendments and blockers](02-plan/PLAN-004-integration-review.md).

P4-API01/P4-DB01/P3-SC01/P4-CFG01 and remaining numerical/verification policies require review before affected Build. No prior API/OpenAPI/schema/source/config/env/dependency changed. Static sample is a fictional design, not a created/executed repository. Documentation schema/example/arithmetic/reference checks recorded separately from all NOT RUN runtime/evaluation tests. Historical recommendation was READY FOR PLAN-005 WITH CONDITIONS; the subsequent request authorized that planning task. Build/release gates remain open.


## Stage2 final frontend/roadmap records

PLAN-005 completes planning documentation with conditions; no Build started. Human approved the P4 preview/snapshot/consent/fencing/callback design amendments, P3-VC01 verification interpretation, P5 frontend testing direction and initial P4 finite application/precision policies. These are prospective design approvals; prior schemas/OpenAPI/config/env files unchanged, synchronization belongs to authorized backend work.

- [Plan stage index and completion summary](02-plan/README.md) —41task artifacts across PLAN001..005.
- [Final scope and34FR traceability](02-plan/PLAN-005-final-scope-matrix.md).
- [Frontend architecture and dependency assessment](02-plan/PLAN-005-frontend-architecture.md).
- [UI/UX and design system](02-plan/PLAN-005-ui-ux-design-system.md).
- [12routes and user workflows](02-plan/PLAN-005-routes-user-workflows.md).
- [Components/state](02-plan/PLAN-005-component-state-architecture.md).
- [API/security](02-plan/PLAN-005-frontend-api-security.md).
- [24planned frontend suites](02-plan/PLAN-005-frontend-testing-strategy.md).
- [18backend tasks and mandatory backend completion gate](02-plan/PLAN-005-backend-implementation-roadmap.md).
- [16frontend tasks after backend gate](02-plan/PLAN-005-frontend-implementation-roadmap.md).
- [Lifecycle/provisional timeline/evidence workflow](02-plan/PLAN-005-lifecycle-timeline.md).
- [Final review, approvals and open gates](02-plan/PLAN-005-final-planning-review.md).

Actual local checks:11deliverables+stageindex,34FRs mapped,42unique backend endpoint assignments/no missing known operations,12pages,18BE/16FE tasks,24plannedFET suites,5Mermaid blocks;16specified color pairs meet their numerical thresholds (not UI accessibility certification). Installed TS6effective noImplicitAny/strictNullChecks=true, no config rewrite needed. All runtime/UI/backend/DB/provider/security/a11y tests remain NOT RUN.88protected files unchanged at scope check. No dependency install or feature code change.

Recommendation: Stage2 planning documentation COMPLETE WITH CONDITIONS; ready for narrowly authorized BUILD-BE-001 foundation only after explicit human approval. Auth/retention/actualtarget/service/eligibility/deployment gates remain; entire tested/stabilized/documented backend precedes frontend features.

