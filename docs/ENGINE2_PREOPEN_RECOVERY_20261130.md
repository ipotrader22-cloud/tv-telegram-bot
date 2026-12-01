# Engine 2 preopen recovery — November 30, 2026

## Final accepted preopen state — December 1, 2026

**Today's preparation is saved and verified before the 09:30 ET freeze.**
The actual scheduled run crn-dbdknsl9fdbs73bfloi0-29935518 returned
PREOPEN_PREPARED at 08:18:47 ET. The 08:19 run and subsequent scheduled retries
revalidated the same immutable artifact successfully. The saved preparedAt is
08:18:40.898 ET, its source session November 30, and its fingerprint is
2eeb0fad37247a58b182efe5e1c77858f4266b4be390368b3250ee0b34541f19.

Working Engine 2 runtime: e361fd2605f7ec2fa7bde460c2194755ab9988e9, LIVE deploy
dep-dc7choe7bikc73c3lg4g. Command:
`timeout --signal=TERM 240s node --max-old-space-size=320 engine-v2/staging-cron.cjs`.
Schedule `* 11-15 * * 1-5` UTC; original branch and auto-deploy OFF retained.
No compute-tier increase, main/website recovery deploy or broker activation.

The READ ONLY acceptance audit validated the stored hash, real prior-state
binding, research attestation and complete membership. There are 513 reviewed
candidates and five explicit unscored exclusions from 518 stocks; the approved
five-bar IBKR archive is intact, and Google research/current-quote policy is
unchanged. Workbook authentication/metadata and enabled pipeline configuration
passed; no capability is missing and the delivery recipient matches its
existing allowlist. Recovery did not send an email.

The audit verified zero financial/state/publication/outbox rows with versions
newer than the historical-source import. Totals remain 16 clean runs, 123
events, 16 daily states, 16 clean outbox rows and 15 pipeline rows. There is no
December 1 decision yet. The later opening/10:00 decision and publication/
delivery gates are not certified in advance or manufactured by this repair.

PR #447 CI run 46653848278 at ffcb97ba09e88a335ff5664317853610f818fd61 passed
564 tests, zero failed/skipped, actual PostgreSQL 16, plus six constrained-memory
index tests. Isolated Render deploy dep-dc7cg9om7kps73duphg0 passed 87 synthetic
tests at that exact head, with no live DB/email/financial writes. The resource
fix adds a previously missing full-index durable-cache replay regression.

See the [machine-readable acceptance receipt](releases/ENGINE2_PREOPEN_RECOVERY_ACCEPTANCE_20261201.json).
These are the current results; earlier blocked/rollback/proposal statements
below are dated incident history. A rollback must preserve all financial/source/
outbox records, retain the heap budget and be revalidated. Prior compatible
57947bc has known cache/news limitations; do not call it an accepted healthy
fallback merely because it can read the data.

## December 1 at 08:05 ET — Live cached-resume memory failure

The scheduled 07:01 attempt reported NEWS_COVERAGE_INCOMPLETE; later attempts
resuming daily checkpoints were killed for using over 512 MiB, including 08:03
and 08:04. The schedule and deployed 57947bc remained correct. Fix repeated
native formatter construction in both candle-date conversion paths, serialize
cache I/O on the one lock-owning pg client, and verify full-index cache parity
and memory use. Retain the bounded news-transport retry fix and actual cutoffs.
Use the tested 320 MiB Node old-space budget within the existing 240-second
worker command; no compute tier or trading-policy change is required. Do not
declare closure until a real scheduled run saves today's preparation.

## December 1 — Backfill accepted; full-preparation news recovery

Runtime 57947bc6341c449bee52172f358b4118ec8e9f90 is LIVE on working-cron
deployment dep-dc78rllg1s2s73as6fqg. CI run 46612225292 passed 558 tests, zero
failures/skips, PostgreSQL 16, plus five constrained-memory tests. The isolated
Render validator passed 69 synthetic tests at reviewed head c078fa6e6f1a3a3ccc81f96d739c280bbff4ed6c
(deployment dep-dc78qlcipgvc73fm6ofg).

The authenticated source-only import returned IMPORTED, then ALREADY_IMPORTED
on replay, both for five bars with archive fingerprint
abbe71b18a2d73f549ccf75ace9802f0236dddf17a9e8becb47133998574cc45.
Financial-table row-version digests matched before and after; 16 clean runs,
123 events, zero December 1 preparations and zero decisions remained. A prior
full-payload hashing audit timed out before import; reconciliation verified no
archive before the bounded row-version audit/import. Avoid expanding large
historical JSON payloads merely to check that rows were untouched.

The 04:10 ET real read-only preflight returned PREOPEN_SOURCE_READY: PostgreSQL
READ_VERIFIED, all 532 symbols classified (527 sufficient / five unscored under
existing policy), five historical supplements and all ten carried-lot checks
PASS. No financial write or email occurred.

A subsequent complete, nonpersisted preparation exposed a separate Google News
transport failure for NWS. The exact failed request succeeded on an independent
retry with HTTP 200. Extend the existing preopen bounded transport/5xx retry
contract to news; preserve access/evidence rejection and real-clock guards.
Full preparation remains a separate acceptance gate from the successful source
and carried-lot preflight. Temporary diagnostic daily checkpoints are private
ephemeral files, not saved financial preparations.

## December 1 — Owner-approved five-bar historical recovery

The owner approved the one-time IBKR November 27 DAILY backfill for CAH, BDX,
CHD, AZO and MRSH. The implementation preserves Google research/current quotes,
original lots, source provenance, factor rules, portfolio sizing, the real clock
and financial/email journals. A source packet fingerprint is pinned in code;
private raw market responses are not committed. The archive is separately keyed
in the existing source cache, bound to the actual predecessor/lots, and included
in the immutable preparation fingerprint. IBKR only supplies missing historical
proofs for the approved date and scope. Targets needing positive evidence still
require the existing ordered minute scan. Runtime/test/deploy/import/preflight
acceptance remains a separate verification step and is recorded below when done.

## December 1 fresh check — daily gap cleared; historical proof still blocked

The 03:25 ET read-only working-cron preflight
`crn-dbdknsl9fdbs73bfloi0-1796113515` passed daily coverage: all 532 symbols were
classified, 527 had sufficient history, and five used the existing unscored
exclusion rules. PostgreSQL was readable; the prior date remained November 27
with ten held lots. It then blocked in CARRIED_HISTORY with
`STAGING_CARRIED_MINUTE_EVIDENCE_INCOMPLETE`.

An internal database audit verified READ ONLY transactions and the exact database
identity, then found zero December 1 preparations and decisions, 16 total clean
runs and 123 total events. The actual stored-lot history audit passed five lots
(WEC/COST/AEE/DLTR/BRO); CAH/BDX/CHD failed with
GOOGLE_HISTORICAL_OPEN_MISSING and AZO/MRSH with GOOGLE_MINUTE_COVERAGE_GAP.
The missing November 27 daily bars and minute gaps prevent a complete proof.

Read-only IBKR calls retrieved valid November 27 daily OHLCV for the five
affected US stock contracts. A concrete [one-time historical-proof recovery
proposal](ENGINE2_VERIFIED_HISTORICAL_PROOF_PROPOSAL_20261201.md) is ready for
explicit source-policy approval. No backfill or provider activation is implied
by these source-only reads, and no new financial preparation or event was made.

The temporary readiness flag is cleared. Normal configuration was verified LIVE
at `2df0ae5c474e1a9c9f10c0bd438ef21b618fc99d`, deployment
`dep-dc789ns9v7es73an313g`; normal run
`crn-dbdknsl9fdbs73bfloi0-1796113944` returned SKIPPED /
OUTSIDE_STAGING_RETRY_WINDOW, exit 0. Only documentation differs from the tested
8bba354 runtime. The corrected schedule remains saved. December 1 financial
readiness remains BLOCKED pending the historical-proof repair and later actual
preparation/opening/decision/publication/delivery evidence.

## December 1, 2026 — Schedule correction verified at 03:21 ET

Handbook update required: YES. The already authorized working-cron Schedule
correction is now saved and independently verified as `* 11-15 * * 1-5` UTC
on `crn-dbdknsl9fdbs73bfloi0`. The connected browser became available; the field
is in Settings > Deploy > Schedule, immediately above Command. No manual owner
step remains for this setting. The Render service API confirmed the saved value,
unchanged Engine 2 branch, command and auto-deploy OFF. Runtime remains LIVE at
`8bba354136e32f4267dd71739e685e9dfdbc658c` on deployment
`dep-dc6vi6l9fdbs73em4rcg`; no deploy or cron run was triggered by this change.
The November 30 source-readiness results below are historical; this schedule
verification does not establish fresh December 1 market-data readiness.

## Current status — owner-authorized rollout, 17:34 ET

The owner's later explicit “I authorize this” authorizes the narrow Engine 2
working-writer rollout and schedule correction discussed after the initial
isolated validation. It supersedes the initial no-production boundary only for
this repair. It does not authorize website main, broker orders, a replacement
provider, changed strategy rules or backdated financial events.

**Recovery code is deployed; December 1 readiness remains BLOCKED.** The working
cron is LIVE at `8bba354136e32f4267dd71739e685e9dfdbc658c`, deployment
`dep-dc6vi6l9fdbs73em4rcg` (22:31:34 UTC). The temporary read-only preflight
selector is cleared, and a normal off-window run
`crn-dbdknsl9fdbs73bfloi0-1796077946` ended successfully. The preceding normal
verification emitted `SKIPPED / OUTSIDE_STAGING_RETRY_WINDOW`, exit 0.
No late preparation, decision, publication or email was requested.

PR [#440](https://github.com/ipotrader22-cloud/tv-telegram-bot/pull/440)
merged the approved recovery/deadline work plus a read-only readiness CLI.
Its exact tested head `77f334a757b181ca2afc5bc9f8800a4fff90c38d` passed
[CI 46526252696](https://github.com/ipotrader22-cloud/tv-telegram-bot/actions/runs/46526252696):
552 tests, zero failed/skipped, disposable PostgreSQL 16; five additional
constrained-memory index tests also passed. The credential-free Render
validation service retains its verified 43-test synthetic PASS receipt.

### Scheduler correction — completed December 1

The existing working cron Schedule is now `* 11-15 * * 1-5` UTC, saved through
[Settings > Deploy > Schedule](https://dashboard.render.com/cron/crn-dbdknsl9fdbs73bfloi0/settings#deploy)
and independently read back through the Render service API at 03:21 ET.
Branch, commands, tier and auto-deploy OFF were preserved. No manual schedule
action remains. Browser access was unavailable during the November 30 work and
became available on December 1; the earlier capability blocker is resolved.
No duplicate scheduler or replacement service was created.

### Real-source readiness evidence

At 17:29 ET a read-only run inside the actual cron read PostgreSQL successfully:
last clean date November 27, ten held positions. December 1 requires November 30
completed daily bars. It blocked in DAILY with
`STAGING_GOOGLE_DAILY_SESSION_MISSING` (expected November 30, observed November 27),
before carried-history certification. It performed no writes or email sends.
Hosted carried-lot/news/current-opening checks therefore remain unverified.

A separate [read-only full-universe diagnostic](https://github.com/ipotrader22-cloud/tv-telegram-bot/actions/runs/46527826867)
examined all 532 pinned symbols at 17:31:26 ET. It found 193 symbols without
November 30 daily bars: 113 ended November 27 and 80 ended November 25. Missing
benchmarks included XLK, XLY, XLP and XLB. Of 133 four-symbol groups, 111 blocked;
22 passed, certifying 87 symbols and recording one existing unscored exclusion
(SPCX). Passing members in rejected groups are not counted as certified.
This is a diagnostic coverage result, not a completed financial preparation.

An [end-date comparison](https://github.com/ipotrader22-cloud/tv-telegram-bot/actions/runs/46528103312)
tested actual blocking symbols ABBV, ADBE, XLK and XLY with request ends
November 30, December 1 and December 2 while retaining the November 30 parser
cutoff. All three strict results blocked; ABBV and XLY remained stale for every
bound. ADBE/XLK availability varied during these checks. The evidence does not
support fixing the incident by broadly extending request bounds or certifying
stale candles. Earlier four-symbol success was not full-universe readiness.

Existing recovery may resume once authentic required data is available within
the approved time gates. Neither deployment, the proposed schedule nor synthetic
PASS repairs unavailable upstream candles. A provider/price-policy replacement
requires its own concrete reviewed proposal and owner authorization; none was
activated. Do not shrink the universe, treat missing research as a score, use
stale daily bars, reconstruct unverified daily volume, or create November 30
decisions after the gate.

### Completion record

| Field | Verified result |
|---|---|
| Branch / remote | `engine-v2-shadow-foundation-20261016` on GitHub |
| Runtime commit | `8bba354136e32f4267dd71739e685e9dfdbc658c` |
| Pull request | #440 merged into Engine 2 foundation; website main untouched |
| Runtime files | source-retry.cjs; Google chart source; preopen preparation; research runtime; pipeline store; worker; cron; read-only readiness CLI; tests and scoped workflows |
| Checks | 552 + 5 CI tests PASS; isolated hosted synthetic 43 PASS; real-source preflight BLOCKED |
| Handbook update required | YES; synchronized with this record |
| Production-connected Engine 2 code changed | YES, after explicit authorization; no financial history rewritten |
| Merged to main | NO |
| Deployment triggered | YES; exact working-writer SHA verified LIVE |
| Current scheduler | `* 11-15 * * 1-5` UTC; saved and independently verified December 1 at 03:21 ET |
| Rollback | Redeploy compatible preceding `653255a97d59a482bf96af3752c030ea02a25a94`, retaining all financial/source-cache/outbox records; clear temporary readiness flag; restore prior schedule if needed |

## Initial isolated scope and earlier verification

The dated evidence below describes the initial boundary before the later explicit
working-writer authorization. Its original rollback statements are historical,
not the current deployed state.

Scope: isolated development and synthetic validation only. The existing Engine 2
writer feeds a workbook already consumed by production; its staging/shadow name
does not make it an isolated target. Do not deploy this repair to that writer
under a no-production instruction. Do not deploy website main, rewrite financial
history, change sources/scoring/allocation, or synthesize late trades.

## Incident evidence

Render cron `crn-dbdknsl9fdbs73bfloi0` ran commit
`5f7fd8392cc1263e33018bee5cb84ba6486add1d` with Google policy and the pinned
518-security index universe. Its UTC schedule was `0-20 12-15 * * 1-5`.
On November 30, 07:01–09:20 ET attempts failed during research collection.
At 10:01–10:04 the missing preparation blocked review; from 10:05 the
new-decision deadline correctly blocked it. The clock used America/New_York.

A read-only transaction inside the cron environment found latest preparation
and published pipeline session November 27, with no November 30 preparation.
Direct Google daily responses for AAPL, ABNB and SPY ended November 25, whereas
QQQ included November 27 at 13:05 ET. November 27 was a NYSE half day and is
the required completed session for November 30. Both existing RPCs, a single
symbol request, a shorter range and a later range-end returned the same gap.
This is missing provider evidence, not permission to reuse November 25.

## Recovery contract

- Keep the source-session requirement. Emit fixed `STAGING_GOOGLE_DAILY_SESSION_MISSING`
  and sanitized expected/observed session dates instead of hiding the cause
  behind `STAGING_PREOPEN_RESEARCH_COLLECTION_FAILED`.
- Retry the same Google request at most three times after the initial attempt
  for network/timeout or HTTP 5xx only, with 1/2/4-second backoff. Preserve the
  existing 403/429 access-restriction behavior. Never retry a semantic rejection
  within that attempt or switch provider/identity to evade it.
- Persist only fully validated daily groups in `vixale_v2.preopen_source_cache`,
  under the existing single-writer advisory lock. Bind cache keys to version,
  exact decision date, source session, request start, ticker order and validation
  options. Hash payloads and reuse compressed evidence envelopes. Resume a
  matching group after restart; pass it through the same analytical consumer.
  A partial cache is never a completed preparation or decision.
- Existing prepared artifact/prior-state checks remain mandatory. Stop starting
  new source requests at 09:28 ET, recheck the actual clock before saving, and
  require completion before 09:30 ET. New decisions remain 10:00–10:05; recovery
  of committed publication/delivery remains within the existing 10:20 window.
- Proposed promotion configuration: `* 11-15 * * 1-5` UTC. Code admits preparation
  only 07:00–09:27 ET and morning work only 10:00–10:20, skipping other UTC/DST
  hours and closed NYSE sessions. This removes the old 39-minute hourly gaps.
  No new scheduler, paid tier, broker path or notification destination is added.

Partial source rows do not touch clean_runs, clean_events, financial worksheets,
the immutable preparation, historical trades or the Resend outbox. Existing
Sheets fencing, fixed $10K/ten-slot allocation, eligibility strictly above 70,
independent exits, protected formulas and email receipt/idempotency remain intact.

## Verification and limits

Run exact-head Engine 2 CI including disposable PostgreSQL, all regression suites,
and constrained index-memory tests. In staging run the new source recovery tests
with synthetic 503/transport/gap/corruption/deadline inputs; never run destructive
PostgreSQL integration tests against the hosted financial database. Use only
read-only hosted queries for incident and post-deploy checks.

December 1 is an open NYSE session; its required source session is November 30.
Calendar/scheduler correctness and synthetic recovery do not certify that Google
will supply every required real candle. Until full real provider coverage passes,
report data readiness as unverified/blocked, not ready for trading.

Rollback: redeploy the preceding compatible cron SHA, restore its prior schedule
if necessary, and preserve all journals and source-cache rows. The new cache
table is additive and ignored by old readers; no destructive rollback is needed.

## Final verified boundary — 13:28 ET November 30

Runtime commit `9e4b5cbe6bf660f839d46297c3b816e075acd10b` passed CI run
46483720018: 547 tests, zero failed/skipped, real PostgreSQL 16; the five
constrained-memory index tests also passed. It is LIVE only on the new free
`vixale-engine2-preopen-recovery-validation` service
(`srv-dc6rvj29lscs73dauahg`, deploy `dep-dc6rvja9lscs73dauat0`),
at https://vixale-engine2-preopen-recovery.onrender.com. Startup runs 43 synthetic
recovery/publication/email-dedup tests and serves their sanitized PASS receipt.
It refuses startup with working database, Sheets or Resend credentials.
No real scheduler, financial write or email send exists on that validation service.

The initial deployment to the existing writer and its temporary schedule change
were reverted after confirming that its workbook is consumed by production.
Working cron restored to original runtime `5f7fd8392cc1263e33018bee5cb84ba6486add1d`,
restoration deploy `dep-dc6rvvavcj2c73f1njug`, original foundation branch,
auto-deploy OFF and original `0-20 12-15 * * 1-5` schedule. Preserve this boundary
until a separate production promotion instruction. Website main was never deployed.

The initial deployed synthetic test had 42 passes. A hosted checkpoint roundtrip
used an explicitly rolled-back transaction with isolated 2099 test data; before/after
run/event/email-journal digests matched (16 clean runs, 123 events, no November 30
preparation or decision). No synthetic row remained. At 13:21 ET the live Google
probe still reported expected November 27, observed November 25. The upstream
data gap and December 1 real-source readiness remain unresolved; deployment and
synthetic PASS do not close that external incident.
