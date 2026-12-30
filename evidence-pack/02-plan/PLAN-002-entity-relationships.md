# PLAN-002 — Entity relationships

Stage 2 — Plan. Actual collection names and reference fields match [schemas](PLAN-002-collection-schemas.md). Diagram/table are proposed design, not created MongoDB collections. ownerId always means authenticated users._id; a repository's GitHub ownership is different from the BugPilot resource owner.

## Actual collections ER diagram
```mermaid
erDiagram
  users ||--o{ auth_sessions : owns
  users ||--o| github_connections : links
  users ||--o{ connected_repositories : selects
  users ||--o{ investigations : owns
  users ||--o{ investigation_runs : owns
  users ||--o{ evidence : owns
  users ||--o{ verification_records : records
  github_connections ||--o{ connected_repositories : authorizes
  connected_repositories o|--o{ investigations : optional_context
  investigations ||--o{ investigation_runs : attempts
  investigations ||--o{ evidence : contains
  investigations ||--o{ verification_records : checked_by
  investigation_runs o|--o{ verification_records : optionally_targets
  users {
    ObjectId _id PK
    string emailNormalized UK
  }
  auth_sessions {
    ObjectId _id PK
    ObjectId ownerId FK
    string refreshHash UK
    date purgeAt
  }
  github_connections {
    ObjectId _id PK
    ObjectId ownerId FK,UK
    string githubUserId
  }
  connected_repositories {
    ObjectId _id PK
    ObjectId ownerId FK
    ObjectId connectionId FK
    string githubRepoId
    string installationId
  }
  investigations {
    ObjectId _id PK
    ObjectId ownerId FK
    ObjectId repositorySnapshot_repositoryId FK
    ObjectId currentRunId FK
    ObjectId latestAnalysisRunId FK
    ObjectId resolvedVerificationId FK
  }
  investigation_runs {
    ObjectId _id PK
    ObjectId ownerId FK
    ObjectId investigationId FK
    int attemptNumber
    boolean active
  }
  evidence {
    ObjectId _id PK
    ObjectId ownerId FK
    ObjectId investigationId FK
  }
  verification_records {
    ObjectId _id PK
    ObjectId ownerId FK
    ObjectId investigationId FK
    ObjectId runId FK
    ObjectId supersedesId FK
  }
  execution_controls {
    string _id PK
    int activeRunCount
    int dispatchReservations
  }
```

FK labels are logical references checked by application transactions, **not database-enforced foreign keys**. Flattened repositorySnapshot_repositoryId in diagram means nested repositorySnapshot.repositoryId, not another stored field. Omitted pointer/embedded references are detailed below. execution_controls is intentionally disconnected in ER: transactions coordinate budgets, no fictitious user FK or job queue.

## Relationships, ownership and deletion
| Source field/entity | Target | Cardinality / required | Embed/reference | Ownership and consistency | Deletion behavior |
| --- | --- | --- | --- | --- | --- |
| auth_sessions.ownerId | users | Each session exactly 1; account 0..many capped active | Ref | Immutable owner, active account/authVersion/session validity required | Account block revokes sessions, then purge; TTL not authentication authority |
| github_connections.ownerId | users | Each link 1; account 0..1 | Ref + unique index | GitHub identity association proven server-side; user-supplied ID insufficient | Account deletion blocks then removes link/credentials |
| connection.installations[] | Verified GitHub installation snapshots | Link 0..20 proposed; each item 1 installation ID | Embedded bounded snapshot | Unique installationId within owner link; current access not guaranteed by snapshot | Disconnect/revoke blocks all dependent reads and purges credentials/source as policy requires |
| connected_repositories.ownerId/connectionId | users / github_connections | Repo exactly 1 of each; link 0..20 proposed | Refs | Both owners equal, installation present/authorized; stable GitHub ID unique per owner | Disconnect retains bounded safe metadata/history links until policy purge, never permits cached private source |
| investigation.repositorySnapshot.repositoryId | connected_repositories | Case 0..1 selected repo; repo 0..many cases | Ref + bounded version snapshot | Same owner/link, branch+commit and access epochs captured | Repo unavailability leaves case draft/history with access-limited source; do not cascade-delete own user notes automatically |
| investigation_runs.investigationId/ownerId | investigations / users | Each run 1 case+owner; case 0..many bounded/retained | Refs | Owner copied for queries; verify equals parent in transaction; immutable parent | Case deletion stops publication, purges run content/results then metadata per dedupe window |
| case.currentRunId/latestRunId/latestAnalysisRunId | investigation_runs | Each pointer 0..1; many attempts independent | Singular refs | Same owner/case; current only active; latest result usable only if content/context/access valid | Clear/update pointers before purging referenced payload/record; missing pointer fails closed |
| run.inputSnapshot.evidenceRefs[].evidenceId | evidence | 0..10 per captured input | Bounded refs/version/checksum | Same owner/case, available at capture; no duplicate payload text | Evidence removal invalidates/scrubs all dependent result/input copies; dangling historical ID is unavailable, not permission |
| run.sourceFiles[] | Captured source windows | 0..20 per run | Embedded bounded | Commit equals run, paths/lines/checksum capture actual text; immutable unless privacy-purged | Purge with run or source access policy, no public preview URL |
| run.clarifications[] | Question/answer interactions | 0..3 proposed per attempt | Embedded bounded | Question server accepted, owner answer/skip once; next run uses changed case version | Purge all text when case/dependent source/evidence policy requires |
| run.result | Validated analysis output | Run 0..1 | Embedded | Same context; no raw reasoning/prompts, model cannot decide verified | Purge with run; do not leave copied patches/tests after evidence deletion |
| result.findings/fixes/tests | Local output items | 0..5 findings, 0..5 fixes, 0..10 tests | Embedded | Local ObjectId item refs only; fix/test references must resolve inside run | Shared result lifecycle, no separate graph/fix/test cascade subsystem |
| evidence.ownerId/investigationId | users / investigations | Each evidence 1 parent/owner; case <=10 live proposed | Refs | Parent owner equality; content/version/checksum immutable, replacement creates new item | Block first; decrement counters once, scrub dependents and hard-delete content |
| evidence.supersedesId | Older same-case evidence | 0..1 prior | Ref | Immutable historical pointer, not an active blob retain requirement | Old item may be purged; UI labels original unavailable |
| comparison.expectedEvidenceId/actualEvidenceId | Text evidence JSON inputs | Exactly 2 role refs if comparison saved; no ref to comparison variant | Bounded refs | Same owner/case; input checksum matches; may be identical input by explicit user choice | Remove either input -> comparison unavailable/purged; no hidden copied payloads |
| verification_records.investigationId/ownerId | investigations / users | Each check 1 case/owner; case independent history | Refs | Owner and recordedBy equal parent owner; append-only correction | Case deletion purges notes/support/ref graph; active resolution invalidated first |
| verification_records.runId + local item IDs | investigation_runs and embedded output IDs | Run 0..1; <=5 finding/fix and <=10 test refs | Run ref + bounded local item refs | Same owner/case; targeted result exists and is permitted. No arbitrary cross-run local IDs | Removed result makes targets unavailable; record no longer qualifies; text may require scrub |
| verification.supportEvidenceIds | evidence | 0..10 | Bounded refs | Same parent/owner/live for qualification; not-run can have none | Removal makes verification historical/incomplete, reopens if relevant; purge copied excerpts |
| case.resolvedVerificationId | verification_records | 0..1; mandatory iff status=resolved | Singular ref | Current complete supported pass, no known relevant failure and explicit owner action | Failure/supersession/context/delete unlinks and reopens transactionally |
| verification.supersedesId | Prior same-case check | 0..1 predecessor; 0..1 successor | Ref with partial unique index | Older record, no cycles/forks, original preserved until privacy purge | Correction invalidates prior resolution; no silent overwrite |
| execution_controls and users.analysisUsage | Active runs and dispatch reservations | One global record and one rolling bucket per user | Counters, not growing reference arrays | Transactionally update with run.active/dispatch; no client writes | Release active slot once; unknown sent reservations not refunded; windows roll without erasing active work |

## Conceptual entities without collections
Workspace = ownership-scoped views. Root cause assurance/test execution/fix verification = computed from user-reported checks, not model confidence. Dashboard/search = bounded own-case queries. Guest sample = static immutable authored fixture with no real owner FK; transient viewing state disappears with browser session. Upload storage = deferred extension, not an implied public files collection. No graph database.

## Snapshot versus identity
Stable external GitHub IDs are decimal strings; names/logins/branches are mutable labels. The analyzed commit is fixed in run/case snapshot; a user's tested fix commit may be a different later commit recorded in verification.changeContext/testedCommitSha. Qualification links to basedOnContextVersion, not an invalid rule that fixed code must use the buggy SHA. Changing the analysis input/repo version makes old checks historical until explicitly requalified.

Owner duplication is immutable and justified by authorization/query efficiency. Transactions establish equality at creation; update validators reject reparenting. Every lookup still checks actor, parent availability and external source authorization; a corrupt child owner never grants access. No automatic populate/lookup may join solely on supplied child ID or serialize private fields.
