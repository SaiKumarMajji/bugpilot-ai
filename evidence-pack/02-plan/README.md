# Stage2 — Plan index and completion summary

BugPilot AI — Don't guess the bug. Prove it.

Planning documentation complete with conditions. This index is the forward navigation/status overlay; earlier task documents retain historical proposal wording. Actual approvals are in the central decision log and PLAN-005 final review. No application features, live integrations, deployment, commit/push or Build task started.

Backend completion, testing/stabilization and API documentation precede frontend features. Current recommendation: READY FOR BUILD-BE-001 foundation only after explicit human authorization; downstream policy/target/service gates remain.

| Prompt | Task artifacts | Status |
| --- | ---: | --- |
| PLAN-001 | 6 | Documentation complete; approvals/proposals governed by latest log |
| PLAN-002 | 7 | Documentation complete; approvals/proposals governed by latest log |
| PLAN-003 | 7 | Documentation complete; approvals/proposals governed by latest log |
| PLAN-004 | 10 | Documentation complete; approvals/proposals governed by latest log |
| PLAN-005 | 11 | Documentation complete; approvals/proposals governed by latest log |

## PLAN-001 — System/backend architecture

- [architecture decisions ](PLAN-001-architecture-decisions.md).
- [backend architecture ](PLAN-001-backend-architecture.md).
- [backend folder structure ](PLAN-001-backend-folder-structure.md).
- [backend implementation sequence ](PLAN-001-backend-implementation-sequence.md).
- [security boundaries ](PLAN-001-security-boundaries.md).
- [system architecture ](PLAN-001-system-architecture.md).

## PLAN-002 — Database design

- [collection schemas ](PLAN-002-collection-schemas.md).
- [data integrity security ](PLAN-002-data-integrity-security.md).
- [database architecture ](PLAN-002-database-architecture.md).
- [database testing strategy ](PLAN-002-database-testing-strategy.md).
- [entity relationships ](PLAN-002-entity-relationships.md).
- [indexing query strategy ](PLAN-002-indexing-query-strategy.md).
- [retention deletion strategy ](PLAN-002-retention-deletion-strategy.md).

## PLAN-003 — REST contracts

- [api contracts ](PLAN-003-api-contracts.md).
- [api design standards ](PLAN-003-api-design-standards.md).
- [api security rate limiting ](PLAN-003-api-security-rate-limiting.md).
- [api testing traceability ](PLAN-003-api-testing-traceability.md).
- [endpoint inventory ](PLAN-003-endpoint-inventory.md).
- [openapi ](PLAN-003-openapi.yaml).
- [validation error strategy ](PLAN-003-validation-error-strategy.md).

## PLAN-004 — Intelligence/GitHub/security

- [ai evaluation testing strategy ](PLAN-004-ai-evaluation-testing-strategy.md).
- [ai provider architecture ](PLAN-004-ai-provider-architecture.md).
- [api analyzer architecture ](PLAN-004-api-analyzer-architecture.md).
- [context retrieval consent ](PLAN-004-context-retrieval-consent.md).
- [findings fixes regression tests ](PLAN-004-findings-fixes-regression-tests.md).
- [github integration architecture ](PLAN-004-github-integration-architecture.md).
- [integration review ](PLAN-004-integration-review.md).
- [investigation engine architecture ](PLAN-004-investigation-engine-architecture.md).
- [prompt templates output schemas ](PLAN-004-prompt-templates-output-schemas.md).
- [security threat model ](PLAN-004-security-threat-model.md).

## PLAN-005 — Frontend and final roadmap

- [backend implementation roadmap ](PLAN-005-backend-implementation-roadmap.md).
- [component state architecture ](PLAN-005-component-state-architecture.md).
- [final planning review ](PLAN-005-final-planning-review.md).
- [final scope matrix ](PLAN-005-final-scope-matrix.md).
- [frontend api security ](PLAN-005-frontend-api-security.md).
- [frontend architecture ](PLAN-005-frontend-architecture.md).
- [frontend implementation roadmap ](PLAN-005-frontend-implementation-roadmap.md).
- [frontend testing strategy ](PLAN-005-frontend-testing-strategy.md).
- [lifecycle timeline ](PLAN-005-lifecycle-timeline.md).
- [routes user workflows ](PLAN-005-routes-user-workflows.md).
- [ui ux design system ](PLAN-005-ui-ux-design-system.md).

## Forward authority and evidence

- [Final approved/conditional/deferred scope and34FR traceability](PLAN-005-final-scope-matrix.md).
- [Final review and blocking decisions/external verification](PLAN-005-final-planning-review.md).
- [Backend tasks and mandatory completion gate](PLAN-005-backend-implementation-roadmap.md).
- [Frontend tasks after backend gate](PLAN-005-frontend-implementation-roadmap.md).
- [Provisional lifecycle/timeline](PLAN-005-lifecycle-timeline.md).
- [Evidence instructions](../README.md), [session log](../session-log.md), [model usage](../model-usage-log.md), [decisions](../decision-log.md).

41task artifacts plus this index. Proposed design is not implemented functionality; all runtime tests/evaluations/gates remain unrun/open until actual evidence. Source/config/env/dependencies/earlier contracts preserved. Stop pending Build approval.
