# BUILD-BE-001 — Actual foundation verification

Stage4 test evidence for Stage3 task BUILD-BE-001; checks executed2026-12-30 on the local Windows workspace. No live DB/provider/real credentials/private-key reads. Exact commands/tool output in current BUILD-BE-001 conversation transcript. Model/effort/tokens/whole-session duration:not recorded.

## Environment and final commands

Node24.14.0; selected npm.cmd10.8.3; installed backend TypeScript7.1.2/Express5.3.0/Zod4.6.7. Existing dependencies only. Working directory I:\bugpilot-ai\backend unless noted.

| Actual command/check | Final observed result |
| --- | --- |
| npm.cmd run typecheck | Exit0; strict production source and separate test config pass |
| npm.cmd run build | Exit0; production dist JavaScript emitted |
| npm.cmd test | Exit0;23tests,23pass,0fail,0skip/0cancel; final runner duration4545.5369ms (not whole session) |
| Compiled app/server import under Node --permission allowlisting dist/node_modules/package.json | Exit0; no listener/signal registration; actual env/key file access not granted |
| Compiled loopback HTTP smoke with injected HttpConfig | Exit0;404RESOURCE_UNAVAILABLE,matching header/body requestID,stop forced=false |
| Compiled server.js entry process, cleared environment + synthetic core/nonsecret Windows runtime paths, Node file permissions restricted | Exit0 helper; real startup and correlated404 verified; owned child stopped after smoke |
| Invalid compiled CLI argument with synthetic canary | Expected exit1; only configuration_invalid + fields:[arguments],no raw argument |
| git.exe diff --check | Exit0, no whitespace errors |
| git.exe diff -- backend/package.json backend/.gitignore | Reviewed scripts/main and append-only generated-test ignore change |
| Safe source/dependency/catalog scan |13source files/4test files incl helper,7foundation codes in approved OpenAPI enum,dependency sets match lock,0trailing-whitespace issues |
| git.exe check-ignore | Actual .env,secrets,dist and .test-dist patterns confirmed; no secret contents read |

23test groups cover: config parsing/missing/invalid/prodURLs/independent secrets/optional groups/explicit synthetic env-file precedence; unregistered routes including deliberately absent health routes; success/list/204 semantics; valid/generated/invalid request IDs; typed body/params/query/header validation and unknown keys; malformed/duplicate/escaped duplicate/unsafe/deep/nonobject/invalidUTF8 JSON; exact64KiB and oversized ASCII/multibyte/unsupported type/compression/query limits; known/unexpected/async/non-Error/Zod errors and leak canaries; exact CORS/preflight/security headers; safe route-label logs; already-sent response abort; import side effects; loopback/start/port conflict/idempotence; active request drain; cleanup deadline/abort/errors; logger allowlist.

All test HTTP listeners are ephemeral127.0.0.1, closed in finally. Injected test routes live only in test fixtures, not production router. Test env file created from synthetic values in an owned temp directory and removed without recursive deletion. Config URI is never used for a database connection. API/GitHub keys in tests are synthetic markers; no live API implementation exists.

## Failures and corrections actually observed

1. Initial Node process-isolated test run: test workers could not spawn (EPERM), no assertions ran.
2. In-process Node runner with tsx: esbuild service spawn denied (EPERM), no assertions ran.
3. Changed test script to existing tsc compilation + supported Node --test-isolation=none, added .test-dist ignore. Same assertions then passed16initial groups and23after lifecycle tests; no dependency install/skip/assertion weakening.
4. Redirected external entrypoint helper failed on managed named-pipe access. No-redirection helper initially lacked required Windows runtime paths after environment clear; adding only SystemRoot/WINDIR from OS metadata allowed startup. Synthetic app settings only; no actual environment file or key permission granted.
5. PowerShell npm wrapper emitted a pipe error; use npm.cmd for verified version/scripts. An extensionless git shadow produced no useful output; actual git.exe2.52.0.windows.1 provided real status/diff/ignore evidence.
6. Review refinements: explicit approved-setting allowlist instead of enumerating all environment values; removed meaningless static DB-initialized config flag; bounded AppError field list; strict query/fragment URL rejection; safe config field-name logging and distinct forced-shutdown status. Final typecheck/build/23tests passed after source refinements.

No failure hidden or claimed as passed. Test-run durations are actual framework output, not session duration or coverage/accuracy percentages.

## Security review / limits

Reviewed all new foundation source/tests/template, tracked config/script changes and safe diffs. No any/suppression/non-null bypass in source; single process-setting boundary and explicit file loader; no mongoose/provider/fetch import in runtime source; no raw stacks/headers/body/query/config logging; actual file permissions protected import/entry smoke. Existing secret ignore rules retained. Actual .env/private keys never opened/modified/staged by this task; no commit/push.

No backend lint configuration/script exists: lint not run, not claimed passed. tsx watch development startup remains environment-spawn restricted; compiled build/start verified. Native OS Ctrl+C/SIGTERM behavior not directly exercised here: programmatic drain/deadline/idempotence tested, entry child force-stopped after smoke. No browser/production-host/TLS/proxy/cookie/auth/rate/DB/transaction/GitHub/Gemini/live-readiness/security certification.

Health/readiness EP-H01/H02 belong to BE002 per final roadmap; currently404, no fake ready response. Node-level malformed HTTP/oversized headers may fail before JSON middleware. Foundation generic JSON boundary is not the future lossless API comparator. Future business/error/schema/capability fields extend the approved catalog in owning tasks. No applicability waiver for later mandatory tests.

Manual Windows CMD reproduction and synthetic server commands: [backend README](../../backend/README.md). No use of actual .env required. Stop and await BE002 authorization after review.

Final preservation/document checks: 98 nonsecret baseline files, 97 unchanged and one expected append-only backend/.gitignore modification; zero unexpected changes. Four current documentation files have zero local-link/fence issues. Final Git whitespace check passed; nothing staged. Actual environment/key contents excluded from all baseline reads. Observed UTC checkpoint 2026-12-30T05:01:43.5376885Z; checks followed that checkpoint, exact end time not recorded.
