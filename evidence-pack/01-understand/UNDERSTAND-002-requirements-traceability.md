# UNDERSTAND-002 — Requirements traceability

Stage 1 — Understand. This is a planned verification map, not test execution evidence. Source: approved UNDERSTAND-001 PRD. Detailed criteria are in [functional requirements](UNDERSTAND-002-functional-requirements.md); rules in [business rules](UNDERSTAND-002-business-rules.md); scenario behaviors and test approaches in [edge-case matrix](UNDERSTAND-002-edge-case-matrix.md); quality gates in [NFRs](UNDERSTAND-002-non-functional-requirements.md).

## Trace convention
Each requirement FR-X has criterion set AC-FR-X (the complete acceptance-criteria cell in its FR row) and planned acceptance test T-FR-X. Each edge has planned test TE-EC-X (each named variant in its matrix row). These are stable planning identifiers; no test files or passing results exist yet. The table is a join by explicit IDs, avoiding restating full behavior in six places. All edge tests listed for a requirement must be planned when that feature is implemented. Conditional priorities remain conditional, never hidden Must expansion.

| Journey | Functional requirement / priority | Business rules | Edge cases (each maps to TE-same ID) | Acceptance criteria | Planned acceptance test / approach |
| --- | --- | --- | --- | --- | --- |
| UJ-03 | FR-AUTH-001 / M | BR-027 | EC-AUTH-01, EC-AUTH-02, EC-AUTH-03, EC-AUTH-09 | AC-FR-AUTH-001 | T-FR-AUTH-001: Integration: valid/invalid/duplicate credentials and bounded abuse; inspect safe responses |
| UJ-03, UJ-21 | FR-AUTH-002 / M | BR-024 | EC-AUTH-04, EC-AUTH-05, EC-AUTH-06 | AC-FR-AUTH-002 | T-FR-AUTH-002: Integration with controlled expiry and concurrent refresh/replay |
| UJ-21 | FR-AUTH-003 / M | BR-024 | EC-AUTH-07, EC-AUTH-08, EC-AUTH-10, EC-UI-03 | AC-FR-AUTH-003 | T-FR-AUTH-003: Integration and browser: logout/reuse/expired view plus revocation failure |
| UJ-04, UJ-09, UJ-20 | FR-WORK-001 / M | BR-001 | EC-OWN-01, EC-OWN-02, EC-EV-11 | AC-FR-WORK-001 | T-FR-WORK-001: Two-user and guest authorization matrix across every private action |
| UJ-05 | FR-GITHUB-001 / M | BR-002, BR-003 | EC-OWN-03, EC-GH-03, EC-GH-04, EC-GH-05, EC-GH-17 | AC-FR-GITHUB-001 | T-FR-GITHUB-001: Provider stub: identity/installation/repo matrix, tampered completion and no write operations |
| UJ-06 | FR-GITHUB-002 / M | BR-011 | EC-GH-01, EC-GH-06, EC-GH-07, EC-GH-08 | AC-FR-GITHUB-002 | T-FR-GITHUB-002: Provider stub: branch resolve, empty/moved/deleted/unauthorized selections |
| UJ-12 | FR-GITHUB-003 / M | BR-011 | EC-GH-09, EC-GH-10, EC-GH-11, EC-GH-12, EC-GH-13, EC-GH-14 | AC-FR-GITHUB-003 | T-FR-GITHUB-003: Fixture source retrieval: exact revision, omission limits, file hints and transient errors |
| UJ-19 | FR-GITHUB-004 / M | BR-002, BR-018 | EC-GH-02, EC-GH-18 | AC-FR-GITHUB-004 | T-FR-GITHUB-004: Revocation/disconnect race and cached-source denial tests |
| UJ-07 | FR-INV-001 / M | BR-004 | EC-IN-01, EC-IN-03, EC-IN-04 | AC-FR-INV-001 | T-FR-INV-001: Input boundaries and acknowledged save/reopen with failed-save case |
| UJ-08 | FR-INV-002 / M | BR-004 | EC-IN-06 | AC-FR-INV-002 | T-FR-INV-002: Browser/integration: no-repo draft, blocked source run and successful later selection |
| UJ-07, UJ-12, UJ-17 | FR-INV-003 / M | BR-007, BR-008, BR-009 | EC-IN-07, EC-IN-08, EC-AI-12, EC-AI-14 | AC-FR-INV-003 | T-FR-INV-003: Parallel identical/distinct submit, cancellation and late-response barriers |
| UJ-09 | FR-EVID-001 / M | BR-006 | EC-EV-02, EC-EV-05, EC-EV-09, EC-EV-12 | AC-FR-EVID-001 | T-FR-EVID-001: Text validation, redaction preview, deduplication, removal and owner-only retrieval |
| UJ-09 | FR-EVID-002 / S | BR-025 | EC-EV-01, EC-EV-03, EC-EV-04, EC-EV-06 | AC-FR-EVID-002 | T-FR-EVID-002: Conditional upload content/type/name/size corpus, private preview and failure recovery |
| UJ-09, UJ-12 | FR-EVID-003 / M | BR-021, BR-022 | EC-GH-16, EC-EV-07, EC-EV-08, EC-AI-11 | AC-FR-EVID-003 | T-FR-EVID-003: Provider/log spies and synthetic secret canaries; no-send without informed action/policy |
| UJ-10 | FR-API-001 / S | BR-019 | EC-API-01, EC-API-02, EC-API-03, EC-API-04, EC-API-05, EC-API-06, EC-API-07, EC-API-08, EC-API-10, EC-API-11, EC-API-12 | AC-FR-API-001 | T-FR-API-001: Conditional deterministic comparison corpus for every BR-019 semantic and limit |
| UJ-10 | FR-API-002 / C | BR-019 | EC-API-09 | AC-FR-API-002 | T-FR-API-002: Baseline unsupported-schema boundary; assert no remote fetch or schema execution |
| UJ-11 | FR-AI-001 / M | BR-004 | EC-IN-02, EC-IN-05, EC-AI-08, EC-AI-15 | AC-FR-AI-001 | T-FR-AI-001: Scripted summary/gap/contradiction/skip/turn-limit fixtures and human relevance review |
| UJ-12 | FR-AI-002 / M | BR-007, BR-010 | EC-AI-01, EC-AI-02, EC-AI-03, EC-AI-04, EC-AI-10, EC-AI-13 | AC-FR-AI-002 | T-FR-AI-002: Provider/retrieval stubs for full, partial, insufficient, failure, quota and retry behavior |
| UJ-11, UJ-12 | FR-AI-003 / M | BR-021 | EC-GH-15, EC-AI-05, EC-AI-09 | AC-FR-AI-003 | T-FR-AI-003: Malformed output and inert adversarial input suite; inspect zero authority expansion |
| UJ-13 | FR-REF-001 / M | BR-007, BR-012 | EC-AI-06 | AC-FR-REF-001 | T-FR-REF-001: Exact revision/range/evidence validation plus human support/relevance review |
| UJ-13 | FR-CAUSE-001 / M | BR-012 | EC-AI-07, EC-FIX-03 | AC-FR-CAUSE-001 | T-FR-CAUSE-001: Known-cause, multi-cause and insufficient fixtures; no verified/resolved transitions |
| UJ-13 | FR-VIS-001 / C | BR-025 | EC-OPT-01 | AC-FR-VIS-001 | T-FR-VIS-001: Baseline text-card boundary; conditional graph/text parity and valid-edge review |
| UJ-14 | FR-FIX-001 / M | BR-003, BR-011, BR-013 | EC-FIX-01, EC-FIX-02 | AC-FR-FIX-001 | T-FR-FIX-001: Human suggestion review plus automatic target/revision checks; no apply action |
| UJ-15 | FR-TEST-001 / M | BR-003, BR-014 | EC-FIX-04, EC-FIX-09 | AC-FR-TEST-001 | T-FR-TEST-001: Human bug-assertion/framework review, unrun labels and zero server execution |
| UJ-16 | FR-VERIFY-001 / M | BR-015 | EC-FIX-05 | AC-FR-VERIFY-001 | T-FR-VERIFY-001: Record pass/fail/inconclusive/not-run including missing evidence and attribution |
| UJ-16, UJ-17 | FR-VERIFY-002 / M | BR-005, BR-016 | EC-FIX-06, EC-FIX-07, EC-FIX-08 | AC-FR-VERIFY-002 | T-FR-VERIFY-002: Lifecycle guard matrix: AI-only, stale, pass, regression, explicit owner resolution/reopen |
| UJ-04, UJ-17 | FR-HIST-001 / M | BR-005 | EC-OWN-04 | AC-FR-HIST-001 | T-FR-HIST-001: Save/reopen own records, missing/deleted/error cases and provenance retention |
| UJ-18 | FR-HIST-002 / S | BR-025 | EC-OPT-02 | AC-FR-HIST-002 | T-FR-HIST-002: Conditional scoped query/filter bounds, no-match/error distinction and clear-filter behavior |
| UJ-04, UJ-18 | FR-DASH-001 / S | BR-025 | EC-OPT-03 | AC-FR-DASH-001 | T-FR-DASH-001: Conditional landing action, actual empty history and outage states; no fake metrics |
| UJ-02 | FR-DEMO-001 / S | BR-020 | EC-DEMO-01, EC-DEMO-02, EC-DEMO-03, EC-DEMO-04, EC-DEMO-05 | AC-FR-DEMO-001 | T-FR-DEMO-001: Conditional guest isolation, immutable fixture, concurrency and live/prerecorded labeling |
| UJ-21 | FR-SET-001 / M view; S preferences | BR-025 | EC-OPT-04 | AC-FR-SET-001 | T-FR-SET-001: Safe own-account view, redaction, unsupported-change and optional preference checks |
| UJ-09, UJ-20 | FR-DELETE-001 / M | BR-006, BR-017 | EC-EV-10, EC-SYS-09 | AC-FR-DELETE-001 | T-FR-DELETE-001: Owner deletion, derivative purge failure, access block and in-flight result resurrection tests |
| UJ-01 through UJ-21 | FR-UI-001 / M | BR-026 | EC-UI-01, EC-UI-02, EC-UI-04, EC-UI-05, EC-UI-06, EC-UI-07, EC-UI-08, EC-UI-09 | AC-FR-UI-001 | T-FR-UI-001: Manual keyboard/screen-reader/responsive review, automated accessibility and inert rendering |
| UJ-04, UJ-12, UJ-20 | FR-SYS-001 / M | BR-009, BR-010, BR-023 | EC-OWN-05, EC-SYS-01, EC-SYS-02, EC-SYS-03, EC-SYS-04, EC-SYS-05, EC-SYS-06, EC-SYS-07, EC-SYS-08 | AC-FR-SYS-001 | T-FR-SYS-001: Fault injection for persistence, concurrency, restart, disconnect and ambiguous completion |

## Approved Must feature coverage
| UNDERSTAND-001 Must feature | Requirements | Planned verification / PRD criteria |
| --- | --- | --- |
| Secure authentication | FR-AUTH-001, FR-AUTH-002, FR-AUTH-003 | T-same requirement IDs; SC-05/06 |
| Personal workspace | FR-WORK-001, FR-HIST-001 | Two-user ownership and reopen matrix; SC-01/05 |
| Read-only GitHub App | FR-GITHUB-001, FR-GITHUB-004 | User/install isolation, read-only permission and revoke tests; SC-01/05/06 |
| Repository selection/source retrieval | FR-GITHUB-002, FR-GITHUB-003 | Pinned-commit retrieval, omission and hint tests; SC-01/03/06 |
| Natural language investigation | FR-INV-001, FR-INV-002, FR-INV-003 | Intake/draft/single-run end-to-end flow; SC-01/07 |
| Logs/errors/API text evidence | FR-EVID-001, FR-EVID-003, FR-DELETE-001 | Preview, consent, owner access, removal and purge; SC-01/05/06 |
| AI evidence analysis | FR-AI-002, FR-AI-003 | Known-cause and adversarial/error fixtures; SC-01/02/06 |
| Clarification | FR-AI-001 | Missing/contradictory/skip/bounded-turn fixtures; SC-02/07 |
| Evidence-backed root cause analysis | FR-CAUSE-001, FR-REF-001 | Ground-truth human rubric and citation validation; SC-02/03 |
| Source file/line references | FR-REF-001, FR-GITHUB-003 | Exact captured revision/path/range plus relevance; SC-03 |
| Reviewable fixes | FR-FIX-001 | Target validation, human review and no-apply boundary; SC-01/03 |
| Regression test generation | FR-TEST-001 | Bug assertion/framework review, unrun and no-execute checks; SC-01/04 |
| Verification records | FR-VERIFY-001, FR-VERIFY-002 | Current evidence, explicit resolution and stale/fail guard matrix; SC-04 |
| History/status tracking | FR-HIST-001, FR-SYS-001 | Durable reopen and honest progress/outcome tests; SC-01/04/06 |
| Responsive accessible UI | FR-UI-001 | Keyboard, screen reader, viewport and error-state review; SC-07/08 |

## Release and non-functional coverage
| PRD target | Planned evidence / NFR connection |
| --- | --- |
| SC-01: 3 complete live fixture investigations and reopen | T-FR-GITHUB-001/002/003 + T-FR-INV-001 + T-FR-AI-002 + T-FR-FIX-001 + T-FR-TEST-001 + T-FR-VERIFY-001 + T-FR-HIST-001; record exact fixtures/revisions/provider mode and actual user check results |
| SC-02: known cause included and 2 insufficient/contradictory cases | T-FR-CAUSE-001 + T-FR-AI-001/002; independent ground-truth rubric; small demonstration set is not population accuracy |
| SC-03: valid citations and no invented outcomes | T-FR-REF-001 + T-FR-VERIFY-001; NFR-INT-001 |
| SC-04: unrun tests and qualified verification | T-FR-TEST-001 + T-FR-VERIFY-001/002; NFR-INT-001 |
| SC-05: ownership/guest isolation | T-FR-WORK-001 + T-FR-GITHUB-001 + conditional T-FR-DEMO-001; NFR-SEC-001 |
| SC-06: safe expected failures | TE-EC-AI-03/04/09, TE-EC-GH-02/10, TE-EC-IN-03 and system fault tests; NFR-REL-001, NFR-REC-001 |
| SC-07: 3 pilot users, at least 2 unaided | Observed consent-based user tasks UJ-07..17, no invented timings or speedup; accessibility/clarification review |
| SC-08: core accessible/responsive flow | T-FR-UI-001; NFR-A11Y-001, NFR-RESP-001 |
| SC-09: no spend, bounded work | NFR-COST-001, NFR-LIMIT-001/002/003; configuration/actual usage and limit tests; provider quotas still unverified |
| SC-10: verified external rules and data policies before release | Future official-source verification + human decision evidence; NFR-PRIV-001/002, NFR-COST-001; not researched in this task |
| Remaining quality gates | NFR-SEC-002/003, NFR-INT-002, NFR-PERF-001/002, NFR-MAINT-001, NFR-OBS-001 and NFR-REL-002; controlled session/injection/concurrency/benchmark/review tests in NFR table |

## Coverage conclusions and gaps
Every approved Must feature maps to requirements and planned verification. Every listed FR maps to at least one journey, business rule, edge and acceptance test. Every edge maps to a requirement and its own TE identifier, including conditional features; this is documentation coverage, not proof of correctness or test completeness.

Unresolved implementation/release gates: exact auth/recovery policy, supported regression framework, approved numeric limits and budgets, retention/deletion/backups/provider handling, disconnect-derived-content policy, optional release inclusions and deployment mode. External deadline/rules/eligibility/model/quotas remain unverified. See H-01..07 in business rules. No source implementation, final architecture, database schema, endpoints, test execution or UNDERSTAND-003 work is included.
