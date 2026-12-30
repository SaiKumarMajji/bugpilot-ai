# PLAN-005 — Frontend architecture

Stage2 — Plan; no source/config/dependency edits. Product scope in [matrix](PLAN-005-final-scope-matrix.md), backend gate in [BE roadmap](PLAN-005-backend-implementation-roadmap.md), detailed state/transport in sibling documents. Frontend implementation starts only after complete backend, stabilization/testing and API documentation gate; present frontend is Vite starter plus20 UI primitives, not product features.

## Verified existing setup

React19.3.1/ReactDOM19.3.1, Vite8.4.6 installed (manifest ^8.4.5), TypeScript6.0.3, Tailwind4.3.5, Redux Toolkit2.17.0/react-redux9.3.3, Axios1.23.0. components.json style **radix-nova**, neutral CSS variables, Lucide, TSX/non-RSC; preserve this configuration, not latest website preset. Existing @ alias points src in Vite/TS; src/index.css already imports Tailwind/shadcn/Geist and has light/.dark tokens. src/main.tsx StrictMode and App starter preserved now; src/lib/utils.ts reexports existing cn, avoid second class-merger library.

Scripts present: dev, build (tsc -b && vite build), lint, preview. No frontend test script or checked UI-test packages. Backend only placeholder test script; no backend feature source. Existing frontend TS configs omit explicit strict, but installed compiler API reports effective noImplicitAny/strictNullChecks true with0parse errors. Backend strict=true. --showConfig inspection is not compilation/typecheck/build success; preserve configs unless a later authorized measured need.

## Dependency choices

Installed versions checked at local package metadata,2026-12-29; not vulnerability/peer/bundle audit. “Use” is recommended design within existing stack, not a package install/removal. Prioritize P0 foundation/P1 core/P2 secondary; actual bytes not measured.

| Library | Installed | Purpose / necessity / simpler alternative | Bundle/security / decision |
| --- | --- | --- | --- |
| React Router DOM7.18.8 | Yes | SPA route matching/layout/guard, avoids handwritten history | Use P0 existing7 API; route-lazy pages, fixed internal returnTo; no framework/SSR migration |
| RTK2.17.0/react-redux9.3.3 | Yes | One store + RTK Query server cache, typed hooks | Use P0, no TanStack Query/Zustand/parallel thunk server stores |
| Axios1.23.0 | Yes | One typed transport/custom RTK Query baseQuery | Use P0; sanitized errors/no default credential forwarding; no fetchBaseQuery parallel stack |
| RHF7.94.0/resolvers7.0.29/Zod4.6.7 | Yes | Forms/boundary guidance; avoids ad hoc error state | Use P1 for form values/validation; version compatibility tests, backend authority unchanged |
| Radix UI1.10.0 + local shadcn | Yes | Accessible primitives, no second UI kit | Use existing wrappers P0; still test focus/labels/responsive behavior |
| Geist variable6.0.0/Lucide1.96.0 | Yes | Bundled font/icons | Use P0 selective icon imports, no CDN/font tracking; meaningful icons labeled |
| Sonner2.0.8 | Yes | Noncritical confirmation toasts | Use P1 sparingly; never sole field/error/consent evidence |
| next-themes0.4.6 | Yes | Optional local theme control | Not required; CSS/system theme plus in-memory override simpler, no default persistence of app state |
| Monaco React4.7.0 | Yes | Heavy code editing surface unnecessary for read-only excerpts | Do not import core; pre/code + textarea meets scope, no CDN-loaded workers/edit-run |
| XYFlow13.1.0 | Yes | Graph currently deferred | No import/active graph contract; linked text views suffice |
| TanStack table9.3.8 | Yes | Optional advanced tables not needed for20item pages | Semantic list/simple table first, no extra table state framework |
| Recharts3.11.3 | Yes | Analytics deferred | No import/charts/invented metrics |
| Dropzone20.2.3 | Yes | Upload scope deferred | No upload/dropzone import; text evidence only |
| Dayjs1.11.23 | Manifest | Optional date convenience | Intl.DateTimeFormat sufficient; UTC wire serialization, no calendar library needed |
| Markdown/highlighter | No dedicated package found in manifest | Inert structured text/plain code sufficient | No new parser/unsafe HTML; optional later measured need/approval |
| Vitest/RTL/user-event/jsdom/Playwright/axe | Not present at checked paths | Proposed automated testing P5-TEST01 | Design/testing approval pending response; dev-only, no production bundle, no install now |

No numerical bundle-size promise; measure production initial/lazy chunks and package duplicates in FE001/016 before optimizing. Installed unused packages stay untouched. Avoid wholesale shadcn regeneration/CLI fetches, route-load network scripts or importing editor/graph chart barrels merely for convenience.

## Feature structure (proposal only)

```text
frontend/src/
  app/          # providers, router, store, typed hooks, auth lifecycle wiring
  layouts/      # public/auth/workspace shells
  api/          # Axios transport, baseQuery, safe errors, DTOs and api slice
  features/
    auth/       # forms, bootstrap UI; credential vault separate from Redux
    github/     # connection/repository/branch pages and selectors
    investigation/ # draft/detail/evidence/context/run/findings/fix/test/check sections
    comparison/ # case-scoped pair + deterministic result
    demo/       # immutable public sample views
  components/
    ui/         # preserve existing Nova primitives
    shared/     # ErrorState, EmptyState, CodeBlock, StatusLabel, CopyButton
  hooks/        # only genuinely shared browser/focus helpers
  lib/          # existing cn utility, small pure byte/date/link helpers
  test/         # synthetic response builders/setup after approval
```

Feature pages/components/forms/schema/api files close together; tests colocated *.test.ts(x), E2E under frontend/e2e after approved tooling. Do not create all empty layers in advance; split investigation components when concrete cohesion requires. api/dtos contains reviewed wire DTOs, not imported backend Mongoose models; generate types only if approved existing tooling is adequate, otherwise small checked types with contract tests. No new shared workspace package/codegen framework automatically.

Dependencies: app composes feature entrypoints -> features use api/shared/ui -> shared/ui/lib remain domain-free. Features communicate through router IDs/API tags, not direct sibling Redux internals. API imports credential vault through tiny auth-neutral interface to avoid auth-api-store cyclic imports; inject invalid-session callback at bootstrap. Presentational components take DTO fragments/callbacks, never tokens/whole store. PascalCase component/page files, useX hooks, camelCase helpers, explicit boundary types/unknown narrowing/no unjustified any. Follow existing @ imports; no Vite/TS alias rewrite needed.

## Routing/data/render composition

Recommend React Router7 declarative BrowserRouter, nested Outlet shells and lazy feature pages; no route loaders as a second server-data cache. Guard bootstrap is explicit unknown/restoring/authenticated/anonymous/unavailable, no early Navigate during restore. SPA deep links need verified host fallback to index.html; backend /api not captured by SPA rewrite. Current fixed OAuth return /settings/github is a protected frontend page, not code-exchange callback.

One RTK Query api slice with Axios baseQuery for durable server DTOs, injected feature endpoint definitions as warranted; no slices copying user/investigation/repo/run/result responses. Sensitive auth and context-preview commands deliberately noncacheable Axios services, local transient form/preview state; this is credential/consent lifecycle, not a competing server-data cache. No RTK credentials in Redux action payloads. See component/state doc for exact exceptions and reset/epoch rules.

```mermaid
flowchart TD
  Router[Router and auth restoration] --> Layout[Accessible shell and route boundary]
  Layout --> Feature[Feature page and local forms]
  Feature --> Cache[One RTK Query DTO cache]
  Cache --> Transport[Axios transport and safe error boundary]
  Feature --> Transient[Local preview and credential commands]
  Transient --> Transport
  Transport --> Backend[Approved backend API]
  Vault[Memory credential vault] -.-> Transport
  Feature --> UI[Nova primitives and inert shared views]
```

Diagram is design, not implemented/rendered proof. Error boundaries reset on route change and show safe recovery/request ID; no raw stack/source dumps or automatic POST retry. StrictMode effects may mount twice: init/bootstrap/poll subscriptions deduped/aborted; mutations only explicit handlers, never on render/mount.

## Public sources checked2026-12-29

[RTK Query custom baseQuery](https://redux.js.org/toolkit/rtk-query/usage/customizing-queries) supports custom transport and explicit data/error results; [Router7 routing](https://reactrouter.com/7.18.8/start/declarative/routing) covers declarative nested routing; [RHF](https://react-hook-form.com/get-started) covers form/error responsibility. Installed7/6 APIs take precedence over newer docs/examples; no upgrade inferred. [TypeScript strict guidance](https://www.typescriptlang.org/tsconfig/strict.html) notes6defaults; actual local effective settings checked above. No runtime compatibility/build/security tests performed.
