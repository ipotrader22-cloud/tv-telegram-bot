# SMIO Windows readiness — November 30, 2026

Handbook update required: YES. This is a dated operational record, not a new
trading policy or permission to replay historical instructions. Verification
below was performed during the evening maintenance session, approximately
19:14–19:28 America/New_York.

## Scope and authority

The owner authorized merging/deploying the two reliability patches, installing
the selected EOD patch locally after reconciliation, and restoring the existing
ngrok tunnel to port 8000. The owner explicitly chose to keep NOW, BA, NUE and
WMT excluded from published history. No new broker orders were submitted during
this evening maintenance. The separate morning WMT paper close had already
completed. Unrelated broker orders were preserved.

Execution remains TradingView -> Render -> local bridge -> TWS fill confirmation
-> Render callback -> Telegram / Sheets / dashboard. No submitted order or
already-flat observation was used as a substitute for execution evidence.

## Installed source and evidence

- Canonical repository: `ipotrader22-cloud/tv-telegram-bot`.
- PR #436 merged as `fbfa3e8052aac3690b1e46b7515503ba4bfef8e5`.
- PR #437 merged as `51dd28e55dbf475976b84c16360fc0c1bee5596b`;
  reviewed feature head `6b39bbe917571d6eb2e0154aa3ee4ff94c465f15`.
- Before this documentation update, the website service tracked `main`, used
  normal `npm start`, and deployment `dep-dc5n138473hc73auucp0` was LIVE at
  that exact merged commit. The website has a persistent disk; normal rollout
  can interrupt service and must follow its safe deployment window.
- Installed `C:\ib_bridge\smio_demo_adapter.py` SHA256:
  `6e696072b54343431619fc945c916e4ad0c9bfa0e9d75d9401b3909fdf05466a`.
- Prior adapter SHA256:
  `dd0e8ab171d3331473df510f13d6b9a8cdf73bab20e7d02f18b0a1f137387e00`.
- Private installation backup: `C:\ib_bridge\backups\pr437-install-20261130-191459`.
  Installation changed only the adapter; journal/outbox state was checked
  byte-for-byte at this boundary. The other twelve Python dependency sources
  matched the reviewed source after BOM/newline normalization. All thirteen
  compiled with the installed interpreter. The entry/core bytes were unchanged.

The earlier patch's regression evidence is in
[the EOD report](EOD_SCHEDULER_RELIABILITY_2026-11-28.md). The local rollout did
not repeat fake-broker acceptance as real broker execution. The patch evaluates
unchanged EOD gates before inbox/reconciliation, prevents overlapping maintenance
passes and exposes phase durations. It does not remove broker locks or evidence
gates. Already-running work can still delay a later EOD pass.

PR #435 and the frozen Downloads installation package were not applied. No
`.env`, strategy, sizing, risk, session, EOD time, dependency or account setting
was changed. Prime's observed 15:55 configuration was preserved.

## Historical reconciliation and publication decision

Broker executions were matched to exact setup account, order identity/reference,
execution IDs and quantities. Current paper-account positions and all-open-order
queries confirmed no stock exposure or working stock orders before mutation and
again after startup. Loading TWS Trade History's Last 7 Days view made older
executions available to a subsequent API execution query in this session. That
observation is not a guarantee of history coverage on every future connection;
missing history must continue to block unsupported reconciliation.

The exact entry/exit quantities, execution prices and gross P&L remain in the
private reconciliation evidence. WMT executions confirmed the November 30
07:42:45 ET close; its target cancellation was independently present in broker
completed-order evidence. NUE reconciliation used its actual partial entry
fill, not the requested quantity. None of this evidence creates published
ledger inclusion or a model-portfolio event.

Private raw evidence is retained at
`C:\ib_bridge\backups\readiness-20261130-1918-broker-evidence.json` (use its
internal capture timestamp, not the filename, as time evidence), alongside
the private TWS history exports. Account identifiers and raw payloads stay local.

At 19:20 ET, a fresh broker check preceded the narrowly scoped disposition:

- The four exact setup records remain in `smio_demo_journal.json`, with state
  `CLOSED`, result `VERIFIED_BROKER_CLOSE_OWNER_EXCLUDED`, previous-state details,
  execution IDs, evidence hash and the owner's exclusion instruction.
- The two matching active BA/NUE outbox entries remain in
  `vixale_render_outbox.json`, with quarantine reason
  `OWNER_EXCLUDED_VERIFIED_HISTORICAL_CLOSE_20261130` and linked reconciliation
  identity. The three existing historical quarantines are unchanged.
- All original fills, order identities, payloads, events and receipt history
  were preserved. No callbacks were manufactured or replayed. No successful
  publication/delivery marker was invented. No Sheets or Telegram writes were
  performed for these exclusions.

Private pre-disposition backup and proof:
`C:\ib_bridge\backups\owner-excluded-reconciliation-20261130-192058`.
The two previously active retries are intentionally excluded, not successfully
delivered. A later change to this decision requires a separately reviewed
publication reconciliation, never deletion of the historical records.

## Runtime and schedule verification

- Restarted bridge: connected; configured simulated account identity matched
  exactly; futures disabled; zero stock positions and working stock orders.
- `/ib/smio-demo-status`: ready, EOD enabled, maintenance task running,
  advancing timestamps/durations, no unresolved closes; all 381 existing inbox
  receipts remained HANDLED. EOD result `outside_scan_window` is expected at
  this evening time and does not certify an EOD flatten.
- `/ib/render-outbox`: five retained entries, all quarantined, zero active
  retries. The root response's `render_outbox_pending` was 5 because it counts
  retained records, including quarantines; inspect individual quarantine flags
  rather than interpreting that aggregate as five active retries.
- Local ngrok inspection matched the approved existing HTTPS hostname and
  `http://localhost:8000`. Public HTTPS root returned success, connected bridge
  state and matching selected identity markers. No mutating endpoints were
  called to test the route.
- Existing `VIXALE ngrok Watchdog` was restored after coordinating the tunnel
  restart. Its initial immediate restart exited; a subsequent start after the
  old process exited remained Running and produced a fresh healthy sample:
  `ready=true`, `local_ready=true`, `external_ready=true`, `tunnel=ready`, no
  recovery guard. No watchdog code/configuration or task definition changed.
- Existing `Vixale OppositeFlip Stack` is enabled, next run December 1, 2026
  08:00 ET. Last November 30 scheduled run returned 0. Its interactive task
  does not wake the computer or run a missed schedule automatically and requires
  AC power. Keep the computer awake, plugged in and the Windows user logged in.

The watchdog provides local probes and bounded guarded ngrok recovery; it does
not restart TWS/bridge, certify full broker-order coverage, or replay requests.
Its current logs report Telegram notifications unconfigured. File logging and
health sampling are verified; remote incident notification delivery is not.
Public GET health from this Windows host does not prove Render forwarded a
valid trading alert. The owner reported TradingView alerts re-enabled; this
session did not independently inspect every alert. No synthetic trading signal
was sent. Natural post-rollout entry/fill/publication and the next EOD session
remain unverified. No future Codex monitoring is claimed.

## Rollback

For adapter regression, establish another verified safe maintenance boundary,
stop only the bridge under control, restore only the prior adapter from the
installation backup, compile and restart with the original environment, then
repeat broker/runtime verification. Preserve all current journals, receipts,
outbox records, owner exclusions and subsequent fills. Do not restore old state
files merely because they exist in a backup, and do not re-enable the excluded
callbacks. Keep the original environment/configuration and unrelated processes.

Repository code rollback uses a narrow revert PR and verified normal deployment.
This documentation update itself can be reverted without touching runtime or
financial state. GitHub/Render rollback never installs Windows files. Do not
stop a healthy public execution tunnel or alter its watchdog as incidental
documentation rollback.
