# Sheets callback reliability — PR-only candidate, November 28, 2026

Handbook update required: YES. Base: `6085cf1e4008a5d90fd786c429708216cd90db0b`.
Production was read-only verified on Render `srv-d86vh7j7uimc73ao479g`, LIVE
`f60aad15e07dd1cbd26542ef497033b5ab728cba` / `dep-dc2ff5h5efls73blk6s0`.
Main adds documentation only. Service still uses main, commit auto-deploy,
`npm install` / `npm start`, one instance, existing `/var/data` disk.
No merge, deploy, service restart, workbook write or actual broker action is
authorized by this task. Source and fixture acceptance are not production acceptance.

## Findings and implementation

Issue #351 records 13 callback publication errors during October 29 read quota
exhaustion. Twelve reconciled SMIO closes do not prove universal recovery.
This patch does not replay those callbacks or certify the current production backlog.

`processLedger` serializes ledger mutations, but each callback still performs
its own reads. Standard close admission reads Open Positions, Trades, Closed
Trades and Trade Metadata. The same four reads were repeated by completion
verification, up to 20 times at 250 ms intervals. Only metadata and, for legacy
rows lacking `closed_trade_written`, Closed Trades are needed at that stage.
Trade Metadata sheet initialization is already single-flight, but its row reads
and strict-row/grid/delete lookups are fresh API calls.

The new `readPublicationSheets` combines the existing related reads into one
`values.batchGet` for standard close, Edge/SMIO entry and Edge/external exit
state. It keeps range widths, formatted-value defaults and identity parsing.
It rejects failed/partial responses and a different workbook identity; a valid
empty range is distinct from a missing response. Minimal injected clients that
lack batchGet retain get compatibility; failed batchGet never falls back.
Standard completion reads only metadata, plus legacy Closed Trades when needed.
The existing durable closed-written marker remains the acknowledged-write proof.

There is **no cache**, TTL, cached row number, stale fallback, global authorization
cache or mutation-snapshot reuse. Every call re-reads the relevant state.
Existing ledger/Pending serializers, strict row selection, grid growth,
metadata upserts and write order are unchanged. Batch reads are not a distributed
transaction or protection against arbitrary external workbook edits between
read and write. Do not run competing financial writers against this ledger.

A new fixture also reproduced concurrent identical standard close callbacks
sending Telegram twice: ledger serialization ended before Telegram/markers.
The existing lifecycle in-flight promise pattern now covers standard closes,
keyed by a canonical JSON hash of workbook, setup, event, delivery ID and request
body (property order does not create another claim).
Identical concurrent requests await the same success/failure; the claim is
removed in finally. Persistent metadata still owns completed deduplication
and restart recovery. This is not process-local replacement of idempotency.

## Read amplification and ownership map

| Phase | Reads / freshness requirement |
| --- | --- |
| Entry state and completion | Open A:L + Trades A:K: two gets become one fresh batch each invocation |
| Standard close admission | Open/Trades/Closed A:V + Metadata A:Y: four gets become one batch |
| Standard completion | Four gets/pass become Metadata A:Y; legacy Closed A:V only if marker absent |
| Edge/external exit state | Open A:L, Trades A:K, Closed A:L, Metadata A:Y: four gets become one batch |
| Strict writes, row deletion, metadata upsert | Existing fresh row scans and grid/tab metadata reads retained |
| Webhook Inbox | Separate disk-first TradingView admission, persistent queue, minimum 15-second single-flight poll and existing 60-second–5-minute jittered cooldown retained |
| Callback failures | Synchronous callback remains 503 on incomplete publication; bridge outbox retains exact payload, per-item backoff and bounded delivery concurrency |
| Dashboard/background | Existing four-sheet dashboard read and read-only preloads compete on their configured client; unchanged by this patch |

`getSheetsClient` constructs googleapis v144 clients; lockfile pins gaxios 6.7.1.
This patch adds no retry loop and does not modify SDK retry defaults. Inbox's
explicit retry-disabled reads remain separate. SDK retries, bridge retries and
other services can still amplify quota load. Live service-account values were
not read, so cross-service quota identity sharing is UNVERIFIED. The one-instance
website setting does not prove that no other service uses that Google principal.

Google documents one quota request per batch and response ranges in requested
order: [batchGet](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/batchGet),
[usage limits](https://developers.google.com/workspace/sheets/api/limits).

## Reproducible measurements

`node tests/test_publication_read_reliability.js` uses actual handlers and fake
Sheets/Telegram. Baseline is the exact base app loaded with `VECO_APP_SOURCE`;
`VECO_EXPECT_BASELINE_RACE=1` records the known baseline extra Telegram attempt.
All performance scenarios use the same inputs and a logical service clock charging
10 ms per API operation. Latencies below are simulated service-work completion
times, not network benchmarks, real broker execution or live SLA claims.
No quota is enforced in this table; 60-second maxima equal total reads here.

| Close callbacks | Reads before → after | Writes both | Median logical ms before → after | p95 logical ms before → after |
| --- | --- | --- | --- | --- |
| 1, cold metadata | 20 → 14 | 10 | 300 → 240 | 300 → 240 |
| 12 | 228 → 156 | 108 | 2040 → 1570 | 3360 → 2640 |
| 25 | 475 → 325 | 225 | 3720 → 2890 | 6800 → 5310 |
| 50 | 950 → 650 | 450 | 7360 → 5750 | 13520 → 10590 |
| 12 mixed Prime/SMIO | 228 → 156 | 108 | 2040 → 1570 | 3360 → 2640 |

Warm standard closes use 19 → 13 reads/callback (31.6% reduction). All listed
callbacks complete with zero retries, incomplete callbacks, duplicate ledger
records, duplicate Telegram attempts or remaining backlog. Separate fault tests
inject three failed read attempts at each of 429, 500, 503 and timeout, then
simulate expiry of the external retry delay and verify successful recovery.
Those tests do not measure gaxios timing or enforce a global quota governor.
Large bursts still exceed default quota: reduced amplification is not elimination
of rate limits. No throughput cap or new latency guarantee is introduced.

## Verification and limits

New tests cover single entry/target/stop/EOD, burst sizes 12/25/50, mixed Prime/SMIO,
completed/concurrent duplicates, restart with persisted rows, repeated read errors,
partial publication, lost Trades/Closed write responses, pre-send Telegram failure,
exit before entry, fresh post-insert/delete snapshots, separate clients, wrong
workbook and incomplete batches. Baseline concurrent standard duplicate sends
one extra Telegram; patched sends none. A failure after Telegram accepts but
before its durable marker can still cause an ambiguous resend. Exactly-once
Telegram delivery is not guaranteed by this protocol.

Executed focused regressions: broker EOD idempotency, SMIO demo Render transport,
SMIO dashboard identity, strict grid capacity, webhook fast ACK/cooldown/recovery,
Edge pending EOD cleanup/lifecycle and SMIO gate. `node --check app.js` and
`git diff --check` pass. Full Edge integration has the same pre-existing
`dashboard never renders canonical Edge setup_id` assertion at line 375 on base
and candidate; later cases in that monolithic suite are NOT RUN by that command.
Do not report it as a full pass. CI runs its existing baseline-comparison gate
and the new publication fixture at the exact PR head.

No schema, payload, fill price/quantity, strategy classifier, Pine, account,
session, stop/target, Swing/Engine 2, Options, authentication or activation change.
Unconfirmed input stays behind existing execution-evidence gates. Public history
and immutable markers are not reset. Frozen Monday artifacts remain external
read-only inputs; see companion EOD report for fingerprints.

Combined offline verification also passed: twelve entry/exit payloads generated
by the patched Python fake-broker scheduler (with normal Render forwarding
markers) entered these real Render handlers. Injected read failure returned 503;
restart and retry completed twelve closes with no duplicate ledger/Telegram.
Set `VECO_CALLBACK_FIXTURE_OUTPUT` when running the Python scheduler test, then
`VECO_BRIDGE_CALLBACK_FIXTURE` to that synthetic JSON when running the JS test.

## Controlled rollout and rollback

Stop at this PR. After separate approval and after protecting the November 30
package, first deploy this Sheets patch in the documented safe signal-free window.
Capture known-good SHA/configuration, exact candidate CI, workbook/outbox backlog
and metadata integrity without resetting anything. Verify exact Render SHA LIVE,
startup logs and natural callback execution-to-ledger-to-Telegram/dashboard
evidence across strategies, including quota errors and backlog drainage.
Only then separately consider the Windows scheduler rollout. The overlapping
unmerged `fix/close-publication-read-amplification-20261128` branch contains a
subset of this completion-read optimization; reconcile it before merging either.

Rollback: narrow revert PR and normal verified Render deploy; preserve all ledger,
metadata, ingress spool and bridge outbox state. No data/config rollback is needed.
The older code remains data-compatible but restores the read amplification and
concurrent-publication risk. Never replay a broker order to repair publication.
