# PLAN-005 — Frontend testing strategy

Stage2 — Plan; **all FET/frontend/full-stack tests below PLANNED / NOT RUN**. Docs/config inspection and palette calculations are not component/E2E/security acceptance. Backend tests alongside implementation, complete BE-GATE before frontend features; frontend tests alongside each FE task, comprehensive Stage4 later. Prior T-FR/TE-EC, DBT, TP-EP, T4/EV4/TH4 retain identifiers and scope.

## P5-TEST01 approved tooling direction

Checked local frontend package paths: Vitest, RTL, user-event, jsdom/happy-dom, Playwright, axe packages absent; no test script. No dependency installed here. Recommend dev-only **Vitest + @testing-library/react + @testing-library/dom + @testing-library/user-event + jsdom + @playwright/test**, versions pinned only after compatibility/peer/runtime review in authorized FE001. Existing React19/TypeScript6/Vite8 compatibility must be demonstrated, not assumed from latest docs. Browser binary downloads/CI resources require explicit authorized setup; no npx auto-install during Plan. Human explicitly approved this tooling direction after reviewing this concrete proposal; no installation now. Actual answer recorded in final review/decision log.

| Tool | Purpose/need | Simpler alternative / implications |
| --- | --- | --- |
| Vitest | Pure unit + component/integration runner integrated with Vite | Node runner sufficient pure logic only; does not replace DOM behavior; dev-only/0production bytes, actual install size unmeasured |
| RTL + DOM + user-event | Accessible user interaction/assertion surface | react-dom manual tests more brittle; no implementation mirror snapshots; maintain synthetic fixtures/no secret data |
| jsdom | Deterministic DOM for component tests | Real browser E2E still needed, jsdom not layout/browser-cookie proof; no script execution of external evidence |
| Playwright test | Real browser multi-tab/cookie/navigation/layout/full-stack behavior | Manual repeatable checks necessary but cannot substitute automated race regression; browser binaries/CI budget verify |
| axe/highlighter/Monaco/graph/MSW | Not required baseline test/runtime additions | Manual screenreader/contrast + role assertions; optional axe later approval, injected Axios adapter/Playwright route fakes instead MSW |

[Vitest guide](https://vitest.dev/guide/), [RTL intro](https://testing-library.com/docs/react-testing-library/intro/) and [Playwright intro](https://playwright.dev/docs/intro) checked2026-12-29 for roles; current docs do not prove installed-version compatibility. Earlier Playwright /docs/test-intro URL inaccessible, /docs/intro accessible; no package workaround/install. Test tools don't authorize actual live provider calls, production DB access or repository execution.

## Layers and fixtures

Unit: pure byte/date/URL/error/revision-selection/preview-reset/auth epoch rules, injected clock; no tests that merely repeat trivial constant getters. Component: user-facing forms/flows with MemoryRouter, real store/API client and deterministic Axios test adapter, accessible role/label assertions. Integration: auth/bootstrap+route+query+forms with controlled responses, timer barriers, no snapshots of sensitive content. E2E: actual built app/local approved backend + isolated transaction-capable synthetic DB and provider fakes after BE gate; separate browser-network mocks for isolated UI cases. Real live GitHub/Gemini smoke is separate authorized eligible synthetic task, not default UI tests.

Generate fixed safe DTO builders matching synchronized OpenAPI + approved amendments; scenario responses for ready/empty/error/partial/stale/deleting/revoked/expired. No actual credentials/private repo snippets/screenshots, even traces/HAR/browser console. Use opaque nonfunctional synthetic tokens and test-only session issuance, never production environment. Runtime captured screenshots/artifacts from synthetic data only, store redacted local paths and actual commands/versions/result. Mock success is not live service evidence.

## Planned acceptance suites

| Test | Scope | Required scenarios/assertions | Status |
| --- | --- | --- | --- |
| FET-01 | Auth forms; UI-R02/03;AUTH-001 | Generic registration200 new/duplicate, min/password UTF8, no whitespace normalization, generic401, accessible reveal/error/rate/loading; no tokens in Redux. | PLANNED / NOT RUN |
| FET-02 | Restoration/guards; All protected routes;AUTH-002 | unknown/restoring no premature redirect, unavailable vs anonymous, reload A01/A04/A06 single bootstrap, safe returnTo/deep link. | PLANNED / NOT RUN |
| FET-03 | Refresh races; AUTH-002;FET security | Concurrent reads single-flight, two tabs one CAS winner/409loser, no cookie clearing/token broadcast, one bounded retry, no mutation replay. | PLANNED / NOT RUN |
| FET-04 | Logout/account epoch; AUTH-003/WORK-001 | Persisted204 vs unconfirmed DB/network failure; clear cache/forms/preview/vault, late response/bfcache/other tab cannot repopulate next user. | PLANNED / NOT RUN |
| FET-05 | GitHub connect/reconnect; UI-R10/11;GITHUB-001/002/004 | G01 POST allowlisted navigate, returnquery hint verifiedG03, expired/restart/logout metadata not auth, branch revoked/renamed/deleted no fallback, no browser credentials. | PLANNED / NOT RUN |
| FET-06 | Draft save/revision; UI-R07/08;INV-001/002 | Minimal draft/no repo, invalid/oversize, original idempotency key/time preserved, duplicate click,401/timeout no automatic write replay,412reconcile; saved only receipt. | PLANNED / NOT RUN |
| FET-07 | Evidence/delete; UI-R08;EVID-001/DELETE-001 | Text bounds/multibyte/count/redaction, immutable replacement, sequential parent revisions, remove support invalidates dependent content, pending cleanup/late response safe. | PLANNED / NOT RUN |
| FET-08 | Data eligibility; UI-R08;EVID-003 | Public candidate vs private/confidential/personal/secret/unknown blocked, server refusal no override, non-AI actions usable, no pre-consent AI. | PLANNED / NOT RUN |
| FET-09 | Exact preview; UI-R08;EVID-003 | Canonical JSON/readable parity, actual provider/model/SHA/answers/source omissions, exclusions require new prepare/unchecked consent, no raw preview Redux/persistence. | PLANNED / NOT RUN |
| FET-10 | Expiry/consumption; UI-R08;INV-003 | Fakeclock five-minute boundary/60s warning/expiry, restart/stale/consumed, double approval samekey no secondrun, timeout reconcile not auto regenerate. | PLANNED / NOT RUN |
| FET-11 | Run polling/failure; UI-R08;AI-002/SYS-001 | Only real8Run states;3s/backoff15/hide/offline/429/terminal; pause/cleanup/no percent, refresh recoversGETonly, partial/stale/failure/unknown retry acknowledge/newconsent. | PLANNED / NOT RUN |
| FET-12 | Clarification; UI-R08;AI-001 | <=3answers-or-skips batch,partial local not hidden send,duplicate/stale questions, serverround cap,no auto nextcall, new preview contains answers. | PLANNED / NOT RUN |
| FET-13 | Hypotheses/partial; UI-R08;CAUSE-001 | Observed/deterministic/AI/human labels separate, alternatives/limits, missing fields/null/partial safe, no confidence or automaticverified claim. | PLANNED / NOT RUN |
| FET-14 | Captured source; UI-R08;REF-001 | SHA/path/lines/excerpt validation label, no invented href, unauthorized source clear, bounds/no wholepageoverflow, code copy excludes gutter. | PLANNED / NOT RUN |
| FET-15 | Fix review; UI-R08;FIX-001 | Unverified patch/risks/assumptions/stale, reviewed/rejected/application report only, run revision guard, no apply/commit/push/PR. | PLANNED / NOT RUN |
| FET-16 | Regression drafts; UI-R08;TEST-001 | Not executed always, null framework/code honest, expected pre/post intent not recorded outcome, no run-server button. | PLANNED / NOT RUN |
| FET-17 | Actual verification; UI-R08;VERIFY-001/002 | Incomplete/not_run/pass/fail/inconclusive, current-base oldorigin/fixedSHA accepted only backendcriteria, append/supersede, explicit resolve/failreopen, no AIresolution. | PLANNED / NOT RUN |
| FET-18 | Comparison; UI-R09;API-001 | Owned pair sequential save partialfailure, duplicate/precision/depth/422, no lossy native formatting, pointer/types/truncated/unknowntotal, no AI/remote/schema/executor. | PLANNED / NOT RUN |
| FET-19 | History; UI-R06;HIST-001/002/DASH-001 | Bounded paging/ties/status/date/cursorreset/invalidcursor, genuineempty vs503, no q/metrics/N+1repo fetch, accountscope. | PLANNED / NOT RUN |
| FET-20 | Untrusted output/clipboard; All content;AI-003/UI-001 | Script/HTML/Markdown/bidi/unsafeURL inert, no hidden links/clipboardreads, explicit sanitized plaincopy/failure, no secrets in errors/reports. | PLANNED / NOT RUN |
| FET-21 | Static demo; UI-R04/05;DEMO-001 | Catalog/sample public/labeledsimulated/prerecorded/not_run,cart54000/51500 consistent, no login/GitHub/Gemini/privateDB, guests cannot mutate real data. | PLANNED / NOT RUN |
| FET-22 | Cross-user/race/security; All private paths;WORK-001/SYS-001 | Foreign/missing uniform, authEpoch afterlogin/logout, delete/disconnect/purge duringresponse, no private devtools/log/storage/serviceworker cache, no resurrection. | PLANNED / NOT RUN |
| FET-23 | Deferred boundaries; Scope matrix | No uploads/schema/graph/analytics/search/profile/reset/sociallogin/editor-execution endpoints/controls; installedpackage alone never featureactivation. | PLANNED / NOT RUN |
| FET-24 | Accessibility/responsive; All routes;UI-001 | Keyboard/focus/labels/error announcements/dialogclose/return,360/768/1280px+200%zoom,2themes/reducedmotion/contrast/local code scroll/targetsizes; automated+manual. | PLANNED / NOT RUN |

## Execution policy and release proof

Task-level tests run with each relevant FE change, lint/type/build checks appropriate; don't postpone auth/consent/race tests until FE016. Future script names test/test:run/test:e2e proposed, not present commands claimed executable today. FE001 wires approved tooling without changing backend or silently installing dependencies. Backend placeholder test script must be replaced during BE001, not bypassed.

Use fake clock and deterministic response barriers for countdown/poll/refresh races, not long sleeps; tests restore timers/handlers/store each case. Assert negative side effects (zero forbidden POST/provider/clipboard read) as well as visible state. Test stale epoch and selection changes before/after abort resolution. No generic retry decorator to make flaky tests pass; investigate flake and record correction. For own trusted app/test code execution only, never run generated repo tests as server integration.

Manual verification script (record actual later): keyboard from landing through registration/login/no-repo draft/text evidence/repository/review/newconsent/result/fix/test/check/explicit resolve/reopen/delete; guest static path without login; screen-reader labels/status announcements and focus return;360px/mobile/touch,768tablet,1280desktop,200%zoom,both themes,reducedmotion; navigateback/refresh/offline/sessionexpiry. Dedicated current-browser multi-tab refresh/securecookie/proxy deployment proof after selected host. Role/automated assertions alone cannot establish all accessibility/cookie/layout guarantees.

Acceptance requires applicable FET suites pass with actual results, no critical security/a11y issue on assessed flow, correct blocked/deferred behavior and no false verification label; not an invented blanket accuracy/coverage percentage. Link each task evidence to source/requirement/API/test/actual failure and commit when authorized. Compilation alone insufficient. All actual execution metadata unavailable in Plan remains not recorded; no tests of product UI were executed.
