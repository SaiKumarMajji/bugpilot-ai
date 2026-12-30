# PLAN-005 — UI/UX and design system

Stage2 — Plan; design specifications only, no CSS/components/images generated or changed. Preserve configured radix-nova/neutral CSS variable architecture, existing Geist/Lucide/UI primitives. [Routes/workflows](PLAN-005-routes-user-workflows.md) provide interaction detail; [testing](PLAN-005-frontend-testing-strategy.md) defines future evidence. Inspired by general developer-tool clarity, no copied branding/layout.

## Experience hierarchy

Primary task is “Describe the bug”, one required natural-language field, progressive optional behavior/evidence/repo sections. Saved draft -> review exact context -> explicit analysis -> review hypotheses/fix/test -> actual check. Keep evidence identifiers/location/limitations adjacent to claims. Use one main content column with occasional source/detail split, section dividers rather than nested card grids. No decorative chart, simulated typing, animated agent steps or confidence percentage.

Landing: BugPilot AI and exact tagline “Don't guess the bug. Prove it.”; explanation “Investigate bugs with evidence-linked hypotheses and reviewable fixes.” Primary Start investigation (authenticated new draft, otherwise login with safe internal destination), equally discoverable Try static demo. Three workflow steps: describe/evidence, review context/analyze, independently check/report. Read-only GitHub/privacy notice before external-data action, concise limitations link; no testimonials/customers/accuracy or automatic verification claims.

## Proposed semantic tokens

Values below are design proposals for later token implementation, not applied CSS. Retain --radius0.625rem and neutral base, map all components to semantic foreground/background pairs. Accent blue for primary action/link/focus, not full-page branding. Existing chart tokens do not require a chart. Both light/dark variants designed; system preference default. Optional theme override local in-memory, not server account preference/persistence; core completion does not depend on optional toggle.

| Token/use | Light | Dark | Pairing rule |
| --- | --- | --- | --- |
| background / foreground | #FFFFFF / #171717 | #0A0A0A / #FAFAFA | Main text |
| surface / surface foreground | #FAFAFA / #171717 | #171717 / #FAFAFA | Quiet section/editor surface |
| muted foreground | #525252 | #A3A3A3 | On background, still readable |
| primary / primary foreground | #1D4ED8 / #FFFFFF | #93C5FD / #0A0A0A | High emphasis CTA |
| link/focus | #1D4ED8 | #93C5FD | Underline links,2px visible ring+2px offset |
| success text / surface | #166534 / #F0FDF4 | #86EFAC / #052E16 | Only supported user-reported check, icon+words |
| warning text / surface | #92400E / #FFFBEB | #FCD34D / #1C1917 | Partial/stale/unknown/consent expiry |
| error text / surface | #B91C1C / #FEF2F2 | #FCA5A5 / #450A0A | Safe failure/destructive confirmation |
| input boundary | #737373 | #737373 | Must visibly distinguish control on background |
| decorative divider | #E5E5E5 | #404040 | Never sole interactive boundary |

Measure contrast on rendered tokens/states, not assumed compliance from palette. Target normal text>=4.5:1, large text>=3:1, essential controls/focus>=3:1; no color-only meaning. [W3C text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) checked2026-12-29. Pair calculations in this task, if recorded, prove only listed opaque color pairs, not disabled/hover/alpha/focus whole-UI conformance.

Geist Variable already bundled/self-hosted; system monospace stack for source, no paid/CDN font. Body16px/1.5, controls14..16, secondary14, metadata12 only nonessential; code14px/1.6 with zoom support. h1 desktop32/mobile28, h2 24, h3 18..20, clear heading order. Spacing4,8,12,16,24,32,48px; readable text width68..76ch, workspace max1440px; forms max640px, auth420px. Radius6minor/10controls-panel/14dialog within Nova token scale; thin borders, at most subtle surface shadow (0 1px 3px low opacity), no glossy gradients/deep stacks.

## Components and semantics

| Pattern | Behavior / accessibility |
| --- | --- |
| Primary button | Save draft/review context/start only when valid; explicit pending label, prevent double click;44px target preferred |
| Outline/secondary/ghost/link | Secondary task/navigation; links real anchors, actions buttons, destructive separately labeled |
| Inputs/textarea/select | Persistent label/help/byte count, errors associated with aria-describedby/invalid; no placeholder-only label; focus first invalid field after failed submit |
| Checkbox | Explicit consent unchecked on every new preview; not waived by prior choice; conditions/reasons text outside tooltip |
| Status label | Text+icon: Open, Analysis running, Partial, AI hypothesis, Unverified suggestion, Not executed, User-reported pass, Resolved—user-reported |
| CodeBlock/DiffView | Inert pre/code, original line gutter not copied accidentally; diff +/- and text labels besides colors; local scroll/wrap option and copy affordance |
| Dialog/Sheet | Labeled title, initial focus, trapped tab in modal,Escape/close, return focus to trigger; mobile full-height sheet when content large |
| Toast | Short optional successful copy/save notice; never sole error/consent/quota/deletion state, no sensitive text |
| Tooltip | Extra short hint, keyboard accessible; essential disabled reason inline; no sole hover access |
| Skeleton | Approximate layout+sr loading label/aria-busy, no fake data/progress; reduced motion static |
| Error/empty banner | Distinct error vs genuine empty vs unavailable policy; safe request ID/retry only where allowed |

[WAI dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) checked2026-12-29 for focus/keyboard semantics; Radix wrappers still need actual keyboard/screen-reader tests. Use default accessible primitives, avoid hand-built modal engines. Long context review should be a page-width section/fullscreen sheet, not a tiny nested dialog. Destructive confirmation names target/dependent content and pending purge distinction; no accidental Enter default destructive submission.

## Layouts and responsive behavior

Public layout: compact wordmark, Demo/Sign in links, main landmark/footer privacy limits. Auth layout: same branding, single focused form, contextual return destination, no sidebar. Workspace: desktop240px collapsible sidebar (Investigations, Repositories, Account), top56px header, breadcrumb+new investigation button, main section. Collapse state in component memory; do not create a navigation preference API. Details within workspace, no extra shell per tab. Demo uses public shell plus persistent “Static sample • Simulated analysis • Tests not executed”; no private account controls.

| Width | Layout |
| --- | --- |
| >=1024px | Sidebar, main min-width0, overview/evidence main and source sidepane optional; comparison two columns |
| 768..1023px | Collapsed nav/menu; source below primary content or toggled pane; no tiny split editor |
| <768px (test360px) | Top menu Sheet, one column, inline sections/short wrapping tab links; comparison expected then actual; source scroll inside block only |
| Zoom200% / reflow | Preserve actions/labels, no sticky footer overlay, convert split to stacked; page horizontal overflow forbidden |

Minimum interactive target24px unless documented W3C exception; prefer44px for common/touch controls and gap8px. Existing Nova buttons32px can meet minimum but are not automatically sufficient everywhere; adjust class at composition in authorized FE work as needed. [W3C target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) checked2026-12-29.

Skip to main link, semantic nav/main/aside, aria-current links, route title/focus management, field errors summarized once. Status updates announced politely on transition, not every poll/countdown second; urgent invalid-session error appropriate alert. Countdown visual seconds optional, announce at60s/expired only. Honor prefers-reduced-motion: remove nonessential transition/spinner transforms; no fake processing timeline. Check high-contrast/keyboard, keyboard-close/restore nav and dialogs, screen-reader-readable code context labels; automatic scanner alone cannot certify.

## Honest claim and state language

- “Analysis completed” means validated model result available; not verified/resolved.
- “AI hypothesis” carries supporting refs/alternatives/limitations; source-valid != causally proven.
- “Suggested change • Unverified” and “Regression draft • Not executed” persist on all views/copies.
- “User-reported applied” is independent report, not observed repository mutation.
- “Verification recorded” may be incomplete/fail/not_run; resolution explicit current qualified pass only.
- “Read-only repository connected” distinct from “Eligible for live AI”. Private/confidential/personal/credential/unknown content cannot be overridden by frontend consent.
- “Static demo” remains clearly prerecorded/simulated even if sample arithmetic is internally consistent.

No design/a11y/performance execution claimed; palette/viewport checks are planned until actual evidence. Optional theme toggle/graph/editor/charts/upload additions cannot block the core vertical flow or silently become MVP acceptance.
