# PLAN-005 — Frontend implementation roadmap

Stage2 — Plan.16 future tasks, **none started**. Every task depends on full BE-GATE and separate frontend authorization even if dependencies column mentions only frontend IDs. Backend code/testing/stabilization/API docs completed first, not parallel frontend feature work. P5-TEST01 direction approved this session, no packages installed now. Task-level tests accompany each feature; FE015/016 consolidate rather than postpone accessibility/testing.

Use [scope](PLAN-005-final-scope-matrix.md), [routes](PLAN-005-routes-user-workflows.md), [state](PLAN-005-component-state-architecture.md) and [security](PLAN-005-frontend-api-security.md) as implementation contract. Expected files follow feature folder proposal, no mandatory empty boilerplate. Existing installed editor/graph/upload/chart packages do not add tasks. Tests all PLANNED / NOT RUN.

## BUILD-FE-001 — Foundation, tokens and test wiring

| Attribute | Planned contract |
| --- | --- |
| Objective | Foundation, tokens and test wiring |
| Dependencies | BE-GATE + separate frontend authorization |
| Routes/components | All UI routes foundation; AppProviders/store/api baseQuery boundary, semantic tokens, shared controls |
| API integration | No product mutation; public API base config/DTO module |
| Tests | FET-20/23/24 + lint/type/build + approved test smoke; actual results required,NOT RUN now |
| Acceptance | PreserveNova/@/config, selectiveimports; P5-TEST01 approved direction, pin/review/install only in authorized task; effective strict checks retained; no secret browserenv |
| Evidence |03-build/BUILD-FE-001 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | chore(frontend): establish typed UI and testing foundation; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-002 — Layouts and routing

| Attribute | Planned contract |
| --- | --- |
| Objective | Layouts and routing |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-001 |
| Routes/components | UI-R01..12 + alias/catchall; Public/Auth/Workspace/Demo shells,route boundary/nav/skip link |
| API integration | Route guards wire auth interface; no second loader cache |
| Tests | FET-02/24 route/deeplink/focus tests; actual results required,NOT RUN now |
| Acceptance | 12canonical pages matched, safe404/alias, no hidden dashboard/reset/schema/uploadroute, loading without premature401redirect |
| Evidence |03-build/BUILD-FE-002 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(frontend): add accessible layouts and route boundaries; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-003 — Auth and session restoration

| Attribute | Planned contract |
| --- | --- |
| Objective | Auth and session restoration |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-002 |
| Routes/components | UI-R02/03/12;all protected; Login/Register/AuthGate, memory vault/logout coordination |
| API integration | EP-A01..06;dedicated uncached credential methods |
| Tests | FET-01..04/22, multi-tab/browsercookie tests; actual results required,NOT RUN now |
| Acceptance | Generic registration200, boundedrefresh/readreplay, no mutationautoresend, vault/cache/forms cleared and unavailable distinctanonymous |
| Evidence |03-build/BUILD-FE-003 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(auth): add memory-only session UX and restoration; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-004 — Landing and workspace navigation

| Attribute | Planned contract |
| --- | --- |
| Objective | Landing and workspace navigation |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-003 |
| Routes/components | UI-R01/06/12; Landing workflow/limits/Start/Demo CTAs,account menu |
| API integration | A06 safe identity,history entry I02 later |
| Tests | FET-02/19/21/24 relevant; actual results required,NOT RUN now |
| Acceptance | Demo easytofind, no invented testimonials/counts/accuracy, three-entrynav/progressive core task |
| Evidence |03-build/BUILD-FE-004 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(frontend): introduce evidence-focused landing and navigation; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-005 — GitHub and repository selection

| Attribute | Planned contract |
| --- | --- |
| Objective | GitHub and repository selection |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-003, BUILD-FE-004 |
| Routes/components | UI-R10/11;picker UI-R07/08; ConnectionPanel/RepoPicker/BranchPicker |
| API integration | EP-G01..09;case selection via I01/I04 |
| Tests | FET-05/08/22; actual results required,NOT RUN now |
| Acceptance | Read-only/reconnect memoryloss,callback queryhintverified,fullSHA,privateconnected notAIeligible,nobrowsertokens |
| Evidence |03-build/BUILD-FE-005 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(github): add authorized repository selection and reconnect UX; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-006 — Natural language draft and text evidence

| Attribute | Planned contract |
| --- | --- |
| Objective | Natural language draft and text evidence |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-005 |
| Routes/components | UI-R07/08; InvestigationForm/OptionalFields/TextEvidence/EvidenceList/DeleteConfirm |
| API integration | EP-I01..06/EP-E01..04 |
| Tests | FET-06/07/22/23; actual results required,NOT RUN now |
| Acceptance | Description only required/no-repo draft, explicit durableSave, bytecaps/immutableevidence/currentrevision/dirtyleave/pendingpurge |
| Evidence |03-build/BUILD-FE-006 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(investigation): add drafts and bounded text evidence; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-007 — Eligibility, exact preview and consent

| Attribute | Planned contract |
| --- | --- |
| Objective | Eligibility, exact preview and consent |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-006 |
| Routes/components | UI-R08; EligibilityNotice/ContextReview/Exclusions/ConsentFooter |
| API integration | EP-I07/EP-R01 approvedamendedDTO; local transient command |
| Tests | FET-08..10/20/22; actual results required,NOT RUN now |
| Acceptance | ExactJSON/provider/model/SHA/answers/exclusions/redactions visible,5minsingleuse/no auto renew/no override,uncertain admission reconciliation |
| Evidence |03-build/BUILD-FE-007 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(consent): review exact context before explicit AI submission; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-008 — Execution progress, clarification and retry

| Attribute | Planned contract |
| --- | --- |
| Objective | Execution progress, clarification and retry |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-007 |
| Routes/components | UI-R08; RunStatus/ClarificationForm/RetryPanel/CancelControl |
| API integration | EP-R01..06;I03/R02restore; R04fetchwhenavailable |
| Tests | FET-10..12/22; actual results required,NOT RUN now |
| Acceptance | Only real Run statuses,no percent,3s bounded poll backoff15/hideoffline,stopterminal,reloadGETonly,answersnewpreview,retrynewconsent |
| Evidence |03-build/BUILD-FE-008 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(execution): show truthful progress and bounded recovery; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-009 — Results and hypothesis views

| Attribute | Planned contract |
| --- | --- |
| Objective | Results and hypothesis views |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-008 |
| Routes/components | UI-R08; Overview/ObservedEvidence/DeterministicFinding/Hypothesis/Limitations |
| API integration | EP-R04;case/evidence ownedrefs |
| Tests | FET-13/14/20; actual results required,NOT RUN now |
| Acceptance | Separateobserved/deterministic/AI/userreports,validpartial/stalelabel,alternatives/limits,no AI verified claim or raw HTML |
| Evidence |03-build/BUILD-FE-009 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(findings): present evidence-linked hypotheses and limitations; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-010 — Source excerpts and review-only fix suggestions

| Attribute | Planned contract |
| --- | --- |
| Objective | Source excerpts and review-only fix suggestions |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-009 |
| Routes/components | UI-R08; SourceReferenceView/CodeBlock/DiffView/ReviewControls/CopyButton |
| API integration | EP-R04/EP-R07 withrun revision |
| Tests | FET-14/15/20/24; actual results required,NOT RUN now |
| Acceptance | SHA/path/original lines/capturedvalidation,unverifiedpatch/risks/stale,review/applicationonly,norepoapply/execution |
| Evidence |03-build/BUILD-FE-010 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(fixes): display captured source and reviewable change drafts; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-011 — Regression drafts and actual verification

| Attribute | Planned contract |
| --- | --- |
| Objective | Regression drafts and actual verification |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-010 |
| Routes/components | UI-R08; RegressionDraft/VerificationForm/History/Resolve/Reopen |
| API integration | EP-R04/EP-V01..04/EP-I06 |
| Tests | FET-16/17/22; actual results required,NOT RUN now |
| Acceptance | Not_executed enforced,current-basereport/oldorigin/fixedSHA allowed by server,incomplete/fail/passdistinct,explicit qualified resolution |
| Evidence |03-build/BUILD-FE-011 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(verification): record actual checks separately from test drafts; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-012 — Deterministic case comparison

| Attribute | Planned contract |
| --- | --- |
| Objective | Deterministic case comparison |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-006, BUILD-FE-009 |
| Routes/components | UI-R09; JsonPairForm/DifferenceList/TruncationNotice |
| API integration | EP-E01..03/EP-C01;I03revision |
| Tests | FET-18/20/23; actual results required,NOT RUN now |
| Acceptance | Owned sequential pair/partialsavehonest,no lossyformat,strictpolicy/diff/pointer/truncation,zeroAI/schema/HTTPexecutor |
| Evidence |03-build/BUILD-FE-012 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(comparison): compare owned JSON response evidence; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-013 — History and bounded navigation

| Attribute | Planned contract |
| --- | --- |
| Objective | History and bounded navigation |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-006, BUILD-FE-011 |
| Routes/components | UI-R06; HistoryList/StatusDateFilter/CursorNavigation |
| API integration | EP-I02/I03/R02;nogenericsearch/dashboard |
| Tests | FET-19/22/24; actual results required,NOT RUN now |
| Acceptance | 20default50max, smaller per endpoint,filtercursorreset,emptyvserror,ownscope,no N+1repoassociation |
| Evidence |03-build/BUILD-FE-013 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(history): browse owned investigations with bounded filters; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-014 — Static isolated guest walkthrough

| Attribute | Planned contract |
| --- | --- |
| Objective | Static isolated guest walkthrough |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-004, BUILD-FE-009, BUILD-FE-010, BUILD-FE-011 |
| Routes/components | UI-R04/05; DemoCatalog/DemoWalkthrough/reused read-only views |
| API integration | EP-D01/D02 only |
| Tests | FET-21/20/24; actual results required,NOT RUN now |
| Acceptance | Unauth staticcart54000/51500,labeledprerecorded/simulated/not_run,no private cache or writes/provider |
| Evidence |03-build/BUILD-FE-014 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | feat(demo): add clearly labeled static debugging walkthrough; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-015 — Responsive/accessibility consolidation

| Attribute | Planned contract |
| --- | --- |
| Objective | Responsive/accessibility consolidation |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-011, BUILD-FE-012, BUILD-FE-013, BUILD-FE-014 |
| Routes/components | All12routes; Focus/keyboard/dialog/target/overflow/reducedmotion refinement |
| API integration | No new endpoint |
| Tests | FET-24manual+component/E2Eperroute;both themes; actual results required,NOT RUN now |
| Acceptance | 360/768/1280+200%zoom usable,skip/labels/announcements/contrast/local code scroll;no critical assessed issue,actualevidence |
| Evidence |03-build/BUILD-FE-015 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | fix(ui): complete responsive and accessible core interactions; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |

## BUILD-FE-016 — Frontend/full-stack stabilization

| Attribute | Planned contract |
| --- | --- |
| Objective | Frontend/full-stack stabilization |
| Dependencies | BE-GATE + separate frontend authorization; BUILD-FE-015 |
| Routes/components | All12routes; Complete integration/error states/privatecleanup/security |
| API integration | All UI endpoint coverage, actual testedBEcontracts |
| Tests | AllFET01..24,full-stack,mockand authorizedlive separated; actual results required,NOT RUN now |
| Acceptance | Lint/type/productionbuild+unit/component/E2Epass,BEgate unchanged,no criticaldefect/contractdrift,evidence+setup reviewed |
| Evidence |03-build/BUILD-FE-016 actualprompt/diff/commands,04-test actualresults/synthetic screenshots only,05-review issues/corrections,central logs/approvals; no secrets/private payload |
| Suggested commit | test(frontend): verify core workflows and integration boundaries; no automaticcommit/push |
| Completion gate | Own AC-FR/DOD/FET and tests applicablepass; UIlabels/states/security correct; no backend redesign/scopeexpansion unreviewed |


## Dependency/critical-path view

```mermaid
flowchart TD
  BE[Complete tested documented backend gate] --> A[FE001 foundation]
  A --> B[FE002 routes]
  B --> C[FE003 auth]
  C --> D[FE004 landing nav]
  D --> E[FE005 GitHub]
  E --> F[FE006 drafts evidence]
  F --> G[FE007 consent]
  G --> H[FE008 execution]
  H --> I[FE009 findings]
  I --> J[FE010 source fixes]
  J --> K[FE011 verification]
  F --> L[FE012 comparison]
  I --> L
  K --> M[FE013 history]
  K --> N[FE014 demo]
  L --> O[FE015 accessible responsive review]
  M --> O
  N --> O
  O --> P[FE016 integration]
  P --> Q[Lifecycle Test and Review]
```

Graph is principal dependency view, per-task list authoritative. Static demo backend already serves fixture before frontend starts; a basic public shell can link it, but final walkthrough reuses validated read-only result components. If time risk requires reordering UI tasks, preserve BE-GATE and all approved safety/scope; no unilateral Must reduction or fake “done”.

## Frontend completion gate

All12page states/access rules and appropriate42API workflows verified against stable backend, no unapproved endpoint assumed. Lint/type/productionbuild and approved unit/component/E2E tests pass; authrestore/refresh/logout/epoch, exactpreview/expiry/consent/retry, role/owner/deletion/source restrictions, deterministic comparison and static isolation prove expected behavior. Manual keyboard/screenreader/responsive/theme/zoom checks recorded; generatedtests unrun/user-reported resolution labels persist. No private browser persistence/unsafeHTML/log/clipboard/token leak; no critical defect, setup/user docs updated, full-stack integration proof separates mocked/live. Source/contract mismatch returns to owned backend fix/review and reruns relevant gate, not adhocfrontend bypass.

Stage3 completion is implementation evidence, not Stage4/5/7 release certification. Production hosting/rules/serviceaccounts/providerdata suitability and actual authorized live checks remain explicit lifecycle gates. No frontend code/test config created in Plan.
