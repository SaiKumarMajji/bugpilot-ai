# PLAN-002 — Retention and deletion strategy

Stage 2 — Plan. **All periods below are recommendations requiring approval (DBP-04/H-03), not configured values or completed cleanup.** Missing approved retention/allowed-data policy blocks real sensitive-data ingestion; it must not silently mean indefinite retention. No database/files deleted during this task.

## Storage and retention matrix
| Data | Proposed retention / trigger | Access and deletion behavior | Open policy / risk |
| --- | --- | --- | --- |
| Active user account | Retain while account legitimately active; inactivity/account-erasure policy must be approved before public use | Disabled/deleting blocks session/resource authority; credentials hidden, account erase cascades | Account deletion/recovery UI not automatically MVP; R-026 |
| Auth sessions | Runtime expires/revokes immediately by date/status; proposed purge 7 days after effective end (earlier of absolute expiry/revocation) | TTL purgeAt is eventual physical cleanup, never permits expired credentials | Session lifetime/reuse audit grace DBP-03/04 |
| GitHub credential envelope | Only while authorized and needed; clear on local disconnect/revoke/account erase | Transaction removes ciphertext/authorization before success; installation tokens never persisted | Encryption/key rotation/provisioning OPEN, no plaintext fallback |
| Disconnected link/repo metadata | Minimal nonsecret identity retained <=7 days if unreferenced; if referenced by case, only until case retention ends (proposed max90d) | No cached source access; missing old link remains unavailable on reconnect, never auto-authorized | Historical identity retention trade-off requires approval |
| Live investigation | Proposed expire 30 days after meaningful user activity, with absolute 90-day cap from creation | retentionExpiresAt advances only on meaningful owned edits/checks, not polling/fences/worker timestamps. Notify via existing UI state before scheduled expiry where practical | Saved history is bounded; periods not silently adopted |
| Evidence text | Inherit case expiry or explicit removal | Immediate access/context invalidation; proposed local physical purge within24h when storage healthy | Pending purge stays blocked; no impossible outage SLA promise |
| Run source/results/fixes/test drafts/clarifications | Inherit case expiry; retain <=20 runs proposed; never prune current active or qualifying referenced result without invalidation | Privacy-trigger removal scrubs all machine-derived case text conservatively and clears current usability | A cap rejects new work pending approved cleanup; no silent history overwrite |
| Failed/interrupted run metadata | Proposed 7 days, no raw failure payload; active/unknown state reconciled first | Current pointers/check relevance detached before removal; input/source content follows privacy rule | Dedupe protection at least approved replay window, no blind provider replay |
| Verification records | Inherit case expiry, proposed max100/case; meaningful append-only history | Corrections do not overwrite observations; sensitive-content purge may reduce to unavailable metadata and reopen resolution | Outcome retained only as attributed historical metadata, not current proof |
| Purged case tombstone | Proposed 24h after confirmed content purge | Only IDs/owner/operation digests/deletion times/versions, no text/repo/output. Then explicit hard-delete sweep | Bounded dedupe only; request-age/replay-window contract deferred PLAN-003 |
| Current global/account usage counters | One current app UTC window; roll once policy permits | No usage history array; unknown sent reservations conservatively consumed; active count survives/reset reconciled separately | Not provider quota clock/actual billed usage |
| Guest fixture/view | Static versioned synthetic fixture, transient browser session only | No guest personal data collection or persistent demo sessions; tab/session state discarded | Any live guest mode needs separate inclusion/budget approval |
| Future binary evidence/temp file | Disabled baseline; no storage service enabled | If approved, bounded private locator registry and staged cleanup before exposing; no public raw URL | GridFS/durable object store/topology/limits must be approved and tested |

## Hard deletion with a short access barrier
Use transient pending/purged states for reliable cleanup, not indefinite soft deletion. Confirm destructive intent in UI, authenticate owner, then commit a short deletion transaction:
1. Verify owner/live/version and move case to pending; increment context/version, clear resolved/current usability.
2. Cancel/nonpublish active attempt and release shared active count once; owner requests cannot create new children after barrier.
3. Acknowledge deletion **pending**, not content gone. Sensitive record data remains unavailable even if cleanup fails.
4. Bounded in-process/startup maintenance purges children/derivatives in small idempotent batches outside a long transaction. No separate queue infrastructure; durable progress stays on parent.
5. Verify no owned child payload remains; replace parent with strict noncontent purged tombstone for dedupe window, then later hard-delete it. No signal of completed purge before verification.

Do not keep a live schema requiring description/text on a purged tombstone; strict discriminated live/pending versus purged branch drops content fields. Child writes/publication must touch/check same parent version so they conflict with the barrier. Cleanup that fails at any stage is retryable and blocked, never silently restored to live. A restart resumes bounded cleanup before accepting conflicting work; if a healthy-storage 24h target is missed, surface safe operational failure and escalate, no false erasure completion.

## Cascade order and resumability
| Parent/trigger | Cleanup sequence | Resume/consistency rule |
| --- | --- | --- |
| Case deletion | Barrier -> cancel active run -> evidence text/comparison artifacts -> all run input/source/result/fix/test text -> verification text/refs -> child metadata -> parent tombstone | Repeated batch starts from remaining matching owner/case records; advisory cursor is not sole authority. Only complete when actual child absence confirmed |
| Individual evidence removal | Child pending + counters/context update + cancellation/resolution invalidation -> dependent comparisons -> conservative machine-derived case run text purge -> affected check content scrub/qualification loss -> evidence hard-delete | No stale source in raw prompts/AI copies. Preserve only permitted history metadata; related check notes cannot remain a hidden copy |
| Repository disconnect/revoke | Local authorization barrier/accessEpoch change + credential envelope clear -> deny source/derived DTOs -> proposed cached source/run artifact purge within24h | User-authored draft/evidence remains only under approved policy; source-derived output stays inaccessible while purging. Actual remote revoke observation bounded by PLAN-004, not instant omniscience |
| Account erase (if approved) | Set deleting/authVersion gate + revoke sessions -> disconnect/clear GitHub secrets -> barrier/purge every owned case -> owned repo/link records -> sessions/usage -> account credentials and identity | Existing accepted jobs cannot create/republish after account/case fences. Keep account inaccessible until cascade verified; no unbounded one-transaction account purge |
| Retention expiry | Apply same case barrier/cascade as explicit delete | Do not TTL-delete parent while children survive |

Titles/problemStatement in parent are intake/user-accepted text, not cached private source/result excerpts. Generated source previews remain in gated run output; history lists cannot leak them after disconnect. Verification content for repo-linked/run-linked checks is treated source-restricted by default; current repo authorization is required for those text views. Plain user-authored case notes may remain accessible by owner under an approved policy, but may not serve as a back door to provider-cached source.

Individual removal cannot guarantee detection of every manually copied phrase in unrelated human notes. The conservative machine-derived purge and explicit dependency closure are guaranteed design obligations; complete case deletion is the route to remove all owned case content. Disclose affected analysis/check history before confirmation. No model/string scanner can promise that semantically copied secrets anywhere are found.

## Orphans and cleanup failures
Normal accepted child creation is transactional with parent/counters so orphaned accepted evidence is not expected. A bounded internal reconciler still checks missing/deleting parent links from interrupted migrations/manual corruption; quarantines access first, then purges under recorded ownership. Never reassign an orphan to a supplied user ID.

Future file support must separate upload staging from accepted metadata: only expose after validation/private reference commit. A failed metadata save leaves a privately staged object with a finite proposed staging expiry and verified cleanup; a failed physical remove retains pending metadata until object absence confirmed. No public object URLs or assumption that local hosted disk is durable. These future fields/periods are not enabled now.

Run/check references can become historical unavailable after privacy purge. Clear current pointers/reopen resolution before removing support; API view must not fetch a different owner's similarly named source or rerun AI silently to fill holes. Content-purged run/check branches retain at most identifiers, status/outcome attribution/time and safe reason for the bounded approved metadata period; no raw text/fingerprint beyond permitted dedupe window.

## TTL, backups and external systems
Only auth_sessions uses TTL in initial plan. Runtime session/date/revoke checks are immediate; delayed TTL cleanup is expected. Case/evidence/run/check cascade never relies on TTL. Tombstone/inactivity workers use named bounded queries and the same barrier, not MongoDB parent TTL.

Backup retention/encryption/restore capability is unverified. Before real private data, approve finite backup policy and deletion propagation/restore sanitization. Restore must replay deletion/access revocations and never reopen erased content; absence of such proof blocks durability/privacy claim. External AI may already have received content: local deletion cannot guarantee upstream erasure. No provider delete call or promise made without verified policy/capability. GitHub disconnect does not mean global app uninstall or deletion of the user's remote repository.

## Idempotency window and honest guarantees
A bounded tombstone prevents ordinary retries from recreating a deleted case during the approved replay window. After physical tombstone expiry, indefinite dedupe is impossible without retained keys. PLAN-003 must define request-age/window behavior and stale-operation response; this proposal does not falsely promise forever-idempotent create. No late worker/provider response may recreate a parent at any time, regardless tombstone expiry: workers may only conditionally update existing permitted run/case, never upsert.

## Policy approval
Approve periods, cap behavior, post-disconnect retention/display, account-erasure scope and source-restricted verification rules before implementation/private-data use. Stronger retention/privacy requirements may require revised limits or storage; do not silently adopt indefinite data retention or paid backup/storage. No cleanup, DB test or backup restore has been run in PLAN-002.
