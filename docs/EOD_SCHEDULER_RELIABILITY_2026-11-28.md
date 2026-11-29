# EOD scheduler reliability — November 28, 2026

## Subsequent owner authorization and deployment hold

After the PR-only deliverable, the owner instructed "merge and deploy" for
PRs #436/#437. PR #437 is the selected scheduler implementation; leave the
overlapping PR #435 unmerged rather than combining competing diagnostics.
Both handbook additions are preserved when incorporating merged PR #436.

Read-only Windows preflight at 19:20 ET found a connected simulated account,
one stock position and one SMIO-owned working target in the client-local order
view, two unresolved CLOSE_PENDING records with
`bridge_process_changed_after_signal` coverage blockers, and five outbox records:
three historical quarantines and two active publication retries. This is not an
all-client order audit or proof that any pending publication completed.
The current installed Prime forced-EOD configuration is 15:55, not the 15:59
default example below; all configuration remains unchanged.

Windows source replacement/restart is held because losing the current process's
execution coverage can obstruct recovery of the open position. Preserve its
working target, journals, outbox and quarantines. The necessary next gate is
genuine broker/history/publication reconciliation and a verified safe restart
boundary; this authorization does not permit flattening, cancellation, fabricated
fills or clearing state to obtain that gate. The frozen Monday artifacts remain
unchanged. The sections below retain the original PR-preparation evidence.

Handbook update required: YES. Base `6085cf1e4008a5d90fd786c429708216cd90db0b`.
This task stops before merge, deployment, Windows installation or restart.
No actual broker submit/cancel/replace/close, journal reset or financial write
was used for testing. The November 30 frozen package is not modified.

## Root cause and narrow change

The effective entrypoint installs SMI forward adapter, SMI runtime safety,
Render callback compatibility, quote reconnect, SMIO gate and SMIO demo adapter,
in that order, and returns the patched core. The final SMIO adapter owns a
single background loop: await maintenance, then sleep two seconds. Its maintenance
ran process_inbox → reconcile → eod_failsafe_pass. Slow earlier phases delay
eligible EOD evaluation in the same pass. This is reproduced in deterministic
fixtures; it is not proof of the original cause of any historical missed trade.

The existing pass now runs eod_failsafe_pass → process_inbox → reconcile.
A no-await event-loop claim skips overlapping maintenance invocations; finally
releases it on success, error or cancellation. No new scheduler, broker task,
connection or fire-and-forget operation is added. Phase exceptions remain
isolated. Existing status health gains monotonic phase/pass durations in ms
and an overlap-skipped counter; these are in-memory diagnostics, not persisted
broker state or proof of fill. No unbounded disk log is introduced.

All exact ownership, demo-account, IB liquidHours, execution coverage, target
cancellation, target-race, residual size, reservation, replacement-budget and
broker-flat checks remain in the same methods and locks. EOD creates no new
strategy rule: SMIO remains five minutes before the verified actual broker
session close (15:55 normal, 12:55 for a verified 13:00 session); the independent
Prime/Shrek scheduler retains configured 15:59 semantics. Edge NO_EOD_CLOSE
and queued next-session stop handling are unchanged. Unknown/holiday/session
evidence remains fail-closed; no hardcoded calendar replaces IB evidence.

## Effective runtime and remaining delays

- SMIO `handle`, recovery and reconciliation own the routing lock then core
  `ib_lock`. EOD obtains fresh broker session evidence and enters those existing
  methods. The scheduler guard is not a replacement for these locks.
- Core Prime forced-EOD and managed-target reconciliation have their own awaited
  loops using the shared broker lock. They are not moved into the SMIO loop.
- Quote reconnect wraps only subscription recovery. Slow quote/broker work may
  still contend for the shared lock/event loop; this patch does not interrupt it.
- SMIO enqueue saves the exact callback before durable outbox handoff. The
  separate outbox loop bounds concurrent attempts and owns backoff/restart
  delivery. The final forward wrapper uses a thread for SMIO HTTP calls.
  Pending entry delivery delays exit publication, but not authorized residual
  close recovery. Network failure is not permission to infer a fill.
- Core target/Prime publication may retain existing lock-held callback work.
  Moving that boundary is not included: required broker evidence must remain
  protected. No safety timeout cancels an ambiguous broker mutation.
- EOD becoming eligible during an already-running maintenance phase still waits
  for that phase and the next poll. Cross-pass starvation and OS/event-loop stalls
  are not eliminated. Phase duration diagnostics expose this limit; no guaranteed
  evaluation deadline or faster real broker execution is claimed.

PR #435 (`fix/smio-eod-observability-20261128`, observed `f78fdb4`) independently
changes the same phase order and adds persistent diagnostics. It was left intact.
This candidate adds overlap/cancellation handling and broader regressions with
in-memory diagnostics. Reconcile the overlap before selecting/merging a release;
do not blindly merge both adapter edits or overwrite either handbook entry.

## Windows source and frozen package evidence

Read-only inspection identified the existing bridge process tree rooted in the
installed venv Python, started at 08:00 ET on November 28. Its entrypoint is
`C:\ib_bridge\ib_bridge.py`, with a uvicorn child/reloader tree. Startup is the
existing `Vixale OppositeFlip Stack` task and `Vixale_AutoStart_v3.ps1`; the
launcher sets SMIO EOD enabled before starting the bridge. It is a full-stack
launcher, not a safe bridge-only rollout command. It was not executed.

Installed interpreter metadata: Python 3.12.10, ib-async 2.1.0, FastAPI 0.136.3,
uvicorn 0.49.0, requests 2.34.2, python-dotenv 1.2.2; ib-insync is absent.
No dependencies were changed. CI uses its repository-specified Python 3.11.
No environment values, account identifiers or journal contents are published.

All thirteen installed Python dependencies found in Git match the baseline
after BOM/CRLF normalization. Entry/core, SMI adapters, callback compatibility and
quote adapter match byte-for-byte. SMIO source raw hashes differ only by text
encoding/newlines. This is disk-source evidence, not proof that every in-memory
module was loaded from those exact bytes. No local customization was overwritten.

Baseline entrypoint SHA256:
`1b411d6fb8a3eba2bd5c25a730580091a54f1f7cc918a540bcead353020aee5b`.
Baseline core SHA256:
`a43fd05081dc7998f82bc92149332391f2260164c4020e398df3b240dfa3ba5d`.
Installed SMIO adapter SHA256:
`dd0e8ab171d3331473df510f13d6b9a8cdf73bab20e7d02f18b0a1f137387e00`.

Original Downloads artifacts inspected read-only:

| File | SHA256 |
| --- | --- |
| SMIO-Monday-Restart.zip | `6d711b4b0925f0fdf0fc427548fa6a7f402ebcf4ad574b2f3d274425bbb6d53d` |
| Apply-SMIO-Monday.ps1 | `1680e802149a1bef59282ee811d059f0a6478e6b12dad3f7d69bc8bf52330177` |
| Stage-SMIO-Monday.ps1 | `6876297e9a645e81b48e2c9849f28c7a2d60b6b35874cd25cdf6418febf3649b` |
| Verify-SMIO-Monday.ps1 | `e10576e33473dab9b1abba0ea46b180b0eb5b7349873c18aafbd1f60269973c3` |
| prepare_smio_monday.py | `dbbffc1ace17c6b37859d7b0279964367aa62a4f51db9d1ebbd6a47e740975f9` |

`tests/inspect_reliability_sources.cjs` reproduces source/package hashes without
opening environment files or journals. Pass installed directory, original ZIP,
and optionally an unchanged baseline bridge source directory. No replacement
package is generated. These fingerprints cover accessible artifacts, not unknown
copies elsewhere or TradingView's private alert snapshots.

## Regression and measurement evidence

The existing 104-test SMIO suite passed after the sequencing change. Five new
tests cover deterministic phase timing, overlapping/cancelled passes, EOD failure
isolation, twelve actual fake-broker positions with slow inbox and entry-outbox
backlog, and shared broker-lock contention. The twelve-symbol fixture submits
exactly twelve owned close orders, zero duplicates; all fake positions become
flat before slow inbox completion. Twelve entry callbacks remain pending during
the simulated publication outage; after fixture ACKs, twelve broker-confirmed
exits enter the outbox. This deliberately does not equate broker-flat with delivery.

In an identical deterministic phase-cost fixture, inbox costs 30 simulated
seconds, reconciliation 20, EOD 12. Baseline eligibility-to-evaluation delay is
50 seconds; patched delay is zero; complete pass duration stays 62 seconds.
The improvement is ordering only. No broker API request is removed and all
existing evidence collection is retained. Simulated phase costs are not live
timings or independent measurements of TWS execution.

The existing 143-test Edge, Prime watchdog/safety, SMI forward and quote reconnect
suite passed. SMIO existing tests cover actual fake-broker cancellation races,
partial fills, stale quantities, disconnect/timeouts, incomplete history,
uncertain/rejected/ambiguous closes, restart/reservation stages, concurrent
TradingView exits, duplicates, foreign ownership/account, holiday/early-close
and publication outage. Outbox tests preserve backoff and restart ownership.
No destructive hosted DB/workbook integration tests are involved.

Final combined verification passed: the twelve fake-broker entry/exit callbacks
were fed to the companion patched Render handlers, including a 429 failure,
process-local restart, retry and duplicates. Twelve exact closes and no duplicate
ledger/Telegram attempts were observed. Use `VECO_CALLBACK_FIXTURE_OUTPUT` for
the Python test's optional synthetic JSON export and `VECO_BRIDGE_CALLBACK_FIXTURE`
for the companion JS fixture. Compilation plus package and standalone adapter
imports passed without loading the actual running core or connecting to TWS.

The new timing test measures within-pass scheduling; lock wait and genuine broker
completion latency remain UNVERIFIED in production. Slow external publication
and quote reconnect are covered by their existing isolated suites and shared-lock
tests, not by deliberate live service disruption. No claim of exhaustive
cross-product interleavings or production readiness is made.

## Controlled rollout and rollback

1. Keep both reliability PRs unmerged for this task. Preserve the frozen package.
2. After separate authorization, independently verify and roll out Sheets first:
   exact-head CI, safe disk-backed Render window, exact live commit, startup logs,
   natural callback ledger/Telegram/dashboard consistency and backlog recovery.
3. Resolve overlapping PR #435 and compare the actual current installed source
   again. Verify account/session, open orders, positions, reservations and outbox
   privately; choose a safe bridge-only maintenance window.
4. Back up the exact installed adapter and state privately while stopped; apply
   only the reviewed adapter delta preserving all local customizations and the
   original environment. Existing generic deployment scripts have dependency
   lists that must be reviewed against the actual imports before use.
5. Compile/import the reviewed dependency set, control the actual worker/reloader
   tree, restart only the bridge, and verify source hashes, readiness, advancing
   phase durations, IB session/ownership and naturally triggered paper EOD evidence.
   GitHub/Render never install Windows source. Do not restart TWS or recreate alerts.

Rollback uses a narrow revert PR plus a separate controlled Windows code-only
restore of the backed-up adapter. Preserve every later journal, receipt, outbox,
reservation and fill; never restore stale broker state. The old code can read the
unchanged persistent schema but restores the scheduling delay. No strategy,
configuration, package, ledger or broker data rollback is required.
