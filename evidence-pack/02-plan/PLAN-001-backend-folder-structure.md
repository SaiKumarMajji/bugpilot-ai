# PLAN-001 — Proposed backend folder structure

Stage 2 — Plan. **Folder/file plan only: no application folders or source files created/moved/deleted.** Structure supports [backend boundaries](PLAN-001-backend-architecture.md) and ADR-002. Model filenames indicate ownership, not finalized MongoDB schemas.

## Existing inventory and preservation
backend/package.json, package-lock.json, tsconfig.json and .gitignore remain unchanged. Existing src/config, constants, middleware, modules, routes, services, types and utils are empty scaffolds; src/modules contains activity, api-analyzer, auth, bugs, dashboard, demo, evidence, fix-suggestions, github, investigation, root-cause, test-cases and users. src/services contains ai/prompts/providers/schemas, github and storage. Existing tests has fixtures/helpers/integration/unit. backend/scripts is empty. Actual .env and secrets directory exist and were not opened; no private key contents read. No template was found.

Propose the tree below as the target logical structure, built incrementally only when authorized. Empty historical directories can remain harmlessly until a later approved cleanup; do not implement features to fill their names. No separate workspace, dashboard, activity or generic storage service is justified for baseline. Keep existing singular **investigation/** to minimize churn; the business module is referred to as investigations in architecture docs.

## Target structure (proposed)
```text
backend/
  package.json                    # existing; scripts updated only in authorized foundation work
  package-lock.json               # existing; no dependency changes in this task
  tsconfig.json                   # existing strict NodeNext; test typing plan separately approved
  .gitignore                      # existing; reviewed secret policy later
  scripts/                        # existing; no scripts added without concrete need
  src/
    app.ts                        # pure Express application factory, no process side effects
    server.ts                     # config, DB, coordinator, listener and shutdown composition
    config/
      env.ts                      # only environment loader/parser; typed core/capability config
      database.ts                 # bounded MongoDB connect/disconnect and readiness signal
      limits.ts                   # approved typed request/work/retry limits, not hidden defaults
    middleware/
      request-context.ts          # request identity and allowlisted completion logging
      security.ts                 # headers, exact CORS/origin and CSRF guard composition
      rate-limit.ts               # global/auth/account admission helpers
      authenticate.ts             # auth service -> trusted actor
      errors.ts                   # not-found and central error serialization
    routes/
      index.ts                    # compose module routers and minimal health/readiness behavior
    modules/
      users/
        user.model.ts             # own account/credential persistence; no schema specified here
        user.service.ts           # create/credential lookup/safe own profile
        user.validation.ts        # shared identity and profile input rules where needed
        user.controller.ts        # own profile HTTP handling, not generic user CRUD
        user.routes.ts
      auth/
        auth.routes.ts
        auth.controller.ts
        auth.service.ts           # credential issue/renew/revoke use cases; users service only
        auth.validation.ts
        session.model.ts          # own session/rotation persistence concept
        auth.types.ts             # local session/service types; no public secret DTOs
      github/
        github.routes.ts
        github.controller.ts
        github.service.ts         # actor-linked repo access and authorized source use cases
        github.validation.ts
        github-connection.model.ts
        github.types.ts           # safe connection/revision/access result types
      investigation/
        investigation.routes.ts
        investigation.controller.ts
        investigation.service.ts  # owner-scoped draft/history/lifecycle/delete use cases
        investigation.validation.ts
        investigation.types.ts    # internal typed context/result/check contracts
        investigation.model.ts    # case persistence responsibility
        evidence.service.ts       # text evidence/removal/invalidation component, same owner
        evidence.model.ts         # only if separate bounded persistence is justified later
        investigation-run.service.ts # admission/status/cancel, supervised in-process execution
        investigation-run.model.ts   # durable logical operation concept, fields deferred
        findings.validation.ts    # pure shape/reference/provenance/output limits
        verification.service.ts   # actual checks and explicit guarded resolution
        verification.model.ts     # if separate check persistence needed; design later
    integrations/
      github/
        github.client.ts          # trusted API origin, protocol/auth/expiry/read-only requests
        github.types.ts           # provider wire/result types; not app ownership
      ai/
        ai.types.ts               # narrow request/candidate-result/error/usage function seam
        gemini.client.ts          # one configured model, deadlines and normalized provider errors
        investigation-output.validation.ts # provider output syntax/shape; semantics in module
        investigation.prompt.ts   # trusted instructions; evidence remains untrusted data
    utils/
      app-error.ts                # small safe application error representation/mapping metadata
      response.ts                 # safe envelopes/DTO metadata, no domain logic
    types/
      request-context.ts          # server-established actor/request context shared by HTTP layers
  tests/
    unit/                         # pure config/validation/lifecycle/reference checks
    integration/                  # trusted app HTTP, services, database and race tests
    fixtures/                     # inert synthetic text, provider/HTTP responses, no secrets
    helpers/                      # controlled test app/DB lifecycle and test-only fakes
```

Create a file only when it has substantive responsibility; related small rules stay together. Separate evidence/verification models are options to revisit in schema planning, not a mandate for collections or repository wrappers. No controller needs a matching types/schema/base-class hierarchy for symmetry. Model access stays within its module; public services return narrow plain values, not Mongoose documents.

Conditional additions (not baseline creations): modules/api-analyzer/ with a pure comparison service/validation and optional HTTP wrapper only if independently needed; modules/demo/ with immutable fixture reader/routes only if guest scope approved. Binary storage integration is deferred. Dashboard/search remain case query/view capabilities, not a new subsystem. Formal schema engine/graph service not planned for baseline.

## Existing-to-target mapping
| Existing location | Proposed responsibility / later handling |
| --- | --- |
| src/config, middleware, routes, types, utils | Retain useful directory roles; add only meaningful files in later Build |
| src/constants | Existing empty scaffold; consolidate initial limits into config/limits.ts; no forced constants catch-all |
| modules/auth, users, github, investigation | Retain as four baseline module homes |
| modules/evidence, root-cause, fix-suggestions, test-cases | Responsibilities move logically into investigation components; empty scaffold need not be deleted now |
| modules/bugs | Investigation case is core entity; no second bug-ticket model without approved requirement |
| modules/dashboard, activity | Own-history projection only; activity/audit feature not added just because directory exists |
| modules/api-analyzer, demo | Preserve empty scaffolds; populate only after conditional inclusion approval |
| services/ai, services/github | Proposed future consolidation into integrations/ to distinguish network protocol from domain services; no files currently to migrate |
| services/storage | No generic storage abstraction for text-in-MongoDB baseline; revisit only if binary service justified |
| tests existing folders | Retain; test-only app/fake/database helpers have explicit use, not production imports |
| .env / secrets | Preserve unchanged, ignored, not served/copied; templates provisioned only in authorized foundation task |

No dependency or config is removed/demoted. Root ignore/test config/template needs remain work items, not changes made by this folder plan.

## Naming and import conventions
- Kebab-case filenames with meaningful role suffix: investigation-run.service.ts, findings.validation.ts. Singular entity model names; existing singular investigation folder retained.
- Functions/variables camelCase and verb-based use cases (createInvestigation, authorizeRepositoryRead, cancelRun). Boolean names is/has/can where useful. No generic handleEverything service.
- Types/interfaces PascalCase with domain meaning (AuthenticatedActor, InvestigationContext); no mandatory I prefix or abstract base types. Classes only when useful, such as one AppError.
- Zod value schema camelCase with Schema suffix; persistence definitions distinguished as Model/ModelSchema. No final schema fields here.
- Constants UPPER_SNAKE_CASE for shared fixed values, typed immutable config objects for policies. Avoid new env vars for every constant.
- NodeNext relative imports follow the selected compiler/runtime convention (normally output .js specifiers); frontend @ alias is not assumed to work in backend. Verify in foundation before committing a convention/tool change.
- Unit/integration tests use *.test.ts aligned to module/use case, for example unit/investigation/findings-validation.test.ts and integration/auth/refresh-session.test.ts. These are proposed paths only, no tests created or run.
- No cross-module model imports, feature imports from config/utils/types, production imports from tests or broad barrel re-exports creating hidden cycles.

## Open choices
ADR approval, test runner wiring/test TS scope, token-at-rest provisioning, final persistence shape/indexes and numerical limits remain unresolved. This tree is concrete for review without finalizing schemas, individual REST contracts or creating source artifacts.
