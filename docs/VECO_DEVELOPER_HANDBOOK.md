## January 4, 2027 - One authorized IBKR staging session

Handbook update required: YES. The [staging amendment](ADR_IBKR_MARKET_DATA_SERVICE.md#january-4-2027-rehearsal)
activates the [dated checklist](releases/IBKR_SHADOW_REVIEW_2026-12-31.md)
on the existing probe only. Verify the live SHA, IBKR_SHADOW_MONITOR_STARTED,
IBKR_SHADOW_ARMED 2027-01-04 54 and an independent AUTH OK event.
Check the separate 05:15 ET audit and slots 0-53. Use the existing cloud
monitor for exceptions and the 16:25 ET January 4 report. Google remains
primary. No authorization to change trading, production or the credential scope.

## December 31, 2026 - Draft IBKR acceptance diagnostics

Handbook update required: YES. Read the [reconciliation and proposed checklist](releases/IBKR_SHADOW_REVIEW_2026-12-31.md)
and [diagnostic contract](ADR_IBKR_MARKET_DATA_SERVICE.md#december-31-2026---isolated-rehearsal-diagnostics-draft).
The December 22 test has expired. Health checks alone do not collect quotes.
Google remains primary. Use dailyCoverage to reconcile native and fallback
totals, closeFailures for the audit, hourlyOutcomes and googleOutcomes for
recovery, missingReasons for equity gaps and optionLast for chain freshness.
The replacement process can wait longer for an already-running refresh.
A stranded claim still needs new consent. Do not replay the exchange.

## December 22, 2026 - IBKR shadow run and ongoing health checks

Handbook update required: YES. The [staging ADR](ADR_IBKR_MARKET_DATA_SERVICE.md#december-22-2026-rehearsal)
supersedes the expired rehearsal. Google stays in production. Check the
probe's own instance type separately from the workspace plan. Verify Live
SHA, startup, IBKR_SHADOW_MONITOR_STARTED, IBKR_SHADOW_ARMED 2026-12-22 54,
IBKR_SHADOW_HEALTH and successful vault rotation. Public health alone cannot
confirm authorization. Use the owner session for interactive recovery only.

On December 22 ET, review the separate 05:15 audit, 08:00-09:10 batch
starts, 09:30 open through 15:57 samples and 16:02 final minute check.
After 16:10 compare slots 0-53 with RESULT events, including missing slots.
Use the UNIVERSE event or aggregateBatchReceipts on exactly eight matching
December 21 completed-session receipts. Count native passes, hourly
reconstructions and Google replacements separately. Check recovery costs in
RESULT as the raw batch receipt precedes recovery. Inspect all 40 live
selector samples separately from the close. A failed observation cannot
certify a fill, publication, market-data entitlement or provider switch.

## December 15, 2026 — IBKR full-session rehearsal

Handbook update required: YES. See the [schedule and recovery procedure](ADR_IBKR_MARKET_DATA_SERVICE.md#december-15-2026-shadow-test-and-exception-alerts).
Only the isolated IBKR probe collects data. The single December 15 premarket
history diagnostic is separate from the 54 Tuesday slots. Verify the
IBKR_SHADOW_ARMED date and count, then compare unique slot receipts,
matching commit and membership. Check aggregate dailyReasons for the eight
premarket batches and IBKR_SHADOW_RESULT quote counts, ages and failure
categories for the 40 regular-session selector checks and the closing check.
The cloud timer runs only while the service is awake. Use the local Codex
monitor for read-only readiness and exception reporting through the close.
If AUTH_REQUIRED persists, reconnect at the probe using the owner secret
and official read-only IBKR consent. Never replay an interrupted claim.
No production provider, portfolio record, approval threshold or email
configuration changes. Rollback restores only the prior probe build and
pauses its dated monitor.

## December 14, 2026 — Internal IBKR renewal and equity fallback

Handbook update required: YES. The 10:09:29 ET refresh logged CLAIMED
without ROTATED. The 10:15 check reported AUTH_REQUIRED. The previous build
provided no evidence identifying the failing step. Do not infer an expiration
interval, replay the refresh token or restore old cache contents.

The staging probe records fixed renewal phase and reason codes. Reconnect
through official IBKR read-only consent if a claim remains unfinished or
authorization is rejected. No automated login or MFA. See the
[staging decision](ADR_IBKR_MARKET_DATA_SERVICE.md#internal-equity-quote-selection-and-renewal).

At the probe root, resume with the owner secret or use **Unlock quote checks
without connecting**. Select **Check internal portfolio quotes** to read
the current observer basket. The private /quotes and /quotes.json views
show snapshot age and source per symbol. New checks require a protected POST.
During regular hours a complete, fresh IBKR LAST takes priority. A recent
completed Google minute close is indicative. A known halt or no acceptable
source leaves the price unavailable. After hours, only the final completed
Google session minute is eligible. Google remains the production provider.
No scheduled collection, decision, financial write or customer output is added.

## December 13, 2026 — Monday IBKR shadow checks

Handbook update required: YES. During the regular session the isolated
probe now measures closed minutes from today's exact 09:30 ET open. At
09:30 the result is PENDING. At 10:00 all 30 bars through 09:59 are required.
Daily history still ends at the last completed session. Receipts distinguish
the two dates. No broker entitlement or test changes the production provider.

On December 14 only, the probe schedules eight premarket slices and seven
market checks. See the [schedule and rollback](ADR_IBKR_MARKET_DATA_SERVICE.md#december-14-shadow-schedule).
Google remains the production source. The probe reads the observer snapshot
and measures differences without submitting model decisions, orders or writes.
Use Render IBKR_SHADOW_RESULT and IBKR_MARKET_DATA_RECEIPT events for the
owner report. Missing receipts, stale snapshots and unavailable sources must
stay explicit. No customer communication is part of this test.

## December 12, 2026 — Encrypted recovery across IBKR probe restarts

Live [recovery evidence](releases/IBKR_MARKET_DATA_STAGING_ACCEPTANCE.md):
the probe rotated the saved read-only grant in a new process 4h 29m after
the preceding rotation. A subsequent Render read returned 210 daily and 390
minute AAPL bars, frozen ES futures and eight frozen option quotes. All eight
had Greeks, none had validated IV. Market-hours freshness remains open.
Browser sessions do not survive process replacement.
Reload the root and enter only the probe owner secret to resume. A stale tab
can still display the old controls. Do not infer quote access from rotation.

Handbook update required: YES. Owner approved encrypted refresh storage,
without new expenditure. The optional private cache in the
[staging ADR](ADR_IBKR_MARKET_DATA_SERVICE.md) supersedes the memory-only
refresh restriction for this probe only. Neither the website disk nor the
Engine 2 financial database is authorized. Authorization is still interactive
on first use, lost cache, interrupted exchange or broker rejection.

Use Render's authenticated internal URL intact. This cache's username equals
its private hostname; replacing it with default can break authentication.
Check /health: persistentTokens means encrypted storage is configured outside
the web process, not that a valid grant exists or that the cache is disk backed.
With both settings absent it stays false. After a successful recovery, the
owner still unlocks controls with the separate probe secret; a new IBKR consent
page should not be needed. Only a verified read after cold restart proves
broker recovery. No new market methods, trading or financial writer access.

## December 12, 2026 — IBKR session continuity

Handbook update required: YES. On the isolated read-only probe, enter the
probe owner secret and choose **Resume or connect IBKR read-only**. If the
process still holds usable authorization, this rotates the two-hour browser
session without another IBKR login, clearing reports or interrupting collection.
Only one owner session is current. Otherwise complete official IBKR consent.
Use **Monitor automatic renewal** for a private status view updated every
minute while renewable. It stops before browser expiry and does not validate
market data or extend the owner session. Reopen the root after a 403.

The browser and IBKR have independent lifetimes. Automatic OAuth renewal
continues in the running process even after browser expiry. Idle shutdown,
restart, deploy, revocation or failed renewal can still require a fresh login.
Disconnect cancels pending authorization and discards late callbacks. The
[staging ADR](ADR_IBKR_MARKET_DATA_SERVICE.md) records the unapproved recovery
design. No persistent token, paid tier or external keepalive was enabled.

## December 12, 2026 — IBKR coverage measured; Engine 2 acceptance blocked

Handbook update required: YES. PR #459 is deployed on the isolated probe.
The [staging evidence](releases/IBKR_MARKET_DATA_STAGING_ACCEPTANCE.md)
records all eight verified batches for the December 11 session. Of 518 pinned
securities, 513 identities, 328 daily histories and 512 minute histories passed
their respective checks. Collection took 56m 46.659s excluding gaps. This is
insufficient daily coverage. Volume semantics and separate quote timestamps
remain unverified. Keep Engine 2 on its existing provider.

After a process restart, sign in again at the probe root. Check the health
commit and completed session before resuming. A 403 on a saved
results page does not invalidate earlier completion receipts. Confirm the last
completed index in Render logs before submitting another batch. Never combine
receipts across revisions or completed sessions.

## December 11, 2026 — Bounded IBKR coverage and verifiable receipts

Handbook update required: YES. PR #458 is Live at
`a2f6ee075049c1c9f233327254c098115a4adbc1`; 582 CI tests plus five
constrained-memory tests passed, zero failures/skips. Its fresh Render sample
verified AAPL 210 daily/390 minute bars through December 10, ES futures and eight
daily options with spreads, Greeks and IV. Only one option LAST was fresh;
separate bid/ask/Greeks timestamps and historical-volume compatibility remain
unverified. The subsequent full run was interrupted at 347/518 attempts after
three automatic renewals. See the dated acceptance report; no full coverage claim.

Use the eight fixed short coverage batches on the isolated probe. Seven batches
contain 65 pinned members and the eighth contains 63. No member is removed.
Each action also runs the AAPL/ES sample; broker pacing and read-only guards stay
unchanged. Batch collection checks a ten-minute budget between securities and
before certifying completion; an in-flight bounded request may finish later.
Budget/session changes produce BLOCKED, never a successful partial batch.

Capture the private report before starting the next batch. Completed aggregate
receipts remain in ordinary Render log retention after process loss; they contain
only counts, hashes, dates, deployed commit and bounded batch identity, never
credentials or prices. `aggregateBatchReceipts` in `ibkr-coverage-batches.cjs`
accepts exactly one completed receipt for each batch, all on the same revision,
pinned membership and completed trading session. Missing, duplicate, interrupted,
wrong-membership or mixed-date/revision receipts are rejected. Sum collection
duration separately from elapsed wall-clock span; MEASURED still requires data
gate review. Old partial full-run receipts cannot fill missing batches.

Restart requires owner authorization again, then only unmeasured batches need
collection if their context still matches. This resumes measurement evidence,
not credentials. No disk, database, paid tier, background keepalive or production
change. This release's batch workflow remains live-unverified until authorized
staging acceptance; the focused fixture suite passes 47 tests.

## December 10, 2026 — IBKR share-class spellings and acceptance evidence

Handbook update required: YES. PR #457 is Live on the isolated probe at
`8152ab80261211720fac524877f1ef43e2e73e35`; exact-head CI passed 581 tests
plus five constrained-memory tests, zero failures/skips. Fresh authorization
started a full 518-member measurement at `2026-12-10T23:50:20.378Z`.
See the dated acceptance report for observed results, not deployment health
alone. No production provider or financial writer is activated.

The run was interrupted by graceful shutdown at `2026-12-11T00:29:09.203321455Z`.
The retained receipt has 499 attempts, 494 verified identities, 318 daily passes,
491 minute passes, 493 complete quotes and 43 fresh LAST quotes. At least 19
members were unattempted; no final transport totals or completed coverage claim.
Four successful automatic token renewals are now independently live-verified.
The stale browser page later woke the service and protected results returned
403. Browser refresh cannot prevent idle shutdown while the browser/computer
is suspended. Restart recovery remains interactive; tokens stay memory-only.

The baseline exposed an identity spelling mismatch for BRK.B and BF.B. IBKR's
published symbols are `BRK B` and `BF B`. The narrow follow-up uses these two
explicit search aliases and accepts only their canonical/provider spellings
with the existing exact US, primary exchange, STK and unique-match requirements.
Wrong classes, other punctuation, foreign listings and ambiguous results remain
blocked. The pinned manifest, cache keys and report tickers stay unchanged.
All 41 focused tests pass; live alias verification requires the follow-up
deployment and fresh memory-only authorization. Baseline measurements must not
be relabeled as results from the fixed version.

## December 7, 2026 — IBKR active-run progress and browser refresh

Handbook update required: YES. PR #456 deployed
`03f962ed635ca9044c759fe939d6889c11b21351`; fresh read-only authorization
succeeded at approximately 18:37 ET with a refresh token. The universe run
started `2026-12-07T23:37:52.882Z`. Monitoring was interrupted by a tool approval
review usage limit. On resumption at 22:22 ET, the page showed Render waking
the service, logs showed a new startup, and the old memory session was lost.
No completion receipt exists for this run. Its final coverage and automatic
renewal are unknown; the initial AUTHORIZED snapshot is not renewal evidence.

The follow-up refreshes the authenticated `/results` page every 30 seconds only
while collection is running. Keep that page open and the computer awake during
acceptance. Refresh ends when the run stops or the owner session expires; it
does not start another run or extend the two-hour browser authorization. This
is a live progress display, not durable scheduling or a service-uptime guarantee.
No external keepalive, paid tier, persistent credentials or production change.

Sanitized aggregate receipts are now emitted at start and every 60 seconds while
running, at completion, and before clearing state on SIGTERM when possible.
Progress/interruption records are explicitly distinct from completion and are
never acceptance. They omit per-security rows, prices and credentials. Hard kill
can still lose the final interval, and log retention is limited. Capture the
full private report during the active session. See the ADR and acceptance report.

## December 7, 2026 — IBKR reauthorization scope rejection

Handbook update required: YES. At 18:27:34 ET, the fresh owner authorization
failed with `UNEXPECTED_TOKEN_SCOPE` before credentials were installed or market
data collection began. The old diagnostic did not retain the returned scope;
its exact value and cause cannot be reconstructed. Public IBKR metadata still
advertises `mcp.read`, alongside write/order scopes that this probe does not
request or accept. Do not weaken the exact read-only scope check to proceed.

The follow-up explicitly sends `mcp.read` on the authorization-code token
exchange as well as registration, consent and refresh. A rejected response now
logs only fixed type/boolean categories (`IBKR_TOKEN_SCOPE_REJECTED`), never the
raw scope string, tokens, client IDs or callback data. This helps distinguish a
malformed response from extra identity/write/order scopes without exposing the
payload. It is not proof that the provider issue is resolved. Fresh interactive
authorization after deployment remains necessary; do not replay the consumed
authorization code. See the ADR and staging acceptance report for open gates.

## December 7, 2026 — Verified IBKR sample; full acceptance incomplete

Handbook update required: YES. PR #454 deployed runtime
`0d4cfc429d78fdcd2afcc6726f9bb891a9685c39` to the isolated probe; exact SHA,
Live deployment, startup and anonymous 403/no-store checks passed. Independent
Render retrieval now succeeds: AAPL 265598 has 210 completed daily sessions and
390 minute bars through December 4; ES CME 515416632 and eight daily-option
contracts returned quotes, Greeks and IV. All observed subscription labels were
REALTIME, but seven option LAST timestamps were stale and separate bid/ask/Greek
timestamps were unavailable. Numeric schema compatibility is now live-verified.

Google matched all 210 AAPL closes; maximum relative volume difference was
71.1254%. Yahoo was unavailable from Render. Volume semantics remain unverified,
so `engineReady: false` is intentional. Do not alter scoring or volume to pass.
The 518-member run's last captured counters were 67 attempted, 64 identities,
49 daily passes, 64 minute passes, 64 complete quotes and 15 fresh LAST quotes.
These are partial observations, not final coverage. At 17:04 ET a service wakeup
and new startup were observed; authorization/report were lost and logs had no
completion receipt for the run. Automatic renewal and full coverage remain
unverified. Restart recovery still requires interactive owner authorization.

See [the staging acceptance evidence](releases/IBKR_MARKET_DATA_STAGING_ACCEPTANCE.md)
for test/deployment identities, data hashes, limitations and rollback. Capture
the next full report while the session is alive; outgoing collection requests
must not be assumed to prevent free-service idling. No production deployment,
provider activation, financial writes, orders, paid tier or token persistence.
This documentation follow-up requires no service redeploy.

## December 6, 2026 — Independent IBKR market-data staging service

Handbook update required: YES. The existing isolated authorization probe now
includes a read-only MCP transport, memory-only automatic token renewal, strict
completed-session OHLCV checks, ES futures/options sampling, pinned 518-security
coverage measurement, bounded caching and AAPL Google/Yahoo shadow comparison.
See [ADR_IBKR_MARKET_DATA_SERVICE.md](ADR_IBKR_MARKET_DATA_SERVICE.md) for exact
allowlist, security, measurement limits, acceptance steps and rollback.

Start/run remains `node engine-v2/ibkr-auth-discovery.cjs` on the existing probe
only. The owner authorizes this staging deployment; no production provider,
financial writer, strategy, broker execution, Sheets, database or email change.
No token persistence is added: restart/deploy/free-plan spin-down requires
interactive reauthorization. A Live deployment is not market-data acceptance.
MEASURED reports retain missing data, stale/frozen status and unverified volume
units. Exact-head CI and authenticated Render-origin evidence are separate gates.

December 6 staging acceptance found successful MCP initialization/discovery and
manual refresh, but contract-search tool errors and an HTTP 401 before announced
token expiry. The 518-member run stopped after 100 attempts with zero verified
identities (418 unattempted); it is not market-data acceptance. The follow-up
records fixed-label per-method diagnostics, invalidates memory credentials on
HTTP 401, and explicitly finalizes interrupted coverage as BLOCKED. AAPL's
owner-pinned 265598 history/minute/quote probes run independently of search
availability. See the ADR's dated evidence; no production provider activation.
IBKR documents one AI platform connection per account: authorizing another
disconnects the first. The diagnostic ChatGPT reconnection likely caused the
later Render 401, but cannot explain its earlier tool errors. Keep subsequent
Render acceptance exclusive; do not reconnect the ChatGPT IBKR connector.

The subsequent exclusive Render sample resolved both AAPL and ES but rejected
numeric-argument methods locally with IBKR_SCHEMA_UNSUPPORTED. The compatibility
follow-up validates standard int32/int64/float/double formats without coercion
or unsafe integer rounding, and adds fixed-vocabulary schema profiles. Unknown
validation rules remain blocked. Numeric format support is a compatibility fix;
the exact live schema cause and successful history/quotes still require retest.
The exclusive universe run logged completion after about 592 seconds, but its
full in-memory report was lost on idle wake before final counters were captured.
Do not infer final coverage or automatic renewal from MEASURED. Completion now
logs a sanitized aggregate receipt (counts, times, gate status, renewal count),
never tokens, provider error text or market prices; full reports remain private
and memory-only. Capture them during the active session.

## November 24, 2026 — Branch-specific repository instruction rollout

Handbook update required: YES. Synchronize the common operating instructions
from PR #431 (reviewed head `41ddac7a8fff9f4d6482f21660de0c4b9db66062`,
website merge `6085cf1e4008a5d90fd786c429708216cd90db0b`) into
`engine-v2-ibkr-market-data` through a separate documentation-only PR.
This branch starts at `57ca530313a6aa597cd7d5ee1ac75a101f213c2d`.

[AGENTS.md](../AGENTS.md) retains valid existing rules, incorporates the owner
autonomy instruction, and adds explicit isolated IBKR authorization probe
boundaries. The [operating map](VIXALE_REPOSITORY_OPERATING_MAP.md) records
source revisions, cross-branch references, configuration ownership, verification
limits and rollback. All prior handbook content below is retained verbatim;
website-only rollout records are linked to main rather than importing its code.

No trading rule, application, workflow, schema, database, credential, schedule,
email or broker behavior changes. The November 13 allocation amendment and
branch-specific runtime contracts remain unchanged. The IBKR probe cannot
authorize financial-writer or broker activation.

The owner now authorizes completing the instruction rollout through merges
into all three destination branches. Use `[skip render]` in documentation merge
commits; main's merge was observed as `commit_ignored`. Engine services and the
probe retain auto-deploy off, with no manual deploy/restart or settings change.
Verify documentation references, preservation, exact Git heads and identical
non-documentation trees. Rollback is a narrow documentation revert PR using the
same no-runtime-deploy procedure; never restore financial or broker history.

## ADR — Issue #388 completed Google minute valuation evidence — 2026-11-11

The approved Google Sheets `GOOGLEFINANCE(price)` cell can change while
`GOOGLEFINANCE(tradetime)` remains old for individual stocks. On November 11
the staging quote grid showed this for VTRS, and its price-only change was
correctly refused as a fresh valuation. External read-only CI established
the existing Google Finance Chart 1-minute source returned recent completed
regular-session bars for AIZ, EXR, PSA and VTRS; the response can also contain
future/in-progress bars, which must never be used.

For the isolated staging *observer only*, the intraday valuation reader
therefore retains fresh timestamped `GOOGLEFINANCE` Sheets quotes as the
primary source. On a missing/stale ticker, at most two concurrent requests
query the existing `createGoogleChartSource().getMinuteHistory` source for
that ticker and the same NYSE trading date. Source hash, per-bar symbol,
session identity, source ID, time ordering, strictly completed 60-second
interval, positive OHLCV and causality are checked. Future/in-progress bars
are discarded. Only a completed close within five minutes of observation
is marked `FRESH_MINUTE_BAR`; otherwise the prior marked price remains
STALE or UNAVAILABLE with NULL P&L. Chart failures use a 1-to-5-minute
bounded backoff. There is no Yahoo/broker substitution.

New public projection fields explicitly identify
`quote_source: GOOGLE_FINANCE_CHART_1M`,
`valuation_price_kind: COMPLETED_MINUTE_BAR_CLOSE`,
`quote_delay_minutes: null` (provider delay is not claimed), source time ET
and UTC, and `valuation_status: FRESH_MINUTE_BAR`. The displayed price
is a **completed indicative Google one-minute close, not a live LAST trade
nor an execution**. A mix of independently fresh Google Sheet quotes and
completed minute-bar closes is reported as `FRESH_GOOGLE_VALUATION` with
complete ticker coverage and the unchanged $10K normalized model accounting.
The previous `FRESH_DELAYED` classification remains for all-Sheets data.
External parity checks the status-specific source, time and arithmetic.
No ledger, 10:00 decision, 518-stock research, nine-factor scoring, Q/R,
stop/target, order, staging financial Sheet or production website changes.

Deployment remains isolated to `vixale-engine-v2-shadow-observer` with
no Render tier increase. Require staging CI and real observer/API/HTML quote
readback to establish whether this source actually resolves all open
positions under real Render network conditions. If Google Chart is blocked
there, fail closed without claiming acceptance. Roll back by reverting this
staging PR and redeploying the prior observer SHA.

---

## Issue #388 staging HTML/API parity follow-up — 2026-11-11

The staging external observer verifier must not demand identical live valuation
prices from separate HTTP reads at T1 (API) and T2 (HTML): Google quotes may
update between them. The production-facing renderer and internal immutable
publication readback contract remain untouched, and private feed properties
must never be embedded in the public HTML. The external staging-only probe
still compares every immutable HTML byte against the independently rendered
API snapshot, except the four explicitly identified valuation-only DOM cells
(Current, model P&L, Return, and total valuation). Those cells are separately
validated for correct open-ticker membership, source/delay/time, NYSE freshness,
$10K model normalized arithmetic with display-rounding tolerance, and no
stale/unavailable P&L. API valuation source and coverage are separately
checked for every open position. Changed entries, missing fields, stale profit,
altered model structure, and invalid provider timestamps fail closed. The
morning decision/Sheet/ledger and existing exact internal publication parity
remain identical. Only staging external QA changes; no new Render paid tier,
database configuration, broker or production website change.

---
## ADR — Engine 2 isolated intraday valuation (Issue #388, 2026-11-11)

Handbook update required: YES. The morning Engine 2 decision mark stored as
`currentPrice` is an immutable model reference, not a continuing intraday quote.
`engine-v2/intraday-valuation.cjs` adds read-only valuation to the staging
observer (`shadow-health.cjs`) and its `/v2/model/snapshot` and
`/v2/swing-trading` presentation endpoints. It does not mutate the
`staging_pipeline`, `clean_daily_state`, Open Positions, Public Feed,
Equity History, or any historical decision. No broker, Telegram, UAM,
emails or research/scoring paths are involved.

Source: the approved staging `Engine 2 Quotes` A:F formula grid, accessed
through the existing staging service-account reader and checked against its
sheet ID, timezone, exact provider formulas, ticker/exchange identity,
timestamp, delay (0–20 minutes), positive price and volume. An opt-in
`allowPartial` option returns individual valid quotes without relaxing the
all-or-nothing default used by morning trading decisions. One bounded grid
read covers all open positions (maximum ten), cached for 60 seconds per
observer process. Each request re-assesses quote age (maximum 20 minutes),
NYSE regular-session status and same-session timestamp. Missing, future,
invalid, out-of-session or stale quotes never generate fresh model P&L.
On upstream failure the observer can display the last observed price with
its original timestamp and STALE status, but the computed current P&L is
null. An observer restart with no retained observations reports UNAVAILABLE.
Partial coverage returns per-position status plus null aggregate P&L.

Public staging-only feed fields: `entry_price` and
`current_model_reference_price` remain immutable morning values;
`current_valuation_price`, `quote_timestamp_et` (formatted New York time),
`quote_timestamp_utc` (ISO UTC instant), `quote_source`,
`quote_delay_minutes`, `valuation_status`,
`unrealized_model_pnl`, `unrealized_share_pnl`,
`model_quantity_shares`, `valuation_coverage` and
`valuation_as_of` are derived read-only. Fresh delayed statuses
are `FRESH_DELAYED`; otherwise `STALE` or `UNAVAILABLE`.
The $10,000-normalized model P&L uses
`10000*(current_valuation_price/entry_price - 1)`, while the
visible integer share quantity is `floor(10000/entry_price)`;
share-based P&L is disclosed separately. Aggregate P&L and valuation
equity are emitted only for complete fresh coverage; immutable
morning model equity and historical equity series are not overwritten.

The staging page initially renders the same decorated API snapshot, then
polls `/v2/model/snapshot` every 60 seconds (when visible) without reloading
the browser. A network failure blanks stale-looking P&L instead of implying
$0. Testing covers AIZ's 31-share display, $10K normalized amount, rises,
falls, opening equality, missing/stale/wrong-provider timestamps, partial
coverage, outage behavior, after-hours, source immutability and DOM polling.

**Deployment boundary:** staging branch
`engine-v2-shadow-foundation-20261016` only; do not merge to `main`.
Neither these source changes nor passing CI certify a fresh live Google
quote. Promotion requires actual staging Render deploy SHA/health and
timestamped AIZ/all-open quote/API/HTML readback during the NYSE session.
No new paid tier, environment variable or SQL schema is required.
Rollback: revert Issue #388 on the staging branch and redeploy the
previous observed staging SHA. Production remains unchanged.

---

## Engine 2 PostgreSQL evidence memory — 2026-11-11

Handbook update required: YES. PR386 brought cron RSS below 512 MiB, but
PostgreSQL logs showed its backend killed by signal 9 on each INSERT into
preopen_preparations. The free database has a separate 256 MiB limit; parsing
the full 518-stock document into JSONB exhausted that backend. This was not
a failed research score or a successfully prepared market session.

ADR: encode large private preopen documents and clean_runs manifest inputs
as versioned gzip/base64 JSONB envelopes before the SQL boundary. Decode in
Node before every existing hash, prior-state, replay and independent audit
check. Preserve all 518 members, bars, news, source hashes and model hashes.
Use SHA256 and declared-length validation, bounded decompression, and reject
malformed/unknown envelopes. Existing plain JSONB remains readable; no old
rows are migrated, deleted or rewritten. Public candidate summaries remain
plain JSONB, so prior-state reads do not decompress historical research.

Deploy readers and writer together on the isolated Engine 2 branch after
full CI including real PostgreSQL roundtrip, durable-preparation comparison
and idempotent model replay tests. Verify actual cron preopen success and DB
stability; do not infer a 10:00 publication from memory metrics alone. No plan
upgrade, reduced universe, new cron, strategy change or main deployment.
Rollback must retain the envelope decoder once new evidence is written;
do not deploy an old reader against encoded documents or rewrite the journal.

## Engine 2 index research bounded-memory source preparation — 2026-11-11

Handbook update required: YES. After the 518-member Google Finance rollout,
the isolated 512-MiB Render cron repeatedly exhausted resident memory during
preopen, including with the November 10 PR #385 raw-object compaction. The
November 11 live memory chart corroborated RSS reaching the Render limit; a
passing full-universe unit test was not proof of real-Render memory safety.

The Google daily source supports an optional bounded `onBatch` consumer.
For the index-universe staging runtime only, each four-symbol response is
validated and immediately analyzed, then the full source chart is released
before the next bounded response is admitted. Chunk indexes preserve the exact
universe/benchmark order under concurrent completion; provider or consumer
failures remain fail-closed. Only the latest 200 *completed daily bars* are
retained per certified symbol in the prepared research artifact; the existing
raw source hash still attests the full validated original series. The existing
OHLCV metrics, nine-factor scores, all 518 membership/exclusion checks, data
provider, current-session 09:30 and 09:31+ opening/target evidence, prior
immutable artifacts, fixed-$10K accounting, Q/R and website publication
contracts are unchanged. No fallback to unverifiable history is allowed.

Regression: Engine 2 index tests verify full universe coverage, deterministic
batch order and source equality, 200-bar retained evidence, provider failure
behavior and scoring. CI includes a constrained 320-MiB Node heap test but
must also pass full exact-head Engine 2 Shadow Tests including disposable
PostgreSQL. Stage ONLY into `engine-v2-shadow-foundation-20261016`; after CI
and an isolated cron/observer deployment, inspect actual Render peak RSS,
preopen result and one real 10:00 model decision/DB/Sheet/API parity. If OOM
continues, profile the next memory retention layer instead of claiming
completion, loosening data gates or backdating a missed review.
Rollback: redeploy prior staging SHA `5b34c108da497b060aa9b450c543ea117cc7be7c`.
No main merge, live website source switch or customer email authorization.

## Engine 2 index universe expansion — 2026-11-08

Handbook update required: YES. Owner requested S&P 500 union Nasdaq 100.
ADR: use a pinned, source-verified 518-security membership manifest with exact
exchange and sector identities, plus explicit unscored exclusions for inadequate
history or a missing individual provider symbol. Never assign missing research
a low score or fabricate a price. Full request failures still block. This expands
research scope while preserving nine-factor weights, all model rules, fixed-$10K
accounting, Q/R controls, immutable history and website presentation.

See [ENGINE2_INDEX_UNIVERSE.md](ENGINE2_INDEX_UNIVERSE.md) for source provenance,
versioned membership refresh, bounded collection, cache binding, quote formulas,
verification and rollback. Membership updates are reviewed releases, not an
automatic index-subscription claim. Existing preopen retries remain the sole
writer; no new broker path, email send or schedule is introduced. Deploy the
narrow PR to the branch actually used by Engine 2, separately from website main.

## Engine 2 Resend staging writer ownership — 2026-11-02

The isolated Render cron is the **only** writer to the Engine 2 PostgreSQL
staging_pipeline publication and email outbox. The shadow observer is an
independent read-only HTTP/API/HTML surface and private integrity auditor:
**it must never run stagingWorker.tick()**, even when its own
VIXALE_V2_STAGING_EMAIL_ENABLED is NO. Otherwise the observer races the cron,
overwrites an ACCEPTED_NOT_DELIVERED state with EMAIL_DISABLED and can
interfere with deterministic provider readback/retries. The original observer
contained a one-minute tick loop; this loop was removed and guarded by
shadow-observer-writer-isolation.test.cjs. Read-only diagnostics and audit
remain available.

A restricted Resend sending-only credential for verified vixale.com is
configured **only** on the isolated staging cron. Its sole recipient and
allowlist are ipotrader22@gmail.com, with
VIXALE_V2_STAGING_EMAIL_ENABLED=YES. Provider acceptance/delivery remains
conditional on a fresh trade session, correct 09:30 carried opening evidence,
transactional journal, protected Google Sheet formulas and exact live
staging HTML/API parity. Earlier journal entries marked EMAIL_DISABLED are
not retroactively sent. Test letters carry '[STAGING — NOT LIVE]' and must
never be sent to customers. A credential disclosed in conversation should
be rotated through the approved secret-management workflow, not committed
to the repository. Production cutover is prohibited.

Handbook update required: YES. Rollback: revert only the observer writer
isolation if necessary, but keep a single effective journal writer and
continue staging-only. No production trade or client email effects.

## Engine 2 current-session 09:30 opening STOP guard — 2026-11-02

The private Engine 2 10:00 staging decision now requires a completed, exact
09:30 America/New_York REGULAR one-minute Yahoo OHLCV OPEN for **every position
carried from the previous session**. `same-session-opening.cjs` reuses the approved
read-only Yahoo minute adapter; the original lot must predate that opening.
A missing, duplicated, malformed, premarket, non-09:30, mismatched-symbol or
not-yet-completed opening fails closed before an immutable morning model commit,
Sheet write, shadow HTML/API publication or Resend send. Unavailability is
identified by sanitized `STAGING_CURRENT_OPENING_UNAVAILABLE`; malformed evidence
by `STAGING_CURRENT_OPENING_INVALID`, without exposing source payloads.

The inclusive stop trigger is `09:30 OPEN <= original entry price * 0.95`,
not a minute LOW, day's LOW, current quote below threshold or prior close.
A proven earlier-session target/stop/dropout in the frozen preopen queue takes
precedence, preventing a new morning stop being invented for a lot already
triggered earlier. For a new current-day opening STOP, record the actual
later-model-review quote price and its source time as `exitPrice`/`exitTime`,
the decision time separately, and the opening/bar ID and threshold evidence
privately as `triggerEvidence`. Never claim a broker fill or a 09:30 exit.
The current 10:00 Google policy remains indicative/timestamped; missing opening
evidence cannot be substituted with delayed GOOGLEFINANCE `price` or prior-day
data. This is a 10:00 check of the 09:30 event, not a separately scheduled
09:30 execution engine; no new cron/scheduler ownership is introduced.

Current-session evidence is carried in the immutable ledger inputs and
recomputed in `validateMorningCommit` prior to transactional writes. No
`sourceEvidence.openings` field is added for first-day/empty prior portfolios,
preserving hashes of previously committed first-day runs. Post-commit retries
reuse the frozen same snapshot; the publisher still requires native Sheets
lease/fence, preserved Q/R/cash/Equity History formulas, exact workbook cell
readback, uncached API/HTML parity and eligible Resend allowlist/leased delivery.
Never loosen these gates merely to get a green report.

The isolated observer also performs a bounded, read-only journal scan
at 10:05/10:10/10:15/10:20/10:25 ET on NYSE sessions. It logs a sanitized
receipt only when the session's state or immutable snapshot fingerprint changes.
The receipt validates any carried-lot opening proofs persisted with the actual
ledger, and reports `carriedOpeningEvidenceCount`. This uses the existing internal
PostgreSQL connection; it does not disclose credentials, add public endpoints,
make trades or mutate the staging workbook. Missing today's journal remains a
visible fail-closed audit state rather than a fabricated PASS.

Acceptance requires exact-head full CI with real disposable PostgreSQL, manual
deployment of both isolated staging services only after CI PASS, actual
following-session carried-lot opening proof and full publication readback,
then separately gated private Resend provider verification. A simulated 09:30
bar test is not real market-session certification. Production and legacy tasks
remain untouched; draft PR #329 is NOT READY FOR CUTOVER. Rollback: redeploy
prior tested isolated staging commit and preserve all immutable journals.
Handbook update required: YES.

## Engine 2 private read-only PostgreSQL staging integrity receipt — 2026-11-02

Only the isolated PR #329 shadow observer runs `engine-v2/staging-db-integrity.cjs` at startup.
The audit connects through the existing internal shadow DATABASE_URL, explicitly starts a
READ ONLY transaction, and logs sanitized aggregate evidence (one session run,
one daily state, one staging journal, pre-open evidence, unique event identities,
fixed-$10k normalized P&L and matching snapshot fingerprints). It never writes
to PostgreSQL, opens external network access, exposes an audit HTTP endpoint,
alters a trading signal, activates email, or touches production.
Tests cover success, tampering, duplicate events and fail-closed behavior.
The real Render receipt must be inspected after the shadow observer deploy;
CI tests on disposable PostgreSQL alone do not certify staging history.
If an actual journal mismatch is found, preserve the immutable ledger and
investigate before any repair, never overwrite or backdate financial history.

Staging Google Sheets P&L uses fixed $10,000 normalized allocation *per
position*, not the sum of fractional cash actually invested through rounded
whole-share quantities. For November 2, the Portfolio KPI $19,666.96 and
$-333.04 P&L are normalized model values; the $19,496.29 in displayed
whole-share market values is a different accounting view and is not
automatically a discrepancy. Equity History is an immutable 10:00 review
mark, not an intraday mark-to-market of live GOOGLEFINANCE cells.
Resend remains disabled until verified allowlisted provider delivery and
idempotent retry evidence; no go-live authorization.
Handbook update required: YES; rollback: revert only these branch changes
and redeploy the previous tested isolated observer commit.

## Engine 2 opening-stop source guard — 2026-11-02

The isolated pre-open minute scan previously treated **any** intraday one-minute
low <= 95% of entry as an opening STOP LOSS. That violates the October 12 FINAL
owner rule: only a verified 09:30 regular-session **opening price** for a lot
held at that opening may trigger STOP LOSS. The shadow-only exit scan now
requires the 09:30 minute's OPEN, original entry date/time before the open,
and records the opening timestamp/source as trigger evidence. Intraday lows
remain eligible for neither opening STOP nor a fabricated historical close.
A separate +10% TARGET may still use a verified completed minute high; an
opening stop wins if both occur in the same opening minute. Regression tests
cover these distinctions.

**Still NOT READY FOR CUTOVER:** the frozen pre-open exit scan only covers
completed previous-session history. The actual current-session 09:30 opening
must be independently checked in the 10:00 review before any live morning
decision for previously held lots. This change prevents false intraday stops
but does not implement or certify that missing same-session opening check.
No historical event was rewritten; no staging ledger/Sheet/email, broker bridge,
production schedule or website was modified. Require exact-head CI and isolated
staging deployment before relying on the patch. Rollback: revert this isolated
commit and redeploy the prior tested staging head. Handbook update required: YES.

# VECO Developer Handbook

## Engine 2 isolated shadow-observer cold-start readback repair — 2026-10-30

The October 30 staging morning pipeline prepared clean-epoch research and
committed a verified 10:00 ET empty-inception model. At 10:01:14 ET its first
website verification failed; the free-tier observer did not begin starting
until 10:01:12 ET and confirmed exact API/HTML snapshot parity at 10:01:23 ET.
At 10:02:07 ET, and on the following staging retries, the frozen publication
was independently verified. That timing strongly indicates the observer
startup as a contributor to the initial transient, but the failed HTTP status
was not retained, so the precise failing response cannot be claimed.

Private staging now retries ONLY an uncached observer transport exception,
HTTP 429 or 5xx, for at most three attempts (3s/8s pauses). Each retry makes
fresh API+HTML HTTP requests against the SAME immutable committed manifest.
Non-retryable auth/4xx, cache-policy, fingerprint, amount, membership and
rendered-HTML mismatches still fail closed on the first attempt. Exhausted
observer availability uses a fixed safe log code separate from semantic
website parity failure. No new model decisions, historical repricing, extra
financial writes, broker execution or customer emails are authorized.

Staging remains draft PR #329 and production cutover is prohibited. Test
recovery, transient exhaustion with later immutable journal replay, and the
no-retry invariant for 403 and API semantic drift. After exact-head CI passes,
manually deploy ONLY isolated staging cron/observer. If health/parity remain
blocked, preserve all journals, artifacts and prior published states.
Rollback: revert this branch-only retry/diagnostic/test change and redeploy
prior tested staging head. Handbook update required: YES.


## Owner-approved latest Google morning quote policy — 2026-10-29

The owner explicitly accepts Google's latest timestamped quote available during
the 10:00 ET review instead of an exact 09:40 minute close. Policy identifier:
`GOOGLE_LATEST_1000_MODEL_V1`. TWS remains dedicated to VECO day trading.
The prior Yahoo policy and its exact cutoff acceptance remain unchanged.

Only the private staging workbook has a new `Engine 2 Quotes` tab (sheet ID
290100001), A1:F11. Ten exchange-qualified stocks have Google price, actual
tradetime formatted in the workbook's America/New_York timezone, datadelay
and session volume. The provider verifies workbook/tab/timezone/formulas and
reads resolved values through authenticated Sheets API. Missing, invalid,
previous-session, future, non-RTH or >20-minute-old quotes block the review.
Daily volume is explicitly retained as daily volume, never minute trade size.

Frozen prior-session research and exit queues are unchanged. The Google mode
uses the same exits-first fixed-$10K model, immutable prior-state/preparation
checks, transactional recomputation, journal recovery and Sheet/API/HTML parity.
Each model event/lot retains its source quote time and actual decision time;
run-level reference_as_of is the oldest source quote time. Feed quote_times and
EN/RU page notes expose per-stock timing rather than claim a shared 09:40 bar.
No broker fill is asserted. Retry means latest available quote until a commit;
after commit the immutable artifact is replayed, never repriced.

The observer performs a bounded, read-only loopback startup audit of the real\nhealth, API and rendered HTML routes, plus the Google provider; its sanitized\nreceipt records configured policy, email/writer flags and source acceptance.\nThis is internal Render verification, not an external public-network readback.\n\nSet only the isolated cron's VIXALE_V2_STAGING_PRICE_POLICY to the new policy
after exact-head CI passes. Observer writer and email stay disabled. Research
history and prior-session target scanning still use Yahoo; this quote change
does not certify their future availability. Rollback: restore staging policy
DELAYED_0940_MODEL_V1 and redeploy the prior tested branch head; preserve data.
No production merge/cutover, legacy workbook, bridge, TWS subscription, customer
email or scheduler changes. Handbook update required: YES.

## Engine 2 provider fallback investigation — 2026-10-29

The owner permits Google Finance or IB TWS as alternative quote sources if
Yahoo cannot work. Preserve exact completed 09:39-start/09:40-end evidence;
a current or loosely delayed display quote cannot replace it. GOOGLEFINANCE's
documented historical intervals are DAILY/WEEKLY, not minute bars. The existing
bridge quote observer is display-only and has no verified historical-bar route.
IB historical bars require a read-only reachable TWS/IB Gateway session and
appropriate market-data permissions; do not modify the trading bridge or
assume those prerequisites exist. References: Google Docs help 3093281 and
Interactive Brokers TWS API historical-bars / market-data documentation.

The shadow read-only minute probe now adds only a fixed sourceFailure category
when a provider exception occurs: rate limit, access denied, source HTTP error,
invalid chart/sequence/vector/JSON, timeout, or unclassified failure. Raw URLs,
provider text and credentials remain masked. This changes observability only;
no financial decision, price policy, trade, email, workbook or production route.
Verify CI and exact-SHA isolated deployment before diagnosing Render egress.
Rollback: revert this diagnostic change and redeploy staging.
Handbook update required: YES.

## Engine 2 Yahoo minute live-tail repair — 2026-10-29

A read-only MSFT `interval=1m&range=1d` response reproduced
`YAHOO_MINUTE_TIMESTAMP_SEQUENCE_INVALID`: the final timestamp was
2026-10-29T16:49:10Z, matching `meta.regularMarketTime`, after the 16:49:00Z
minute slot. Its OHLC values were identical and volume zero. The adapter
previously rejected the entire series before extracting the exact 09:40 mark.
This reproduces a cause consistent with the morning sanitized source-invalid
logs; the original morning payload was not retained, so its exact shape is
not retrospectively proven.

The adapter excludes only a final, non-minute-aligned live quote with the
exact metadata signature, equal positive OHLC, zero volume, and the same
minute as its preceding slot. It never rounds this quote into a candle.
All actual minute ordering, uniqueness, vector-length, completion, session,
and exact 09:39-start/09:40-end gates remain enforced. Regression tests cover
valid tails, mutated signatures, and missing 09:40 evidence. Replaying the
captured source yields MSFT's 13:40Z close with positive source volume.
A subsequent read-only live-source probe obtained exact 13:40Z marks for all
ten staging symbols (NVDA, AMD, AVGO, MU, AMAT, MSFT, AAPL, ORCL, XOM, CVX).

This is a source-parser fix only. No backdated model decision is authorized;
full publication must be verified in a future valid morning window. Require
exact-head CI success before manually deploying isolated staging. Email stays
disabled; no production, bridge, legacy workbook or scheduler changes.
Rollback: revert this commit on the isolated branch and redeploy staging.
Handbook update required: YES.

## Engine 2 staged morning diagnostic refinement — 2026-10-29

The 2026-10-28 pre-open cron produced repeated verified `PREOPEN_PREPARED`
runs, but 10:00–10:20 ET attempts returned only
`STAGING_VERIFICATION_INCOMPLETE`; the private Sheet remained dated
2026-10-27. The failure's underlying cause was not proven from the sanitized
logs, so no model repair or backdated publication is asserted.

The isolated staging worker now maps only known, fixed failure identifiers to
safe, actionable cron reasons: exact 09:40 bar missing/invalid, Yahoo minute
source unavailable/invalid, immutable pre-open state conflict, incomplete
model evidence, and expired decision window. All unknown provider text stays
masked. The classification changes **diagnostics only**, never eligibility,
scoring, quote acceptance, financial writes, model decisions, emails, or
production. Tests cover expected mappings and malicious secret-bearing input.
The new diagnostic is useful only after GitHub CI and an exact-SHA staging
deployment; it cannot retrospectively identify the October 28 failure.
Do not merge/cut over or touch the legacy workbook/bridge. Rollback: revert
this isolated diagnostic commit and redeploy staging. Handbook update
required: YES.


## Engine 2 CI discovery and sanitized corruption regression — 2026-10-28

Do not infer missing CI from the commit-workflow connector alone: it filters
to pull-request events. Query repository Actions runs by exact head SHA without
an event filter, then inspect the matching run and job conclusion. Head
`d381dc92` had push run `40719650115`; it failed one corruption regression
because the test still expected a raw exception message after the pipeline
adopted secret-safe stage codes. The regression now expects
`STAGING_LEDGER_EXCEPTION` and explicitly proves that corruption causes no
additional Sheet write or email. A provider-error regression also verifies
that private exception text cannot escape the ledger boundary.

The existing branch push workflow runs isolated tests with disposable PostgreSQL
databases and read-only repository permissions. Passing local tests alone does
not establish PostgreSQL integration or real morning publication. Require a
successful Actions run at the exact new head before manually deploying either
isolated Render service; both have auto-deploy off. No production merge/cutover,
legacy workbook, trading bridge, customer email or scheduler change is included.
Rollback: revert this test/documentation commit on the PR branch. Handbook update
required: YES.

## Engine 2 cached pre-open evidence revalidation — 2026-10-28

The isolated staging worker no longer treats an existing
`vixale_v2.preopen_preparations` row as automatically prepared. Before returning
`PREOPEN_PREPARED` for a cached session, it reads the current clean-epoch
predecessor and calls the existing `validatePrepared` contract to verify the
artifact fingerprint, exact NYSE session, preparation time and prior-state
identity. A corrupted, stale, or predecessor-mismatched row now fails closed
rather than reporting a misleading successful morning preparation. The new
regression covers valid cache reuse, tampering, wrong session, changed prior
state, and invalid preparation time. No new scores, decisions, sheet writes,
database migrations, production changes, emails, or broker operations.
Rollback: revert the isolated worker and test commits and redeploy the staging
cron/observer after CI. Handbook update required: YES.


## Engine 2 staging morning block-code propagation — 2026-10-27

The isolated cron now preserves only a fixed set of safe worker block reasons:
`STAGING_CONFIGURATION_INCOMPLETE`,
`STAGING_WORKBOOK_METADATA_UNVERIFIED`,
`PREOPEN_PREPARATION_MISSING`,
`STAGING_WORKBOOK_OR_RUNTIME_UNAVAILABLE`, and
`STAGING_VERIFICATION_INCOMPLETE`. Unknown reasons, including dynamic
`MODEL_CYCLE:` / `SHEET:` / `WEBSITE:` provider messages, remain masked as
`STAGING_RUN_REQUIRES_ATTENTION`. This is an observability-only change:
no evidence gate, trade, workbook, scheduler, secret, email or production
behavior is altered. Tests cover exact safe propagation and malicious or
unclassified reasons. Confirm GitHub CI and the exact isolated Render deploy
before relying on new log diagnostics. Handbook update required: YES.


## Engine 2 pre-open completed-session research repair — 2026-10-27

The pre-open collector reused `analyze()` from the legacy intraday research
script, whose mandatory current-session quote check rejected Yahoo's legitimate
previous-session regularMarketTime before 09:30. Reproduced against real source
data as `Quote is not from today's session`; Render exposed only
`PREOPEN_PREPARATION_FAILED`.

Only `preparePreopen` now selects `completedSessionOnly` analysis. It still
requires at least 200 completed daily bars ending on the exact previous NYSE
session for every stock and benchmark. Current-session bars never enter scoring.
Metrics distinguish `researchDate` from the actual `quoteDate`/`quoteTime`;
pre-open output does not claim a current-session percentage change. The legacy
intraday collector and default runtime retain their existing quote checks.
The research bridge/assessor accepts the explicit research date, with fallback
to the older artifact field for existing immutable evidence compatibility.

Regression tests exercise the actual collector/scorer/preparation path with
previous-session source quotes, Monday and holiday-adjacent sessions, stale
stocks/benchmarks, insufficient history, partial bars, and the 09:30 cutoff.
The shared collector's legacy regression also runs in Engine 2 CI. A read-only
real-source preparation completed for all ten staging stocks at 08:10 ET using
October 26 history. This is not database persistence or morning publication
proof; verify the deployed cron separately. No score weights, entry thresholds,
model price policy, production portfolio, secrets, schedules or email change.

Rollback: revert this patch on the isolated PR branch and redeploy the staging
cron; retain all preparations, journals and model history. Handbook update
required: YES. Production cutover remains prohibited.

## Engine 2.0 safe cron phase diagnostics — 2026-10-26

The isolated staging cron now classifies missing/malformed shadow database URLs
as `SHADOW_DATABASE_REQUIRED`, and unexpected failures as one of the fixed
stages `NYSE_SESSION_UNAVAILABLE`, `STAGING_WORKER_INITIALIZATION_FAILED`,
`STAGING_WORKER_CONFIGURATION_FAILED`, `PREOPEN_PREPARATION_FAILED`, or
`MORNING_REVIEW_FAILED`. It never emits provider exception messages, URL
contents or environment values. These diagnostics distinguish failures that
previously all appeared as `STAGING_RUN_FAILED`; they do not relax evidence
requirements or claim a successful source-backed review. Tests cover malformed
URLs, preopen errors and secret-safe reporting. Shadow deployment must be
verified separately; production/main, the legacy workbook, trading bridge and
customer delivery remain unchanged.


## Engine 2.0 dated benchmark integrity — 2026-10-25

The isolated PR #329 mechanical nine-factor assessor now requires every
candidate and every SPY/QQQ/SMH/XLK/XLE benchmark to belong to the exact
previous completed NYSE trading session, not merely any date before the review.
Benchmark records additionally require the current research date, at least
200 completed daily bars, an approved Yahoo chart source, and finite positive
closing/50-day-average evidence plus finite 20/60-day returns. Missing,
duplicated, stale or wrong-session benchmark evidence blocks the entire score
before any model decision. Weekend and holiday gaps use the maintained NYSE
calendar. This is a fail-closed research-evidence gate, not a scoring-weight
change. No production, workbook, bridge, schedule or email changes.

The isolated staging cron now includes an allowlisted `missingCapabilities` array
when configuration blocks a run. It reveals capability names only, never secret
values or provider errors. Use this to diagnose failed pre-open/10:00 staging
runs; a Render deployment reaching Live is not evidence of successful research
or publication.

## Swing Closed Trades dollar column — 2026-10-12

`lib/swing-leaders-core.js` renders P&L ($) between Return and Entry Date.
Each included public trade uses `$10,000 * (exit_price / entry_price - 1)`
without rounding the return first or using shares. Dollars use two decimals,
explicit profit/loss signs and existing green/red gain/loss classes; mobile
rows retain data-labels and the empty row spans nine columns. Unsupported
prices display a neutral dash rather than fabricated P&L.

This is a read-only website column. Existing realized totals still use the
published return percentages, so summing individually rounded price-ratio
values can differ slightly from the preserved summary. Public Feed membership,
Q/R controls, Sheet formulas, API fields, history and review-aware refresh are
unchanged. Tests cover gains/losses, precision, zero, invalid prices, EN/RU
output, unchanged totals and source immutability. Rollback: revert this commit
and allow the normal main-branch Render auto-deploy.
The owner-copy QA fixture now expects the existing October 12 opening-stop
and immediate below-70 exit text, replacing obsolete daily-close assertions.
Russian assertions inspect rendered markup rather than the translation script.

## Swing morning reliability incident — 2026-10-12

The daily research/model writer is a ChatGPT task, not the website or the
publication QA workflow. The October 12 primary task reported a platform safety
rejection of its multi-sheet transaction, then disabled itself; the recovery
task reported re-enabling it. Fail-closed must withhold unverified changes and
delivery, never disable future schedules. The three retained prompts now state
that rule explicitly, limit transient retries, require full-date Resend history
pagination, preserve atomic writes/formulas, and identify independent DATA,
PUBLICATION, and DELIVERY results. A platform safety rejection is not a transient
API error and must not be bypassed.

Publication QA uses `scripts/qa-swing-publication-retry.js`: up to four direct
parity attempts with 60-second spacing and a 70-second per-process deadline.
The workflow serializes its own checks without canceling a running check and
retains dated JSON evidence for 30 days. Exhausted attempts keep the job failed.
This concurrency group locks only publication QA, not ChatGPT portfolio writes.
It does not certify research, formula integrity or Resend delivery, and it does
not generate scores, trade decisions, missing equity rows, or email.

Direct production checking on October 12 passed same-snapshot/cache/history
checks but rejected the expected date: production and the source workbook were
still October 9. Render was live on `75b0d33150e3017caf19e37791bc770c6ef3bd18`.
Resend showed the October 8 and 9 morning reports eventually delivered at
22:26:37Z and 22:40:12Z respectively; no October 12 report was found in the
date-covered history. Routine delivered system tests do not prove report delivery.

Remaining architecture gap: no approved executable research producer, durable
shared writer lock or transactional report outbox exists in this publication
runner. Prompt edits cannot guarantee those mechanisms or resolve a platform
safety block. Do not claim end-to-end stabilization until a verified research
artifact, atomic ledger commit, current-date production parity, and accepted /
delivered Resend record all pass. Existing weekday QA still needs an authoritative
market-calendar gate before treating every holiday date as a missing review.

Rollback: revert the publication-retry workflow/script/test/handbook commit and
restore the saved pre-change prompts. No workbook or broker rollback is required.

**Project:** Vixale Ecosystem (VECO)  
**Status:** Living canonical reference  
**Last updated:** 2026-10-07
**Owner:** Viktor / Vixale  
**Canonical Git location:** `/docs/VECO_DEVELOPER_HANDBOOK.md`  

> **Rule:** Any architectural change, routing change, schema change, deployment change, naming change, or newly discovered gotcha must update this handbook in the same patch. The Git version is the single canonical reference; conversational memory is auxiliary.

---

## 1. Purpose and Scope

**VECO** means the complete Vixale production ecosystem:

- TradingView strategy alerts
- Render / Node.js webhook and website service
- Telegram signals
- Google Sheets trade ledger
- Vixale website and private dashboard
- Local FastAPI IB bridge
- Interactive Brokers / TWS execution

This document is the canonical memory for the project. It should be read before production changes.

This handbook does **not** replace source code. When this document conflicts with deployed code, the deployed production code is the immediate source of truth and the conflict must be resolved in this handbook.

---

## 2. Non-Negotiable Architecture Rules

### 2.1 Execution-first publishing

VECO must not publish a position as OPEN until TWS confirms a real fill.

Expected flow:

```text
TradingView alert
→ Render accepts payload
→ Render forwards to local IB bridge
→ IB bridge submits order to TWS
→ TWS confirms fill
→ IB bridge sends callback to Render
→ Render publishes Telegram / Sheets / dashboard OPEN
```

A submitted, pending, rejected, blocked, or unfilled broker order must not appear as an OPEN trade.

### 2.2 No fake closes

A close alert must not create a closed trade unless the bridge confirms a real broker close fill or a managed target fill.

If the broker is already flat and no matching open row exists, the close must be ignored rather than creating a duplicate or fake result.

### 2.3 Surgical production changes

Production patches should:

- modify the smallest possible surface;
- preserve existing routes and payload contracts;
- avoid rewriting working systems;
- avoid touching website forms, login, dashboard, Sheets, Telegram, or TWS unless required;
- include a complete final file, not a code snippet;
- preserve backward compatibility with existing TradingView alerts whenever possible.

### 2.4 Stock-only production

Current production execution is stock-only. Futures support is postponed until explicitly approved.

---

## 3. Current Production Systems

### 3.1 Vixale Prime (internal Shrek)

**Public VECO name:** Vixale Prime
**TradingView strategy:** `Shrek 1.4`
**Internal strategy ID:** `SHREK_1_4`
**Variant field:** not used

Logic:

```text
SuperTrend flip
→ freeze broken SuperTrend level and ATR(14)
→ wait for pullback touch
→ require reclaim on candle close
→ market entry
→ attached ATR target in TWS
→ close on target, internal opposite SuperTrend flip, or bridge watchdog at 15:59 ET
```

Telegram lifecycle:

```text
🟢 / 🔴 Vixale Prime opened LONG / SHORT
🎯 Vixale Prime hit target
🛑 Vixale Prime hit Stop Loss
⏰ Vixale Prime EOD close
```

Opening Telegram messages include:

- Entry
- Target
- Stop Ref
- Quantity

### 3.1.1 Vixale Prime / Shrek 1.4 naming contract

TradingView and VECO use one canonical strategy identity:

```text
Visible TradingView title: Shrek 1.4
Payload strategy ID: SHREK_1_4
```

The Pine payload does not send a `variant` field. Render and the local bridge recognize
`SHREK_1_4` directly. Legacy Shrek/Opposite-Flip identifiers remain accepted only so
already-created old alerts can be retired safely. These internal and TradingView identities
remain unchanged; only public rendering uses `Vixale Prime`.

### 3.2 Vixale Edge (internal Fiona)

**Public VECO name:** Vixale Edge
**Canonical Pine source:** `/pine/Vixale_Edge_Limit_Pullback_v1_1.pine`
**TradingView title:** `Vixale Edge 1.1`
**Internal strategy:** `VX_ST_OPPOSITE_FLIP_ALWAYS_IN_MARKET_FIONA_v1`
**Internal variant:** `FIONA_LIMIT_PULLBACK_ATR_TARGET`

Logic:

```text
SuperTrend flip
→ require matching completed 1H and completed 4H SuperTrend bias
→ only a confirmed RTH bar before the deterministic closing bar may create a setup
→ freeze Flip Close or Broken STL anchor
→ freeze ATR(14)
→ publish PENDING_SETUP with a stable setup_id
→ place resting TradingView limit order
→ on TradingView historical/live limit fill, send SETUP
→ bridge executes TWS MARKET entry
→ broker-confirmed ENTRY_FILL moves Pending to Open
→ attach frozen ATR target
→ close on target or internal confirmed-RTH opposite SuperTrend flip
```

Part 3A bridge isolation makes Vixale Edge an explicit execution family before
generic Opposite Flip classification. An Edge `SETUP` represents a
TradingView-virtual limit fill and may create only one ordinary broker MARKET
position per symbol across all timeframes, with the frozen GTC ATR target.
Before submission, the bridge requires the broker position to be flat, no
active managed Edge record for the symbol, and no prior submitted record for
the same `setup_id`. Edge never uses Prime/Shrek reversal-delta math and never
sweeps symbol orders through the generic Opposite Flip path.

The frozen Edge target is mandatory before any broker action. It must be finite
and positive, above entry for LONG, below entry for SHORT, and uses `GTC`.
Missing, zero, non-finite, or directionally invalid targets create no parent or
target order and cancel no existing protective order.

Blocked Edge setups place no broker order and return a publication-only,
`PENDING_ONLY` `CANCEL` with the original `setup_id`:

```text
EDGE_TARGET_REQUIRED
EDGE_ENTRY_BLOCKED_EXISTING_POSITION
EDGE_DUPLICATE_ACTIVE_SETUP
```

An Edge pending setup exists only while its original direction remains
confirmed by both completed 1H and completed 4H SuperTrend bias. Loss of either
confirmation, an opposite primary flip, or RTH expiry cancels the virtual entry
and planned target, publishes exactly one `PENDING_ONLY` `CANCEL`, clears every
pending variable, and removes the orange Pending line. A canceled setup cannot
reactivate when HTF bias later returns; a new setup requires a new fully
qualified primary flip. The legacy `Use 1H + 4H SuperTrend Bias` input remains
for UAM/settings compatibility; disabling it fails closed by preventing new
pending setups and never bypasses confirmation.

For 15-, 30-, 45-, and 60-minute charts, Pine identifies the deterministic
final custom RTH bar from `time()` and `time_close()` calls that explicitly use
the `09:30-16:00` session and `America/New_York`. TradingView constructs that
custom-session bar representation independently of the chart's regular- or
extended-hours alignment, so the final custom bar closes exactly at the
session's 16:00 boundary. The detector does not use the chart `time_close`
variable or infer the final bar from timeframe duration. It publishes
`UNFILLED_BY_MARKET_CLOSE` once and leaves open positions and their GTC targets
untouched. A stored New York session date provides a fail-closed next-session
fallback: missing-date or prior-date pending state is canceled before it can
work in a later session.

Render provides an independent fail-safe for the same virtual Pending state.
On process startup and every five minutes thereafter, `app.js` reads only the
`Pending` worksheet. It classifies Edge rows with the existing lifecycle
helpers and derives their New York session date from immutable
`flip_bar_time`, falling back to the timestamp embedded in the exact
`setup_id`. It never uses the mutable worksheet update timestamp as the sole
staleness source. A row from the current New York date is eligible only at or
after 16:00 ET; a row from an earlier date is eligible immediately because its
session is already complete. Eligible rows are re-read, revalidated, and
deleted by exact `setup_id`.

This cleanup does not synthesize a `CANCEL` webhook or run `processLedger`.
Consequently it sends no Telegram message, forwards nothing to the bridge,
performs no IB/TWS action, and does not read or mutate Trades, Open Positions,
Closed Trades, Prime/Shrek state, or active GTC targets. One process-wide
Pending-sheet mutation serializer covers the cleanup's complete
read/classify/re-read/validate/delete transaction and every existing Pending
upsert, exact setup removal, and symbol/side cleanup. Cleanup uses internal
unlocked helpers while it owns that serializer, preventing nested-lock
deadlocks. A webhook cannot shift Pending row numbers between cleanup
validation and deletion; unrelated Open Positions and Closed Trades operations
are not locked. The scheduler's separate in-flight guard still prevents
overlapping cleanup passes, and deleting an already-removed `setup_id` remains
a harmless no-op. The immediate startup pass supplies restart and after-close
catch-up even when the TradingView alert is stopped or its snapshot never
executes the Pine final-bar logic.

An already-open Edge position is not closed at EOD. Its attached ATR target uses
`GTC`, remains active across sessions, and the payload declares
`eod_policy=NO_EOD_CLOSE`. The bridge marks only Vixale Edge profit-target
limit orders with IB `outsideRth=true`, so the same frozen target may execute
during IB-supported pre-market and after-hours sessions as well as RTH. The
same flag is preserved when a partial entry fill requires the target to be
repaired to the actual broker position. Edge entries and Stop Loss market
closes remain RTH-gated.

This GTC + `outsideRth` contract does **not** claim access to IBKR's separate
Overnight venue (approximately 20:00-03:50 ET). IBKR Overnight / Overnight+Day
orders are DAY-style orders and do not support GTC persistence. Supporting that
venue for a multi-day Edge position would require a separate durable
cancel/replace or daily target-rearm lifecycle with exact target identity and
race-safe reconciliation; that lifecycle is not implemented by this change.
There is no Edge Pine EOD-close option or next-day position reset.

Part 3B distinguishes ordinary and closing-bar Stop Loss signals:

```text
confirmed RTH flip with time_close < 16:00 ET
-> close_execution_policy=IMMEDIATE_RTH
-> bridge runs the existing Part 3A close sequence immediately

confirmed flip on the bar whose time_close reaches 16:00 ET
-> close_execution_policy=NEXT_RTH_OPEN
-> signal_at_rth_close=true
-> durable QUEUED_NEXT_RTH_OPEN bridge reservation
-> no target cancellation or close order that day
-> scheduler resumes at the next IB-confirmed stock RTH session
```

The queued payload retains the exact `setup_id`, `signal_session_date`, and
`signal_bar_time`, with reason `STOP_LOSS_SIGNAL_AT_RTH_CLOSE`. Pine emits it
once per active setup and closing bar, creates no opposite pending setup, and
does not cancel the active GTC target. Pending-only
`UNFILLED_BY_MARKET_CLOSE` cancellation remains unchanged.

For Strategy Tester parity, `process_orders_on_close=false`; ordinary pre-close
Stop Loss calls use `immediately=true`, while the closing-bar market exit is
submitted without immediate fill so the broker emulator fills it on the next
available bar open. Next-RTH-open parity therefore requires an RTH-only chart
and session. If extended-hours bars are enabled, TradingView may fill the queued
`strategy.close` on the next extended-hours bar rather than the 09:30 ET RTH
open. The live bridge remains gated by the authoritative IB stock RTH session.
This is a bar-based emulator approximation, not universal tester/live parity:
it cannot model the bridge's IB holiday/session verification, overnight target
race, or exact TWS execution price.

Telegram lifecycle:

```text
🟣 Vixale Edge opened LONG / SHORT
🎯 Vixale Edge hit target
🛑 Vixale Edge hit Stop Loss
```

The purple circle identifies Vixale Edge. Direction is written explicitly.
`PENDING_SETUP`, pre-broker `SETUP`, and `CANCEL` remain available to the
Sheets/site lifecycle but are Telegram-silent. Telegram OPEN is published only
from broker-confirmed `ENTRY_FILL`; target and Stop Loss messages likewise
remain broker-confirmed. The internal Fiona identifiers remain unchanged.

For a new Vixale Edge `PENDING_SETUP`, the JSON `stop` field contains the
current primary SuperTrend `stLine` on the confirmed flip bar: the current
green/bullish value for LONG and the current red/bearish value for SHORT. This
value is a candle-close threshold/reference, not a native TWS stop order.
Broker-confirmed Telegram OPEN renders it as `Close Under <value>` for LONG
and `Close Over <value>` for SHORT.

The frozen `broken_stl` value remains in raw payload data, setup state, the
status table, and the optional `Broken STL` entry-anchor calculation. It is no
longer drawn as a gray chart line. The legacy TradingView input title
`Show Broken STL + Limit Entry` remains unchanged for UAM automation
compatibility and now controls only the orange pending limit line.

### 3.3 Elvis

**Public VECO name:** Elvis  
**System:** EMA Cross Pullback  
**Status:** Paused

Existing classification and lifecycle must remain backward compatible.

---

## 3A. Forward-Test Engineering Integrations (Not Production)

### SMIO_RSI experimental demo contract — 2026-10-13

Trading Lab has not issued a research freeze or production approval. The owner
separately confirmed the experimental contract
`SMIO_RSI_PINE01_TV_EQUITY_EXACT_DEMO_20261013`: unchanged Pine v0.1 trading
logic, TradingView 10% equity sizing from $1,000,000 initial chart capital,
fractional shares rejected without rounding, and orders only on the verified
shared simulated TWS session. This authorizes Engineering demo integration and
deployment; it does not authorize real-money trading or claim Pine/NT8 parity.
See `docs/SMIO_RSI_INTEGRATION_REVIEW.md` for source/install/deploy evidence.

The original research profile remains preview-only. The additive UAM profile
`smio_rsi_demo.json` uses the existing selected/bulk workflow and requires both
`/health/smio-demo` and loopback `/ib/smio-demo-status` to report the exact ready
contract before creation. Every chart verifies $1m/10% Properties, exact Excel
Inputs and an atomic source/settings snapshot. User criteria, alert ledgers,
Prime/Edge profiles and existing research Pine are preserved. The demo Pine
changes only its title and transport marker; the behavior-equivalence test
removes those lines and compares the entire remaining source.

The existing `/tv` route admits only strict tagged demo signals, records durable
event identities, and defers trade publication until authenticated broker fills.
Old/partial SMIO identities and LIVE mode remain rejected before generic routing.
Callbacks use the existing quote-bridge key in a header; no new key or secret in
payloads. Confirmed records display `SMIO_RSI Demo`, with actual execution qty,
weighted fill prices, exact setup ownership and existing publication deduplication.

`bridge/smio_demo_adapter.py` reuses the same core IB client and lock. Its local
`smio_demo_config.json` attests the observed simulated UI/account and references
UAM's snapshot directory; account identity is never an extra UAM setting or Git
artifact. Durable `smio_demo_journal.json` writes intent before mutation. Exact
SMIO entry/target/close references, execution history coverage, position proofs,
partial parent/target/close handling, cancellation confirmation and ordered
outbox delivery prevent symbol fallback, reversals and duplicate retries. A
foreign execution cancels only the stale owned target and reserves the setup for
review. Unproven restart history remains blocked. No broker record is fabricated.

Existing risk caps apply. The SMIO demo close path independently requires
confirmed stock RTH even when the shared bridge's optional
`BLOCK_MARKET_CLOSES_OUTSIDE_RTH` switch is false. Outside-RTH close intent
remains durable and retains the exact target until the next permitted RTH; the
signal timestamp is preserved. This is a demo execution guard only, not a change
to the research Pine exit condition or Prime/Edge behavior. Retry of a terminal failed/partial market close is capped at two
replacements and requires fresh exact executions and remaining-position proof.
Ambiguous submission/ownership remains reserved for operator review, never blindly
resubmitted. Fractional chart quantities and broker-invalid target increments can
prevent execution; Engineering does not round shares or silently change targets.

ADR: use a strategy-specific lifecycle adapter on the shared session because the
existing SMI executor requires a target and cannot represent RSI-only exits.
Deployment uses the existing bridge script's compile/backup/restore/restart path,
including all imported adapters. Rollback restores the dependency set together;
never discard a demo journal/outbox with unsettled broker state. Source inclusion
is not deployment proof; the integration review records rollout separately.

### 3A.1 SMI Histogram v0.4-FWD

**Research freeze:** `SMI Histogram Strategy v0.4-FWD`
**Engineering system ID:** `VIXALE_SMI_FWD`
**Engineering strategy ID:** `SMI_HISTOGRAM_V0_4_FWD`
**Canonical forward-test Pine:** `/pine/SMI_Histogram_v0_4_FWD_UAM.pine`
**Repository status:** forward-test integration only; this section is not evidence of merge, deployment, or TWS activation.

Trading Lab owns the frozen research behavior. Engineering must not derive, optimize,
or reinterpret SMI signals, histogram state, cycle rules, MTF votes, stop rules,
ATR targets, session rules, or signal timing. The UAM layer serializes and executes
only an already-valid frozen research event.

The Engineering transport contract is:

```text
BUY        -> SETUP / LONG
SELL       -> SETUP / SHORT
EXIT_LONG  -> CLOSE_STOP / LONG
EXIT_SHORT -> CLOSE_STOP / SHORT
EOD_FLAT   -> EOD_CLOSE / active side
```

Live sizing is owned by TradingView Strategy Properties. The Pine strategy uses
`strategy.percent_of_equity` with `default_qty_value=3`. At the valid entry event,
Pine snapshots the corresponding whole-share quantity from
`strategy.default_entry_qty()` and serializes that integer as `qty` with
`qty_source="TV Strategy Properties"` and `position_size_pct=3`. Render and the
bridge must never recalculate the percentage, substitute `BRIDGE_DEFAULT_QTY`, or
execute a missing/invalid SMI quantity. If `strategy.default_entry_qty()` does not
produce at least one whole share, Pine emits no UAM entry alert; Engineering must
never synthesize a one-share fallback.

The ATR target is calculated and frozen by the approved Pine research event before
transport. Engineering does not recompute ATR or target logic. SMI entries serialize
as broker `MARKET` entries with the frozen positive directional target attached as
`GTC`.

Render treats `VIXALE_SMI_FWD` as an exact execution-first family. It validates the
system/strategy/research identity, stock-only contract, canonical `setup_id`, 3%
quantity provenance, signal/event/side mapping, entry order type, and target TIF.
TradingView entry/close alerts are forwarded to the local bridge first; public
OPEN/CLOSE publication requires broker callback evidence. Missing or inconsistent
execution identity, fill quantity, fill price, target order identity, close order
identity, or broker-flat evidence fails closed.

The local bridge preserves the pre-SMI Prime/Edge implementation in
`/bridge/ib_bridge_core.py`. `/bridge/ib_bridge.py` is a wrapper that installs
`/bridge/smi_forward_adapter.py`; payloads outside `VIXALE_SMI_FWD` delegate to the
pre-existing core unless an active SMI-managed symbol must be protected from a
foreign broker-mutating action.

SMI ownership is symbol-safe and fail-closed. Entry is refused when TWS already has
a position, bridge managed state, or working orders for the symbol. An accepted but
not-yet-filled SMI entry also reserves the symbol in-process until its exact broker
entry reaches a proven terminal state, so a lagging open-orders snapshot cannot admit
a duplicate SETUP. An SMI exit must
match the active managed SMI `setup_id` and side, prove the exact managed target,
and refuse unrelated working orders before any cancellation/market close. Ambiguous
broker state produces no speculative broker action. If a partial target fill and
market remainder create mixed execution evidence, the remaining broker position may
be flattened only after synchronization, while automatic public close publication is
withheld for evidence-safe manual reconciliation.

Promotion remains a separate gate:

```text
Research Freeze v0.4-FWD
-> Engineering/UAM integration
-> regression verification
-> PR
-> explicit merge/deployment approval
-> paper/shadow or forward-test activation as approved
```

No Engineering transport change may silently modify the frozen trading behavior.
Any required strategy-logic change returns to Trading Lab as a new validated version.

---

## 4. Canonical Production Files

### 4.1 Render / website / Telegram / Sheets service

Current confirmed production baseline after the Fiona/Shrek classification and Telegram lifecycle patch:

```text
GitHub repository: ipotrader22-cloud/tv-telegram-bot
Production branch: main
Canonical repository path: /app.js
Local clone: C:\Users\tradi\Documents\GitHub\tv-telegram-bot
SHA-256: E0D8A90787C89CE54545C6CDA58A0DD9D312005C94F73DF884EE21135A342D96
Line count: 8,160
Verified: 2026-07-26
```

Verified features in this exact snapshot:

- `FIONA_LIMIT_PULLBACK_ATR_TARGET` classification;
- `🟣 Vixale Edge opened LONG/SHORT`;
- Vixale Edge target, Stop Loss, and EOD lifecycle messages;
- direction-aware `Close Under` / `Close Over` thresholds in Vixale Edge
  pending/open messages, while Vixale Prime retains `Stop Ref`;
- separate Vixale Prime opening messages preserved.

Delivery convention when a direct file artifact is needed:

- deliver production `app.js` as `.txt`;
- provide a direct download link;
- do not treat a chat artifact as canonical after the Git commit exists.

### 4.2 Local IB bridge

Current production bridge:

```text
ib_bridge.py
Source snapshot: ib_bridge(6).py
SHA-256 snapshot: bb8c7ca499312a1798c6c2b940680e07e55259e5fba7d99a28fe5a5a3cddac6a
```

The sanitized, reviewable bridge source is versioned at
`/bridge/ib_bridge.py`. Local deployment remains
`C:\ib_bridge\ib_bridge.py`. Use `/scripts/deploy-ib-bridge.ps1` to compile,
back up, copy, restart only an identifiable existing bridge process, and verify
`/ib/status`.

Known local deployment directory:

```text
C:\ib_bridge\
```

### 4.3 TradingView Pine sources

Shrek source snapshot:

```text
Shrek_1_4.pine
Strategy title: Shrek 1.4
Payload strategy ID: SHREK_1_4
Variant field: not used
```

Vixale Edge canonical source:

```text
pine/Vixale_Edge_Limit_Pullback_v1_1.pine
Strategy title: Vixale Edge 1.1
Internal strategy: VX_ST_OPPOSITE_FLIP_ALWAYS_IN_MARKET_FIONA_v1
Internal variant: FIONA_LIMIT_PULLBACK_ATR_TARGET
```

---

## 5. Logical Architecture

```text
┌──────────────────────────┐
│ TradingView strategy     │
│ alert() JSON payload     │
└─────────────┬────────────┘
              │ POST /tv
              ▼
┌──────────────────────────┐
│ Render app.js            │
│ - validates/classifies   │
│ - forwards to bridge     │
│ - serves website         │
│ - handles callbacks      │
└─────────────┬────────────┘
              │ POST BRIDGE_URL/tv
              ▼
┌──────────────────────────┐
│ Local FastAPI bridge     │
│ - safety checks          │
│ - TWS order placement    │
│ - fill monitoring        │
│ - forced EOD             │
└─────────────┬────────────┘
              │ IB API
              ▼
┌──────────────────────────┐
│ IBKR / TWS               │
│ source of execution truth│
└─────────────┬────────────┘
              │ confirmed callback
              ▼
┌──────────────────────────┐
│ Render app.js            │
│ - Telegram               │
│ - Google Sheets          │
│ - Dashboard              │
└──────────────────────────┘
```

---

## 6. Repository / Folder Structure

VECO is currently deployed across multiple locations rather than one fully standardized monorepo.

### 6.1 Render application repository

Canonical repository:

```text
ipotrader22-cloud/tv-telegram-bot
```

Known production layout:

```text
tv-telegram-bot/
├── AGENTS.md               # Persistent Codex operating and safety instructions
├── app.js                  # Express server, routes, Telegram, Sheets, dashboard, website
├── package.json            # Node dependencies and start command
├── docs/                   # Living project documentation
│   └── VECO_DEVELOPER_HANDBOOK.md
└── environment variables   # Configured in Render dashboard, never committed
```

Local Windows clone:

```text
C:\Users\tradi\Documents\GitHub\tv-telegram-bot
```

The complete root tree and package scripts should be refreshed here after a dedicated repository audit.

### 6.2 Local bridge

Known layout:

```text
C:\ib_bridge\
├── ib_bridge.py
├── .env
├── vixale_managed_positions.json
└── startup / PowerShell scripts
```

Known startup script:

```text
Vixale_AutoStart_v3.ps1
```

Known Windows Task Scheduler behavior:

- launches TWS;
- launches ngrok;
- launches the bridge;
- may leave visible PowerShell windows because of `-NoExit`;
- TWS may still require manual password entry after a reboot.

### 6.3 TradingView Alert Machine

FAM is separate from VECO runtime, but feeds Fiona alert creation.

Known local folder:

```text
C:\Users\tradi\Downloads\Fiona_Alert_Machine_v1.2_PF2_PythonFix\
└── fiona_alert_machine_v1_1\
    ├── Fiona_Alert_Machine.py
    ├── fiona_core.py
    ├── tv_automation.py
    ├── output\
    ├── automation_screenshots\
    ├── tv_profile\
    └── .venv\
```

`tv_profile` contains private TradingView session data and must not be uploaded publicly.

---

## 7. Configuration Locations

## 7.1 Render environment variables

Configuration lives in the Render service environment, not in source code.

Important categories:

### Telegram

```text
TELEGRAM_TOKEN
CHAT_ID
ADMIN_CHAT_ID
```

### Google Sheets

```text
GOOGLE_SHEET_ID
GOOGLE_SERVICE_ACCOUNT_JSON
```

### Dashboard and website

```text
DASHBOARD_KEY
SITE_BASE_URL
RESEND_API_KEY
EMAIL_FROM
PASSWORD_REQUEST_BCC
TURNSTILE_SITE_KEY
TURNSTILE_SECRET_KEY
OPTION_PROOFS_DIR
```

### Bridge forwarding and safety

```text
BRIDGE_URL
BRIDGE_FORWARD_ENABLED
BRIDGE_DRY_RUN
BRIDGE_ALLOW_MANUAL_TESTS
MAX_BRIDGE_QTY
BRIDGE_DEFAULT_QTY
BRIDGE_ALLOWED_SYMBOLS
WEBHOOK_INBOX_RETRY_INTERVAL_MS
WEBHOOK_INBOX_BACKOFF_BASE_MS
WEBHOOK_INBOX_BACKOFF_MAX_MS
WEBHOOK_INBOX_READ_COOLDOWN_BASE_MS
WEBHOOK_INBOX_READ_COOLDOWN_MAX_MS
WEBHOOK_SETUP_EXECUTION_MAX_AGE_SECONDS
WEBHOOK_INBOX_SPOOL_FILE
```

For production, the webhook ingress spool must live on durable storage. When
`WEBHOOK_INBOX_SPOOL_FILE` is not explicitly configured and the Render
persistent disk is mounted at `/var/data`, the server defaults to
`/var/data/vixale_webhook_inbox_spool.json`. Development/test environments
without that mount fall back to the OS temporary directory.

Never put secrets into this handbook.

## 7.2 Local bridge `.env`

Current critical values include:

```text
IB_HOST=127.0.0.1
IB_PORT=7497
IB_CLIENT_ID=77
ENTRY_ORDER_TYPE=MARKET
ALLOW_FUTURES=false
```

Forced EOD production configuration:

```text
FORCE_EOD_FLATTEN_ENABLED=true
FORCE_EOD_FLATTEN_TIME=15:59
FORCE_EOD_FLATTEN_TIMEZONE=America/New_York
FORCE_EOD_BLOCK_NEW_STOCK_ENTRIES_AFTER=15:59
FORCE_EOD_WEEKDAYS_ONLY=true
FORCE_EOD_SCHEDULER_POLL_SECONDS=5
BLOCK_MARKET_CLOSES_OUTSIDE_RTH=false
```

Other important bridge controls:

```text
DRY_RUN
RENDER_WEBHOOK_URL
MAX_ORDER_NOTIONAL
MAX_SHARE_QTY
DEFAULT_STOCK_QTY
ALLOW_SHORTS
ORDER_CONFIRM_DELAY
PARTIAL_FILL_GRACE_SECONDS
ENABLE_EXECUTION_FILL_MONITOR
ENABLE_TARGET_FILL_MONITOR
ENABLE_MANAGED_TARGET_RECONCILE
MANAGED_POSITIONS_FILE
CANCEL_ORPHAN_TARGETS_AFTER_FLAT
ENABLE_RENDER_FLAT_RECONCILE
ENABLE_RENDER_OUTBOX_RETRY
RENDER_OUTBOX_FILE
RENDER_OUTBOX_RETRY_SECONDS
RENDER_OUTBOX_BACKOFF_BASE_SECONDS
RENDER_OUTBOX_BACKOFF_MAX_SECONDS
```

## 7.3 TradingView alert configuration

Live strategy alerts use:

```text
Condition: the strategy name
Trigger: alert() function calls only
Webhook: https://www.vixale.com/tv
Expiration: Open-ended
```

Important: TradingView alerts store a snapshot of the strategy and its settings
at creation time. Changing chart source, settings, symbol, or interval later
does not update an existing alert. An alert may therefore remain active while
its server-side snapshot differs from the visible chart instance. This is a
possible diagnostic branch, not proof of any specific missed alert. Recreate
the alert after every approved Pine lifecycle deployment so the active
snapshot uses the reviewed source and settings.

---

## 8. Event and Payload Contract

Core payload fields:

```json
{
  "source": "TradingView",
  "strategy": "...",
  "variant": "...",
  "event": "SETUP",
  "sec_type": "STK",
  "asset_class": "STOCK",
  "symbol": "SOXL",
  "exchange": "SMART",
  "currency": "USD",
  "side": "LONG",
  "entry": 41.90,
  "price": 41.90,
  "target": 43.20,
  "target_tif": "GTC",
  "stop": 40.75,
  "qty": 100,
  "profile": "SOXL_45_FIONA_LIMIT",
  "timeframe": "45",
  "target_type": "ATR_LIMIT_OPPOSITE_FLIP",
  "stop_type": "OPPOSITE_SUPERTREND_FLIP_CLOSE",
  "eod_policy": "CLOSE_1600_ET",
  "reason": "..."
}
```

### 8.1 Event mapping

```text
SETUP / ENTRY      → SETUP
PENDING_SETUP      → PENDING_SETUP (Vixale Edge publication only)
ENTRY_FILL / FILL  → FILL
TP / TARGET        → TP
CLOSE_STOP / STOP  → SL internally
EOD_CLOSE          → EOD
CANCEL              → CANCEL
RECONCILE_FLAT      → silent reconciliation
STOP_REF_UPDATE     → silent stop-reference update
EXTERNAL_CLOSE      → broker-confirmed Vixale Edge or Prime Manual Close
```

Vixale Edge payload version 2 uses `system_id=VIXALE_EDGE` and a deterministic
`setup_id`:

```text
VIXALE_EDGE:<symbol>:<timeframe>:<LONG|SHORT>:<flip_bar_time>
```

The same ID is retained across `PENDING_SETUP`, submitted `SETUP`, confirmed
`ENTRY_FILL`, EOD `CANCEL`, and replacement cleanup. `PENDING_SETUP` and
`cancel_scope=PENDING_ONLY` are publication-only and are never forwarded to the
IB bridge. An identified `SETUP` preserves the exact Pending row until the
broker returns `ENTRY_FILL`; the fill removes that row by `setup_id` and creates
Open once. Legacy Edge alerts without `setup_id` remain supported.

For `source=TradingView`, `system_id=VIXALE_EDGE`, `payload_version=2`, the
canonical `setup_id` is also the durable admission identity. Render validates
that its symbol and side agree with the explicit payload and derives the
timeframe segment when the redundant `timeframe` field is absent. Valid
`PENDING_SETUP`, `SETUP`, `CANCEL` with `cancel_scope=PENDING_ONLY`, and
`CLOSE_STOP` deliveries do not depend on optional Fiona profile/classifier
fields for admission. A valid JSON object received through a text content type
is normalized to the same object contract before recognition. Render accepts
the raw body as an already-parsed object, a JSON string, or a UTF-8 Buffer only
when decoding produces one JSON object; arrays and malformed input are never
promoted to an Edge lifecycle payload.

`ENTRY_FILL` remains a broker-only event and is not part of that TradingView
allowed-event set. `make_entry_fill_payload()` explicitly changes the copied
SETUP source to `IB_BRIDGE`, preserves the canonical identity and target, derives
a missing timeframe from `setup_id`, and publishes actual IB fill price,
quantity, entry execution identity, and entry/target order evidence. Render does
not promote a `source=TradingView` ENTRY_FILL even if every IB-looking field is
present. A complete broker callback removes only its exact Pending `setup_id`,
creates Open and Trades once, publishes Telegram once, and is never forwarded
back to the bridge.

Edge `PENDING_SETUP` and every pending-only `CANCEL` update Google Sheets and
the website/dashboard but never publish to Telegram. A TradingView `SETUP`
continues to be forwarded to the bridge without public OPEN publication.
Telegram OPEN begins only after the broker-confirmed `ENTRY_FILL` callback.

For a newly created Edge `PENDING_SETUP`, `stop` is the current primary
SuperTrend `stLine` from the confirmed flip bar. LONG carries the current
bullish/green threshold and SHORT carries the current bearish/red threshold.
The separate `broken_stl` field retains the frozen prior SuperTrend value used
by the optional Broken STL limit-entry anchor.

For internal Shrek/Fiona processing, `CLOSE_STOP` still means the broker-confirmed
opposite SuperTrend flip close. The raw event and stored Sheets event
`FLIP_CLOSE` remain unchanged for compatibility. Telegram, website, and dashboard
render either value publicly as `Stop Loss`, including historical rows read from
old raw JSON; no historical Sheets rows are rewritten.

### 8.2 Strategy classification precedence

This ordering is critical:

1. Detect Vixale Edge using `system_id=VIXALE_EDGE`, variant
   `FIONA_LIMIT_PULLBACK_ATR_TARGET`, strategy
   `VX_ST_OPPOSITE_FLIP_ALWAYS_IN_MARKET_FIONA_v1`, or a supported legacy
   Fiona Limit marker.
2. Detect Vixale Prime / Shrek generic Opposite Flip.
3. Detect Elvis / EMA Pullback.
4. Detect other or older Vixale families.

**Gotcha:** Shrek and Fiona currently share a generic `strategy` identifier containing `VX_ST_OPPOSITE_FLIP_ALWAYS_IN_MARKET`. Fiona must be identified by its specific `variant` before the generic Shrek classifier runs.

`is_opposite_flip_payload()` explicitly returns false for Edge. This is an
execution boundary, not only a public-label distinction.

### 8.3 Vixale Edge broker-flat callback contract

The bridge classifies a managed Edge position that becomes broker-flat by
positive execution evidence:

1. Exact managed target order/execution Filled → `TP`, actual price/quantity,
   reason `IB_TARGET_EXECUTION_CONFIRMED`.
2. Exact bridge Stop Loss close execution Filled → `CLOSE_STOP`, actual
   price/quantity, reason `IB_STOP_CLOSE_EXECUTION_CONFIRMED`.
3. One unambiguous post-entry, non-managed closing execution is proven →
   `EXTERNAL_CLOSE`, public `Manual Close`, actual price/quantity, reason
   `IB_POSITION_FLAT_EXTERNAL_EXECUTION`.
4. None or more than one of those evidence classes is proven → no callback;
   managed state remains for a later evidence refresh or manual review.

A flat position, missing/non-working target, stored target price, or market
touch is not TP evidence. Broker identity uses strongest-ID precedence:

1. If the managed record has `permId`, the execution must match that exact
   `permId`; a matching `orderRef` cannot override a mismatch.
2. Otherwise, if it has `orderId`, the execution must match that exact
   `orderId`.
3. Only legacy records without either strong ID may fall back to `orderRef`.
   That fallback additionally requires exact symbol and closing action,
   sufficient quantity, an execution timestamp at or after
   `entry_filled_at`, and one unambiguous matching execution group.

Even exact target execution evidence is not sufficient for immediate TP
publication: the target monitor performs a bounded broker-position check and
must confirm zero before setting `broker_confirmed_flat=true` or calling
Render. A Filled target with a non-flat broker position sends no callback,
retains managed state, and is retried by persistent reconciliation.

The same broker-flat gate applies to every Edge `CLOSE_STOP`, whether the
market-order fill is observed immediately or by the delayed fill monitor. The
bridge must confirm the close execution and then confirm the actual IB position
is zero before it sets `broker_confirmed_flat=true` or sends `CLOSE_STOP` to
Render. A Filled close with a non-flat position is persisted as
`EDGE_STOP_CLOSE_POSITION_NOT_FLAT`, including the execution identity and
`position_after_close`; managed state remains for recovery, and neither
`CLOSE_STOP` nor `RECONCILE_FLAT` is published.

A v2 Edge closing-bar `CLOSE_STOP` is recognized only when all of these fields
agree:

```json
{
  "close_execution_policy": "NEXT_RTH_OPEN",
  "signal_at_rth_close": true,
  "signal_session_date": "YYYY-MM-DD",
  "signal_bar_time": 0
}
```

The bridge persists it as `QUEUED_NEXT_RTH_OPEN`, including the exact setup,
managed side, original managed quantity, managed entry
`orderId`/`permId`/`orderRef`/execution IDs, exact queued-target identity,
original payload, exact signal timestamp/New York date, queue timestamp,
bridge process-instance ID/start time, IB connection generation, execution
coverage start requirement, and deterministic reservation. The attempt remains
zero until eligibility is proven. A duplicate reuses the same reservation; a
stale setup is rejected. The webhook performs no target cancellation, market
order, replacement, managed-state clear, or Render callback.
Render/Sheets/Telegram/dashboard stay open until a later broker-confirmed
callback completes the existing execution-first lifecycle.

Scheduler eligibility for a queued close requires all of:

1. the current New York date is later than `signal_session_date`;
2. the current wall clock is inside stock RTH;
3. the exact managed `setup_id` still matches after acquiring the shared close
   lock and reloading the managed file;
4. authoritative broker position evidence and execution history that explicitly
   covers the queued signal interval are available;
5. every symbol execution at or after the queued signal time is attributable
   to the exact queued target or to an exact bridge close in the same
   reservation;
6. the current managed target still matches the queued snapshot using
   `permId > orderId > orderRef` precedence, unless a durable exact bridge
   record proves an authorized same-setup target replacement;
7. current position side and absolute quantity exactly match
   `original managed quantity - exact queued-target executions`; and
8. IB contract details report one liquid-hours interval containing the current
   time.

Weekday/RTH wall-clock checks alone are insufficient. Missing, closed/holiday,
unsupported, or ambiguous IB contract-session evidence returns
`EDGE_STOP_NEXT_RTH_SESSION_UNCONFIRMED` and leaves the GTC target working.
Likewise, a successful default `reqExecutions` response proves coverage only
from the current New York day's midnight through the refresh time. It proves a
same-date queued signal, but it is not evidence for the previous afternoon.
Previous-day coverage is complete only when the bridge process-instance ID and
IB connection generation are unchanged from queue creation and the union of
continuously retained IB fills plus the current `reqExecutions` response covers
the signal through the current pass. A same-signal-date restart may use the
since-midnight response to reconstruct the full interval and establish a new
process/generation continuity baseline; that new baseline must then remain
unchanged through next-day recovery.

Each refresh returns and persists:

```text
execution_history_scope_start
execution_history_scope_end
execution_history_covers_signal
coverage_process_instance_id
coverage_connection_generation
coverage_gap_detected
coverage_reason
```

A restart or IB disconnect/reconnect that destroys previous-day retained
coverage persists `EDGE_STOP_NEXT_RTH_HISTORY_COVERAGE_UNPROVEN`. A successful
empty next-day `reqExecutions` response cannot clear that state. It is
read-only and consumes no attempt: no target cancellation, market/replacement
order, Render Stop Loss callback, or managed-state clear is permitted. Repeated
scheduler/webhook passes remain non-mutating unless complete coverage later
becomes authoritatively available. If the broker becomes flat, existing exact
target-versus-Manual-Close reconciliation still runs and no Stop Loss order is
created.

Before the next date or outside RTH, recovery returns
`EDGE_STOP_QUEUED_NEXT_RTH_OPEN`. Once eligible, the reservation becomes
`RESERVED`, consumes attempt one, and reuses the existing Part 3A exact-target
cancellation, position synchronization, market-close, fill, broker-flat, and
publication path.

Overnight outcomes are resolved before any queued Stop Loss order:

- exact target fill plus broker flat uses existing TP reconciliation;
- external/manual broker flat uses existing Manual Close reconciliation with
  blank P&L;
- an exact partial target fill reduces the ownership-proven remaining quantity,
  so a 3-share target fill from an original 10 permits Part 3A to close only
  the broker-confirmed remaining 7;
- a still-open matching position enters Part 3A on the first safe confirmed
  next-RTH scheduler pass;
- any other post-signal execution, same-side close/reopen, manual partial close,
  quantity increase, target identity change without durable authorization, or
  incomplete restart history persists
  `EDGE_STOP_NEXT_RTH_OWNERSHIP_CONFLICT`. That state is non-mutating: no target
  cancellation, market/replacement order, Stop Loss publication, or managed
  clear occurs. Broker-flat outcomes still use the existing evidence-based TP
  versus Manual Close reconciliation instead of the ownership-conflict path.

The managed queue survives bridge restart and the scheduler does not require a
repeated TradingView alert, but restart survival is not the same as automatic
broker-action eligibility. A same-signal-date restart may reconstruct complete
coverage from the default since-midnight API response. Normal uninterrupted
bridge/TWS operation may auto-promote the queue next morning. A restart or
connection gap across midnight fails closed for manual reconciliation because
closing a replacement position is the greater risk. Fully automatic recovery
after such a gap would require a separate durable broker execution-history
source; Part 3B does not implement one and does not rely on undocumented TWS
Trade Log configuration.

Every payload-version-2 Edge `CLOSE_STOP` uses a setup-scoped persistent close
reservation before broker activity. The incoming `setup_id` must exactly match
the active managed Edge row; a stale setup returns
`EDGE_STOP_SETUP_MISMATCH` without target cancellation or order submission. A
reservation write failure returns `EDGE_STOP_STATE_PERSISTENCE_FAILED` before
broker activity. The reservation identity is `setup_id + ":CLOSE_STOP"` and
stores a deterministic short-hash close `orderRef`, lifecycle state, target
identity, close identity, fill evidence, and position verification.

The strict Edge close sequence is:

1. Load the exact active setup and persist `RESERVED`.
2. Identify the one managed target by exact `permId`, otherwise exact
   `orderId`, otherwise unambiguous `orderRef`.
3. Persist `TARGET_CANCEL_PENDING`, cancel only that target, and poll until the
   target is proven Filled or proven Cancelled / ApiCancelled / Inactive.
4. After a partial target execution, calculate the maximum remaining quantity
   as managed target quantity minus confirmed target execution quantity, then
   poll the IB position with a bounded wait until it is on the managed side and
   no greater than that maximum.
5. If the target filled and the position is flat, submit no market close and
   let exact target reconciliation publish TP.
6. If the target partially filled and was then canceled, close only the
   final synchronized broker quantity. If the position remains stale above the
   expected maximum, submit no close, retain managed state, and return
   `EDGE_STOP_POSITION_SYNC_UNCONFIRMED`. If cancellation remains ambiguous or
   the target is still working, submit no close and return
   `EDGE_STOP_TARGET_CANCEL_UNCONFIRMED`.

The pre-cancel position quantity is never reused for Edge close sizing, and the
generic broad symbol-order cancellation path is not called. Before market
submission, the bridge persists `CLOSE_SUBMISSION_PENDING` with the
deterministic order reference, attempt number, remaining quantity, partial
target quantity, average price, and execution IDs. Repeated or concurrent
alerts observe the same reservation.

Crash-window recovery performs bounded IB refreshes for open orders/trades,
completed orders and executions when the connected client supports them, and
the current position. An exact recovered close order or execution has its
actual `permId`, `orderId`, `orderRef`, status, and fills persisted and never
causes a duplicate submission. If the broker is already flat, recovery submits
no order and leaves publication to evidence-based reconciliation. If an
authoritative refresh proves there is no matching order or execution while the
managed-side position remains open, the bridge persists a retry attempt,
polls the position through the same bounded synchronization gate used after a
partial target, and permits one controlled replacement only when the managed
side and quantity are confirmed. A stale quantity above original quantity
minus all confirmed target executions persists `POSITION_SYNC_UNCONFIRMED`,
returns `EDGE_STOP_POSITION_SYNC_UNCONFIRMED`, and submits no order. A
Rejected, Cancelled, ApiCancelled, or Inactive close is
`EDGE_STOP_CLOSE_REJECTED_POSITION_OPEN`, not permanently in progress, and may
use that one replacement. A second replacement is prohibited across restart.
Ambiguous or non-authoritative evidence returns
`EDGE_STOP_CLOSE_RECOVERY_AMBIGUOUS`, retains managed state, and submits no
order because the position may be unprotected.

Recovery is automatic: the existing persistent managed-position reconciliation
loop scans active Edge close-reservation states on startup and every poll. It
reconstructs the original payload from the managed row, performs the same
authoritative refresh, and resumes target cancellation, position
synchronization, close adoption/replacement, flat reconciliation, or pending
Render delivery without requiring TradingView to resend `CLOSE_STOP`.

Scheduler recovery and incoming payload-version-2 Edge `CLOSE_STOP` handling
share the same close lock. After acquiring it, the scheduler reloads the
managed row and reservation and revalidates the exact `setup_id`; a setup that
changed while waiting returns `EDGE_STOP_SETUP_MISMATCH` with no broker
activity. Target cancellation, re-cancellation, initial close submission, and
replacement submission are allowed only for an eligible stock while
`BLOCK_MARKET_CLOSES_OUTSIDE_RTH` applies and the New York stock session is
currently RTH. Outside RTH, recovery returns
`EDGE_STOP_RECOVERY_DEFERRED_OUTSIDE_RTH`, leaves the GTC target and reservation
intact, and is limited to authoritative read-only refresh, execution-history
collection, broker-flat reconciliation, and retry of an already-persisted
Render publication.

Recovery states are deliberately separated:

```text
Broker action (RTH + shared lock only):
QUEUED_NEXT_RTH_OPEN (promotion only after next-date IB session confirmation)
RESERVED
TARGET_CANCEL_PENDING
TARGET_CANCEL_UNCONFIRMED
TARGET_RESOLVED
CLOSE_SUBMISSION_PENDING
RECOVERY_REPLACEMENT_SUBMISSION_PENDING
EDGE_STOP_CLOSE_REJECTED_POSITION_OPEN
POSITION_SYNC_UNCONFIRMED

Publication only (never cancel or submit):
CALLBACK_PENDING
MIXED_EXIT_EVIDENCE_INCOMPLETE
POSITION_FLAT_RECOVERY_PENDING_RECONCILIATION

Read-only queue coverage (never cancel or submit while unproven):
EDGE_STOP_NEXT_RTH_HISTORY_COVERAGE_UNPROVEN
```

`CLOSE_SUBMITTED` is observation-only but not terminally stuck. Authoritative
refresh maps a Filled close plus a flat broker position to
`POSITION_FLAT_RECOVERY_PENDING_RECONCILIATION`, and a Filled close plus a
non-flat position to `FILLED_POSITION_NOT_FLAT`, preserving every exact
execution component. Rejected, Cancelled, ApiCancelled, or Inactive plus an
open managed-side position becomes
`EDGE_STOP_CLOSE_REJECTED_POSITION_OPEN`; replacement is deferred until a
later RTH broker-action pass. Submitted, PreSubmitted, and PendingSubmit remain
`CLOSE_SUBMITTED`. Ambiguous or non-authoritative evidence becomes
`EDGE_STOP_CLOSE_RECOVERY_AMBIGUOUS`. The read-only pass never submits the
replacement itself.

Ambiguous recovery is non-mutating until a later authoritative refresh
resolves it into a specific state.
`FILLED_POSITION_NOT_FLAT` permits a residual close only when exact executions
from the same setup prove the already-closed quantity and the broker position
equals the calculated residual; it never permits a generic replacement.
A non-flat position encountered in a publication-only state is persisted as
`EDGE_STOP_POST_CLOSE_POSITION_CONFLICT`, including its prior state and
position, and requires explicit/manual intervention. Every transition is
saved before broker activity and the persisted attempt cap is honored across
restart.

When a partial target execution is followed by the Stop Loss remainder, the
bridge publishes one final `CLOSE_STOP` for the full original managed
quantity. Its exit price is the quantity-weighted average of confirmed target
and every Stop Loss execution across all close attempts. The managed JSON
stores an append-preserving `close_attempts` list with attempt number,
`orderId`, `permId`, `orderRef`, status, cumulative filled quantity, average
price, and execution IDs. Every positive target, Stop Loss attempt, or manual
component must contain at least one real IB `execId`; `permId`, `orderId`, and
`orderRef` are not sufficient for a mixed or multi-attempt final publication.
Aggregation combines exact components from both `trade.fills` and execution
history by unique `execId`. Identical duplicates count once, overlapping ID
sets do not discard unrelated executions, and conflicting quantity or price
for the same `execId` is ambiguous. Multiple `execId` values on one trade are
valid when each has exact quantity and price and their unique quantity equals
the broker cumulative fill; evidence is incomplete only when the exact total
is lower than the cumulative total or an execution lacks required evidence.
Authoritative history also reconstructs and durably saves multi-execution
partial-target components after restart so they can participate in final
mixed-exit accounting.

The component total must equal the original quantity, the
`reconciliation_id` contains the sorted complete `execId` set, and raw JSON
retains every component. Its reason is
`IB_STOP_CLOSE_WITH_PARTIAL_TARGET_EXECUTION_CONFIRMED`. The existing Sheets
schema is unchanged. A partial target is not published as a separate TP. If
any component price, quantity, or exact `execId` evidence is missing, the bridge
persists `EDGE_STOP_MIXED_EXIT_EVIDENCE_INCOMPLETE`, withholds the callback,
and retains the managed row for reconciliation rather than fabricating P&L.

Every read-only recovery saves refreshed close-attempt and partial-target
execution history before advancing state or authorizing a residual. If that
managed-file save fails, recovery returns
`EDGE_STOP_STATE_PERSISTENCE_FAILED`, retains the existing managed record, and
performs no target cancellation, initial close, residual close, or replacement
close. A residual is eligible only after all exact components used to prove
its quantity have been durably saved.

If a confirmed partial target is followed by an unambiguous attributed manual
remainder, the same component accounting publishes one full-original-quantity
`EXTERNAL_CLOSE` / `Manual Close` at the weighted actual exit price. It never
publishes a partial TP. Every component must have confirmed price, quantity,
and identity; otherwise publication is withheld. Manual Close continues to
store blank result and result percentage even when all actual component prices
are available.

When one matching external execution is available after a reliably timestamped
managed entry, its actual price and quantity are published. Before that callback
is made durable, the bridge cancels and verifies the exact attached target so it
cannot later open an unintended reverse position. External attribution requires
`entry_filled_at` or `entry_order.filled_at`, a parseable execution time at or
after that entry, matching symbol and closing action, and one unambiguous
execution group. Without the managed entry timestamp, for a pre-entry fill, or
when target cancellation cannot be verified, no callback is sent and managed
state is retained. The bridge never substitutes the target price.
`EXTERNAL_CLOSE` always blanks result and result percentage, ignores
supplied P&L aliases, and never invokes normal close P&L fallback—even when
actual execution price and
quantity are available.

The managed-position JSON persists entry, target, and bridge-close broker
identity plus timestamps. Before Render delivery, reconciliation first persists
the fixed callback on the managed row, then copies it into the local durable
Render outbox keyed by `bridge_delivery_id`. Once the outbox write succeeds the
managed row may be cleared; HTTP/network failure retains the callback in the
outbox with per-item exponential `next_attempt_at` backoff. A poison item cannot
block a newer due TP, Stop Loss, Manual Close, or `RECONCILE_FLAT` callback.

`app.js` also treats broker-confirmed Edge `TP` and `CLOSE_STOP` as synchronous
persistent callback lifecycles. Recognition requires
`source=IB_BRIDGE`, `system_id=VIXALE_EDGE`, `setup_id`,
`reconciliation_id`, `broker_confirmed_flat=true`, a zero
`position_after_close`, and a valid broker execution identity. The HTTP route
awaits exact Open removal, one Trades exit, one Closed Trade, Telegram
publication, and `Trade Metadata` completion markers. It returns HTTP 200 only after
all components succeed and HTTP 503 `RETRY` after a retryable Sheets or
Telegram failure.

Retries repair only missing components. The in-flight key is
`setup_id + reconciliation_id + exit event`; durable `Trade Metadata` markers make a
completed duplicate harmless after Render restart. TP remains `Take Profit`,
`CLOSE_STOP` remains publicly `Stop Loss`, actual execution price/quantity are
preserved, and neither callback is forwarded back to the bridge. No Google
Sheets columns are added.

`app.js` processes `EXTERNAL_CLOSE` synchronously as a broker callback for Edge
and Prime, never forwards it back to the bridge, removes the exact setup-scoped
Open row, stores
`Manual Close` in the existing event column, and publishes:

```text
⚪ Vixale Edge closed manually
Manual Close — price unavailable
```

New manual-close callbacks require actual execution price and quantity; legacy
rows may still render the price-unavailable copy. Persistent publication markers
live in `Trade Metadata`, so duplicate callbacks do not create another Trades
row, Closed row, or Telegram message. A callback without confirmed broker-flat
state, a valid `IB_BRIDGE` execution identity, actual price/quantity, or exact
setup/reconciliation identity cannot close the public ledger.

---

## 9. Google Sheets Data Model

Google Sheets is the persistent operational ledger used by the dashboard.

### 9.1 `Trades`

Columns A:K:

```text
A Timestamp
B Symbol
C Side
D Event
E Entry
F Size
G Target or Exit
H Stop
I Result
J Status
K Raw JSON
```

Only executed events are appended:

```text
FILL, TP, SL / FLIP_CLOSE, EOD, EXTERNAL_CLOSE / Manual Close
```

### 9.2 `Pending`

Columns A:J:

```text
A Trade ID
B Timestamp
C Symbol
D Side
E Status
F Entry
G Size
H Target
I Stop
J Raw JSON
```

### 9.3 `Open Positions`

Columns A:L:

```text
A Trade ID
B Open Time
C Symbol
D Side
E Status
F Entry
G Size
H Target
I Stop
J Last Price / GoogleFinance formula
K Unrealized P&L formula
L Raw Open JSON
```

### 9.4 `Closed Trades`

Human-readable columns A:J:

```text
A Trade ID
B Open Time
C Close Time
D Symbol
E Side
F Entry
G Exit
H Size
I Result
J Event
```

Technical identity, raw payloads, and publication state are not reconstructed
from this sheet. Older K:L raw JSON cells may be read only as a compatibility
fallback.

### 9.5 `Trade Metadata`

Columns A:Y are the authoritative technical companion to compact Closed Trades:

```text
Metadata ID, Trade ID, System, Symbol, Side, Open Time, Close Time, Event,
Setup ID, Alert Instance ID, Strategy, Variant, Raw Open JSON, Raw Close JSON,
Recorded At, System ID, Reconciliation ID, Bridge Delivery ID,
Exit Execution ID, Broker Confirmed Flat, Position After Close,
Closed Trade Written, Telegram Exit Published, Publication Complete,
Publication Completed At
```

Durable close retries use setup/reconciliation/delivery identity and the final
three completion fields. A human-facing Closed Trades row is never the source
of technical publication truth.

### 9.6 `Webhook Inbox`

Columns A:M remain the authoritative Google Sheets processing/retry queue:

```text
Delivery ID, Received At, Event, System ID, Setup ID, Symbol, Side, Status,
Attempts, Next Attempt At, Last Error, Raw JSON, Completed At
```

Recognized non-broker TradingView deliveries are first written synchronously to
the deterministic local ingress spool. In production the default spool path is
on the Render persistent disk at
`/var/data/vixale_webhook_inbox_spool.json`. The spool write uses a temporary
file, `fsync`, and atomic rename. If that durable local write fails, Render
returns HTTP 503 and TradingView retains retry ownership. Once the local write
succeeds, Render returns HTTP 200 without waiting for Google Sheets; migration
to `Webhook Inbox` and normal downstream lifecycle processing continue
asynchronously. Broker callbacks keep their separate synchronous
execution-evidence/publication contract.

`delivery_id` is deterministic from stable lifecycle identity. Duplicate
deliveries reuse one row. Spool migration removes only the migrated delivery
from the latest on-disk state, so a new alert arriving during an awaited Sheets
write cannot be erased by a stale spool snapshot. `SETUP` execution work older
than `WEBHOOK_SETUP_EXECUTION_MAX_AGE_SECONDS` (default 90 seconds) is marked
`STALE_EXECUTION_DROPPED`; reliable payload alert/signal/bar-close timestamps
take precedence over the original spool/Inbox receipt time, which is the
fallback. Setup-origin `flip_bar_time` and bar-start identity are not
execution-age evidence because a virtual Edge limit can fill later.
Close/cancel safety work does not expire. Recovery processes at most
`WEBHOOK_INBOX_MAX_CONCURRENCY` items concurrently (default 4). The recovery
poll is process-wide single-flight and has a 15-second minimum interval. Its
Inbox reads disable the Google client's local request retry so one quota
response remains one request. HTTP 429 or a Sheets rate-limit reason starts a
shared exponential cooldown with jitter (60 seconds by default, capped at five
minutes); timer ticks skip without reading until the cooldown expires, and the
next successful Inbox read resets the backoff. During Sheets failure or
cooldown, the already-acknowledged disk-spooled delivery remains available for
later migration.

Structurally valid TradingView Edge v2 lifecycle JSON is admitted from its
canonical `setup_id` before optional parsed-row classification and is persisted
to the durable local ingress spool before HTTP 200. Missing redundant
`timeframe` is not an ignore condition. Truly unrelated JSON, malformed canonical identity, mismatched
symbol/side/timeframe, and Edge `CANCEL` without `PENDING_ONLY` remain outside
this admission path. Broker callbacks continue through their separate strict
execution-evidence checks and are not trusted by this TradingView-only rule.
In particular, Edge `ENTRY_FILL` must arrive as `source=IB_BRIDGE`; it is never
added to the TradingView event allowlist. Render additionally requires canonical
Edge identity, Filled entry status, actual fill price and quantity, a valid entry
execution identity, and entry plus attached-target order identity. The bridge
persists that exact callback in its Render outbox before the first HTTP attempt.
Render returns HTTP 200 only after Open ledger and Telegram publication are
complete and HTTP 503 on retryable failure, so the bridge retains retry ownership
with per-item backoff across restarts.

Immediately before returning HTTP 200 `IGNORED`, Render emits one bounded safe
diagnostic record containing content type, body representation/length, JSON
parse outcome, canonical Edge fields and identity, and an exact structural
reason such as `edge_v2_invalid_setup_id`, `edge_v2_symbol_mismatch`, or
`edge_v2_unsupported_event`. It does not log authorization headers, secrets, or
the raw body. Accepted deliveries do not emit this diagnostic.

### 9.7 `Positions`

Legacy sheet. Current code cleans matching legacy rows when processing modern events.

---

## 10. Dashboard and Admin Operations

### 10.1 User dashboard

Routes include:

```text
/login
/dashboard
/dashboard?key=...
/dashboard/live-pnl.json
```

Authorization uses:

- `DASHBOARD_KEY` query parameter; or
- `vixale_dashboard_key` cookie.

The dashboard reads from Google Sheets. TWS is the execution source of truth; Sheets is the displayed operational ledger.

The authenticated `GET /dashboard/live-pnl.json` route supplies presentation-only
running Open P&L updates to the public dashboard. It accepts the same active owner
or viewer session as `/dashboard`, applies private no-store response headers, and
returns only `ok`, `updated_at`, and a `positions` array containing `trade_id` and
`open_pnl`. It never returns quote price, bid, ask, last, source, age, market-data
type, entry, size, symbol, side, or other owner-only quote details.

For each cached Open Position snapshot, a fresh TWS quote may recalculate running
P&L using the existing live-quote staleness threshold. A quote that the shared
quote helper marks stale is never used for public recalculation. When the TWS quote
is stale or absent, the endpoint preserves the fallback P&L captured from the
dashboard/Open Positions data. An empty startup snapshot safely returns an empty
`positions` array.

The browser performs one request at a time, schedules the next refresh about two
seconds after the prior request completes, pauses while the document is hidden,
and resumes when visible. HTTP 401 redirects to login; transient endpoint or
network failures leave the last displayed value unchanged. This route mutates no
Google Sheet, execution record, lifecycle state, broker state, or Telegram state
and has no effect on TradingView, bridge, IB/TWS, EOD, or reconciliation behavior.

The public dashboard's primary stock-performance chart is the **Equity Curve —
Realized P&L**. It is presentation-only and reuses the existing `Closed Trades`
worksheet read already performed by `GET /dashboard`; it adds no Google Sheets
request and no new API route. The curve intentionally reads only `Closed Trades`
column C (`Close Time`) and column I (`Result`). Rows with a valid close date and
numeric realized result are grouped by calendar close date, same-day results are
summed, dates are sorted ascending, and each point is the running cumulative sum
of those daily realized results. Open/unrealized P&L, symbols, strategy metadata,
Trade Metadata classification, entry/exit values, and open positions do not enter
the calculation. Blank or non-numeric results are omitted rather than replaced
with simulated values. The chart includes an explicit `$0` reference line,
Date / Daily P&L / Cumulative P&L hover detail, and the latest cumulative value as
`Total Realized P&L`. It refreshes with the normal dashboard page refresh cadence;
the separate two-second `/dashboard/live-pnl.json` polling remains Open-P&L-only
and never changes the realized equity curve between page refreshes.

The authorized public dashboard also includes a read-only Option Journal table
showing the latest 20 option records, newest first. Journal loading is isolated
so a worksheet error does not prevent the existing dashboard from rendering.

### 10.1.1 Dashboard access request security

The public Dashboard Access request flow is separate from dashboard login and owner/admin authentication. Its public submission route remains `POST /password-request`.

Admission order is fixed:

```text
honeypot body.website
-> per-IP rate limit (5 attempts / 15 minutes)
-> normalize and validate email
-> per-normalized-email rate limit (3 attempts / 60 minutes)
-> Cloudflare Turnstile server verification, action dashboard_access
-> write Awaiting Verification request
-> send Resend confirmation email
-> applicant confirms one-time email token
-> request becomes Pending
-> existing owner notification
-> existing manual Create 30-Day Code approval only
```

Turnstile protects only the public access form. The browser receives only `TURNSTILE_SITE_KEY`; `TURNSTILE_SECRET_KEY` remains server-side and is sent only to Cloudflare Siteverify. Missing production Turnstile configuration fails closed for new public access requests. The existing `body.website` honeypot is retained. Rate limiting is bounded in-process state and is not global Express middleware.

The existing `Dashboard Access Requests` worksheet preserves A:I and appends J:L: `Verification Token Hash`, `Verification Expires At`, and `Verified At`. A new request is stored as `Awaiting Verification` for 60 minutes. Only a SHA-256 hash is persisted; the raw cryptographically random verification token is sent only in the email URL and is never stored or logged. Successful one-time verification clears the stored hash, writes `Verified At`, and changes status to `Pending`. Invalid, expired, or reused links cannot enter Pending or repeat owner notification. Confirmation-email delivery failure remains outside Pending as `Verification Email Failed`.

Email verification never creates a viewer code. Existing owner/viewer authentication and `POST /dashboard-login` remain unchanged. Only the existing authenticated owner Approve action may create the 30-day viewer code.

Pending Requests displays only status Pending. Approve and Reject retain their existing semantics. Owner-only permanent Delete uses the same `adminAccessRequestAllowed()` guard and Google Sheets `deleteDimension` pattern; it is refused when the request already has a Code ID or when an access-code row references the request. Deleting a request never revokes or modifies a viewer code.

Production activation requires a real Cloudflare Turnstile widget authorized for the Vixale hostnames plus `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` in Render. Repository merge alone is not proof that Access Guard is active; Render deployment and live form/verification/manual-approval behavior must be independently verified.

### 10.2 Operational admin surfaces

VECO does not currently have one unified admin panel. Operational administration is split across:

- Render Dashboard: deploys, logs, environment variables, instance plan;
- Google Sheets: ledger inspection and manual verification;
- TWS: broker positions and orders;
- local bridge endpoints;
- TradingView Alerts Manager;
- Telegram channel.

Important local bridge endpoints:

```text
GET  /
GET  /ib/status
GET  /ib/open-orders
GET  /ib/positions
GET  /ib/managed-positions
GET  /ib/render-outbox
POST /ib/retry-render-outbox-now
DELETE /ib/render-outbox/{delivery_id}
POST /ib/force-eod-close-now
GET  /ib/cancel-orphan-targets
POST /ib/qualify-contract
POST /tv
```

Do not expose private bridge endpoints publicly without an explicit security design.

---

## 11. Website and Global CSS Conventions

The public website and dashboard HTML/CSS currently live inside `app.js` render functions.

### 11.1 Design tokens

Primary variables include:

```css
--bg: #fbfcfb;
--paper: #ffffff;
--paper-soft: #f4f7f4;
--ink: #101413;
--muted: #68736f;
--muted-2: #8b9691;
--line: #e3e9e5;
--line-2: #d7e1db;
--green: #0bcf74;
--green-dark: #078f51;
--green-soft: #e9fff4;
```

### 11.2 Typography

Current family:

```css
-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", Inter, "Segoe UI", Arial, sans-serif
```

Global convention:

```css
b, strong { font-weight: 500; }
```

The visual style intentionally avoids heavy bold typography.

### 11.3 Component conventions

Reusable visual patterns:

- `.btn`, `.btn-primary`, `.btn-green`
- `.badge`, `.dot`
- `.card`
- `.strategy-form-box`, `.strategy-form`
- `.access`
- `.partner-box`
- `.reason-box`
- `.positive`, `.negative`

Before changing website layout or styling, preserve both English and Russian render flows.

### 11.4 Options public sales page

The public `/trading-systems/options` route is a commercial product page, while
`/trading-systems/options/viewer` remains an authenticated read-only viewer for
protected Options detail. The public sales page follows the customer flow Offer
-> Product Preview -> What’s Included -> Results -> Subscription -> FAQ and keeps
direct Day Trading / Swing Trading / Options product-family navigation.

The single-system Options price remains `$49/month`. Paid onboarding uses the
canonical `singleSystemRequestUrl("Options")` Telegram request. A paid Options
CTA must therefore describe a subscription request (for example,
`Request Options Subscription — $49/month`) and must not route to the free
viewer-access form. The public `/access?system=options` route is a separate,
free, read-only viewer request for protected material; it does not activate or
purchase an Options subscription.

Public Options evidence now has two layers sourced from the existing
`Option Journal` without changing its owner write path:

- the sales-page preview may show the latest eligible closed trade using
  customer-safe journal fields;
- the public Options performance chart and public Option Journal expose the
  published trade record and recorded closed-trade results;
- available brokerage proof files remain protected by the existing viewer
  authorization boundary.

The public page must not expose credentials, private storage metadata, customer
identifiers, or owner-only controls, and it must not fabricate sample trades or
P&L when the source is unavailable. Options copy must also remain strategy-neutral:
the product is not described as restricted to one trade structure or to 0DTE.

English and Russian use the same commercial/access semantics. The protected
viewer authorization, Option Journal writes, trading logic, Telegram lifecycle,
Google Sheet trading schemas, Pine, bridge, TWS/IBKR execution, and risk logic
remain unchanged.

### 11.5 October 6 user-friendliness / conversion contract

The October 6 site audit supersedes older public-presentation decisions where
they conflict with this section. It does **not** supersede the underlying data,
security, evidence, or trading boundaries.

Primary public navigation is intentionally task-focused:

```text
Day Trading
Swing Trading
Options
Results
Pricing
```

Returning-user `Log In` remains an action. The main acquisition action is the
30-day Day Trading trial (`Get 30 Days Free`). `How It Works`, the broader
`Trading Systems` hub, Daily Recaps, Services, About, and Help remain available
as secondary/footer discovery rather than competing primary tasks.

The homepage uses plain customer language and keeps the existing authentic
Day/Swing/Options previews and evidence sources. The Day Trading trial is
explicitly Day Trading Telegram signals only. Free viewer access is a separate
read-only path for protected detail. Paid Single System and Three-System Bundle
requests remain separate commercial paths.

Pricing must explain what the visitor receives and how to join without exposing
internal implementation commentary such as "fake checkout", "existing
destination", or release-engineering language. Manual onboarding may be
described in customer terms: choose the plan, send the prepared Telegram
request, then receive payment/access instructions.

Results remain system-specific. Day Trading, Swing Trading, and Options keep
their existing distinct evidence sources; the page may present a next action for
each system, but it must not combine the three into one performance total or
substitute one system's results for another.

Acquisition measurement may record aggregate CTA metadata such as system,
offer, CTA kind, and originating public path. It must not record names, email
addresses, Telegram handles, viewer codes, tokens, IP addresses, user-agent
strings, credentials, or other customer-identifying values in the website funnel
metrics file.

This presentation contract is implemented as a narrow final HTML refinement
layer so the existing auth/data/trading owners stay unchanged. In particular it
does not change Turnstile, email verification, manual viewer approval, viewer
code creation/expiry, Options proof authorization, VECO strategy behavior,
signals, Pine, bridge/TWS/IBKR execution, risk logic, Swing Trading Lab logic, or
Google Sheet trading write paths.

---

## 12. Reusable Code Modules and Helpers

### 12.1 `app.js`

Important logical modules:

- environment parsing: `envFlag`, `envNumber`, `envSymbolSet`;
- normalization: `normalizeSymbol`, `normalizeTradeId`, `makeTradeId`;
- system classification functions;
- TradingView text and JSON parsers;
- Telegram formatter;
- Google Sheets CRUD and ledger processing;
- dashboard data parsing and rendering;
- website HTML render functions;
- password email functions;
- bridge-forwarding and execution-first callback handling.

Classification functions are architecture-sensitive. New systems should receive one explicit classifier and one explicit public label.

### 12.2 `ib_bridge.py`

Important logical modules:

- environment and safety controls;
- contract qualification;
- order submission and attached targets;
- reversal delta math;
- fill and rejection detection;
- partial-fill target repair;
- entry and close fill monitors;
- managed position persistence;
- evidence-based Edge TP / Stop Loss / external-close reconciliation and deduplication;
- orphan target cleanup;
- forced EOD scheduler;
- Render callbacks.

Bridge callbacks are constructed from copies of the original TradingView payload. This preserves strategy metadata, including `variant`, `strategy`, `profile`, `stop`, and `target`.

---

## 13. Known Gotchas

### 13.1 Shared strategy identifier

Shrek and Fiona share a generic Opposite Flip strategy identifier. Always classify Fiona by `variant` first.

### 13.2 TradingView alert snapshots

Changing strategy settings or Pine source on the chart does not alter existing
alerts. Recreate the alert after an approved Pine deployment. An alert can
remain enabled and executing while retaining an older source/settings/interval
snapshot; “active” does not prove that it matches the chart instance. Snapshot
divergence must be verified from the alert configuration/logs rather than
assumed from a missed event.

### 13.2.1 July 30, 2026 Edge Pending expiry incident

Eight active Edge Pending setups remained after 16:00 ET and no `CANCEL`
appeared in the TradingView Alert Log. The alerts were not deleted, paused, or
recreated before the close, so deletion is not a valid explanation. The local
bridge's 15:59 `managed_symbols_checked=0` is also expected: Edge Pending
setups are virtual TradingView/Render records, while the broker watchdog is
intentionally restricted to managed Prime/Shrek positions.

The legacy `isRthClosingBar` predicate was evaluated against modeled final bars
for 15, 30, 45, and 60 minutes under both regular- and extended-hours chart
alignments. Those modeled cases satisfied the predicate. Therefore the
production miss was not reproduced from the predicate alone, and no single
root cause is claimed without the exact server-side alert snapshot and runtime
evidence.

The hardened detector no longer mixes custom-session membership with the
chart's `time` / `time_close` alignment. It compares the confirmed bar's
explicit custom-session `time_close()` value directly with the New York 16:00
timestamp. TradingView documents that these session-filtered functions create
their own bar representations; a final custom bar can end at the session
boundary even when its chart bar ends later.

`process_orders_on_close=false` is not an explanation for a missing direct
`alert()` call. With default strategy calculation settings, Pine still executes
once on the confirmed bar's closing tick; the flag controls whether the broker
emulator may fill an order on that same closing tick or waits for the next
available bar. It remains required for the queued next-RTH Strategy Tester
behavior.

The server-side safety layer is independent of TradingView execution. Render
runs an immediate startup/catch-up pass and a five-minute interval pass over
the `Pending` worksheet. It removes only exact, classified Edge `setup_id`
rows whose immutable flip/session identity proves that the associated New York
RTH session has completed. No alert runtime, bridge connection, broker
position, or synthetic lifecycle callback is required.

### 13.3 TradingView quantity

The Pine scripts derive quantity from TradingView Strategy Properties. FAM currently does not manage the Properties tab, so defaults such as `2% of equity` remain unless the Pine default or FAM is changed.

### 13.4 Date Range and FAM

FAM can set `Use Date Range` from NT8/XLSX inputs. Manual “Save as default” settings can be overwritten by FAM automation.

### 13.5 NT8 `Break at EOD`

For Fiona optimization and parity testing:

```text
Trading hours: US Equities RTH
Break at EOD: True
Exit on session close: True
ExitOnSessionCloseSeconds: 300
```

Without `Break at EOD=True`, 45-minute and 60-minute bars can be aligned differently from TradingView, creating false optimization results.

### 13.6 Bar timestamps

TradingView normally labels intraday bars by bar start time. NinjaTrader often displays bar end time. Example:

```text
TV 10:15 on 45m ≈ NT8 11:00
```

Do not compare timestamps without adjusting for this convention.

### 13.7 Historical limit fills

Limit entry and target can both fall inside one higher-timeframe bar. Standard fill resolution can be optimistic. Finalists should be validated with a more precise execution model.

### 13.8 Forced EOD

Shrek Pine no longer owns forced EOD execution. The local bridge is the sole
execution authority and starts its Shrek-only watchdog at 15:59
`America/New_York`.

The watchdog:

- selects only managed rows whose strategy is `SHREK` or `SHREK_1_4`;
- never closes Fiona, Elvis, manual, or other positions;
- cancels attached targets and verifies cancellation before flattening;
- treats a target fill during cancellation as a race-safe flat result;
- submits the opposite-side DAY market order for the remaining quantity;
- persists one idempotency key per date, symbol, and strategy;
- verifies the TWS fill and zero position before callback publication;
- retries verification and failed callback delivery during the remaining
  regular session without duplicating the close order;
- logs a critical error if the broker position remains open.

`app.js` has no independent EOD order timer. It publishes Telegram, Sheets, and
dashboard state only from a broker-confirmed EOD callback. Duplicate callbacks
are rejected in memory, and the ledger rejects a close with no matching open
position.

`Break at EOD` and `Exit on session close` are separate concepts:

- `Break at EOD` controls bar construction;
- `Exit on session close` controls position closure.

### 13.9 Target fill deduplication

The in-memory target monitor and persistent managed-position reconciliation can detect the same target fill. `_target_report_claims` prevents duplicate reporting.

For Vixale Edge, `_target_report_claims` is only the concurrent guard. The
durable handoff is the managed-position reconciliation claim followed by the
local Render outbox containing the fixed callback payload and
`setup_id + exit execution identity`. Render failure retains the outbox item for
retry even after the managed position has been cleared.

### 13.10 Orphan targets

After a confirmed flat position, leftover `TVFVG_*_TP` orders must be canceled to prevent accidental reverse entries.

### 13.11 Render Free limits

Free Render services can sleep and share a limited monthly pool of instance hours. VECO production should use:

```text
Workspace: Hobby
Vixale web service: Starter paid instance
```

A Pro workspace is not required for the current single-owner architecture.

### 13.12 Render outages and missed signals

Recognized non-broker TradingView deliveries are acknowledged only after their
deterministic delivery is durably written to the local ingress spool. Production
uses the existing Render persistent disk at `/var/data` by default. Google
Sheets `Webhook Inbox` persistence is no longer on the TradingView HTTP request
critical path; the worker migrates the spooled delivery into the authoritative
Sheets processing queue and then applies the existing retry/backoff lifecycle.
If the local durable write fails, Render returns HTTP 503. A failed status update
after a downstream side effect is caught and retried through the same durable
delivery identity. Stale entry execution is suppressed after the configured
maximum age, preferring a reliable payload emission/bar-close timestamp over
the original receipt time, while close/cancel safety work remains eligible
indefinitely. Do not manually backfill a missed live signal without an explicit
decision.

On October 6, 2026, several real Edge alerts at the market open showed
TradingView `request took too long and timed out` while Render later completed
their Pending/CANCEL work. The live path was awaiting Google Sheets before HTTP
200, so concurrent alerts inherited multi-second Sheets latency and serialized
ingress delay. The durable-disk-first ACK removes Google Sheets latency from that
request path without weakening deterministic deduplication, the 90-second SETUP
TTL, execution-first broker handling, or downstream publication safety.

The Inbox recovery worker must not poll Sheets faster than every 15 seconds or
overlap itself. A quota-limited read is not retried inside gaxios: it activates
the shared 60-second-to-five-minute jittered read cooldown, and intervening
timer ticks perform no Sheets reads. This cooldown is separate from per-item
downstream retry timestamps and does not remove or bypass durable rows.

Edge v2 admission must not depend on the transport content type producing an
already-parsed Express object or on redundant `timeframe`/optional Fiona
classifier fields. Render normalizes valid JSON text, validates canonical
`VIXALE_EDGE:<symbol>:<timeframe>:<side>:<bar_time>` identity, and persists the
delivery before ACK. This rule does not replay or execute previously missed
setups; the ordinary 90-second `SETUP` TTL still fails closed.

After the first admission hardening deployment, a manual canonical Edge v2
`PENDING_SETUP` sent as `text/plain` completed through Webhook Inbox and Pending,
while later real TradingView SBUX/XLE deliveries were still reported as unknown.
The visible canonical fields alone did not reproduce that rejection across
object, JSON-string, or UTF-8-Buffer tests. Do not infer a Pine or strategy
semantic cause without the safe ignored-path diagnostic from the exact delivery.

### 13.13 Execution order during reversals

For Opposite Flip strategies, the bridge calculates a broker position delta rather than blindly submitting the desired final quantity.

Example:

```text
Current: LONG 100
Desired: SHORT 100
Correct order: SELL 200
Final position: SHORT 100
```

The attached target quantity covers only the final desired position, not the reversal delta.

### 13.13.1 Rejected SETUP CANCEL cannot remove broker-confirmed Open state

On October 7, 2026, an already-filled Vixale Edge TEAM position disappeared
from the public `Open Positions` ledger after a later Vixale Prime TEAM SETUP
was correctly blocked by the bridge's cross-system ownership guard. Render logs
proved the Edge ENTRY_FILL had first appended the Open row, then the rejected
Prime SETUP returned as a generic `CANCEL`, whose legacy cleanup deleted every
Open row matching `TEAM/LONG`.

This cleanup is unsafe because `symbol + side` and legacy trade IDs such as
`TEAM_LONG` are not system-scoped and can collide across Prime, Edge, and
other execution-first families. A rejected or blocked SETUP represents entry
intent that never became a broker-confirmed new Open position. Therefore a
generic setup `CANCEL` may clean Pending/legacy setup intent but must never
delete a broker-confirmed `Open Positions` row.

Broker-confirmed Open rows are removed only by the existing confirmed
TP / Stop Loss / EOD / Manual Close / flat-reconciliation lifecycles. This is a
Render/Sheets ledger-safety rule only; it does not change Pine signals,
cross-system broker ownership, order submission, targets, stops, sizing, or
TWS/IBKR execution.

### 13.14 Website HTML refinement middleware

Public website presentation refinements may be preloaded by `package.json` and
intercept `res.send()` to transform HTML generated by `app.js`. These matchers
operate on the serialized HTML, not on browser-visible text. Inline elements can
split a phrase that looks contiguous on screen; for example,
`Watch the <span class="accent">systems live.</span>` does not contain the
literal serialized substring `Watch the systems live.`.

For website output transforms:

- locate the intended section structurally and verify stable markers before replacing it;
- regression fixtures must mirror the actual `app.js` markup received by the middleware, including nested inline tags and real anchor IDs;
- keep transforms idempotent and scoped to the intended route;
- do not treat a simplified visible-text fixture as proof that a production HTML matcher will fire;
- re-check the actual destination anchor before changing fragment CTAs.

The homepage dashboard-access form currently uses `id="password-access"`, so a
homepage conversion CTA that scrolls to that existing form must use
`#password-access` unless the underlying form ID is explicitly changed.

---

## 14. Deployment Procedures

### 14.1 Git and Render deployment workflow

Default workflow for architectural or production changes:

1. Pull/fetch the latest `main`.
2. Read `/docs/VECO_DEVELOPER_HANDBOOK.md`.
3. Confirm the current production file hash and Git status.
4. Create a narrowly named feature branch.
5. Make the smallest surgical code change.
6. Update the handbook in the same branch when required.
7. Run syntax/tests, including:

```bash
node --check app.js
```

8. Review the complete diff.
9. Record the files changed, test results, rollback plan, and `Handbook update required: YES / NO`.
10. Commit code and handbook together when the requested scope is understood and safe.
11. Push the feature branch.
12. Create a Pull Request.
13. For an eligible normal Engineering task, apply the standing owner merge/deploy authorization in §14.2 and merge after clean checks without requesting a second confirmation. If an exception applies, stop before merge.
14. Confirm whether Render Auto-Deploy is enabled for `main`; do not assume it.
15. Confirm the exact merged commit reaches `Live` and inspect startup logs.
16. Verify the complete affected VECO path with the safest appropriate test or evidence.

Emergency direct-to-`main` changes are allowed only with task-specific explicit owner approval and a documented rollback commit.

When a manual artifact is required, deliver the complete `app.js` as `app.js.txt`, but the committed Git version becomes canonical after merge.

### 14.2 Codex default operating workflow and standing merge/deploy authorization

Repository-root instructions live in:

```text
/AGENTS.md
```

Codex must read both `AGENTS.md` and `/docs/VECO_DEVELOPER_HANDBOOK.md` before production work.

**Standing owner instruction — 2026-10-06:** when the owner explicitly asks Codex to implement a normal Engineering change, that implementation request carries standing authorization to merge the resulting clean PR to `main` and allow the normal production deployment without asking the owner for a second “merge and deploy” message.

Default eligible-task behavior:

```text
sync clean main
→ create feature branch
→ make surgical change
→ update handbook when required
→ run checks
→ review diff
→ commit
→ push feature branch
→ create Pull Request
→ merge when clean and eligible
→ verify exact production deployment
```

The standing authorization is valid only when the complete diff is scoped to the requested task, relevant checks pass (or no required CI exists and the available scoped checks pass), no Source-of-Truth conflict remains, rollback is clear, and deployment follows the normal approved path such as Render Auto-Deploy from `main`.

It does **not** authorize:

- work the owner marks read-only, PR-only, “stop before merge,” or “do not deploy”;
- merging with failed required checks, unresolved conflicts, or unexpected scope;
- unvalidated Trading Lab strategy changes or silent changes to Pine entries/exits/filters/stops/targets/timeframes/session rules/validated parameters/signal timing;
- destructive Git/history operations;
- production secret or environment-value changes;
- destructive database/data migrations or deletions;
- bypassing a strategy-specific promotion, paper/shadow, activation, or other production gate explicitly documented elsewhere in this handbook.

A task-specific owner instruction overrides the standing default. Direct pushes to `main` remain prohibited for normal work; production changes continue to use the PR path. Render Deploy Hooks remain off-limits unless explicitly authorized for a specific task. GitHub/OS permission dialogs may still require **Allow once**.

### 14.3 Local bridge deployment

1. Back up current `ib_bridge.py`.
2. Replace the complete file.
3. Preserve `.env`.
4. Restart bridge.
5. Verify:

```text
/ib/status → connected: true
```

6. Check managed positions and open orders.
7. Test only after TWS and ngrok are confirmed online.

### 14.4 TradingView strategy deployment

1. Confirm the exact Pine source version.
2. Add/update the strategy on the intended symbol and timeframe.
3. Confirm inputs and Strategy Properties.
4. Create alert using `alert() function calls only`.
5. Confirm webhook and custom alert name.
6. Remember that edits require alert recreation.

---

## 15. Production Verification Checklist

For every strategy lifecycle change, verify:

### Entry

```text
TradingView alert delivered
Render receives SETUP
Bridge receives SETUP
Edge PENDING_SETUP was created only from aligned primary + completed 1H + completed 4H direction
Edge PENDING_SETUP and pending-only CANCEL update Sheets/site without Telegram
pre-broker Edge SETUP sends no Telegram OPEN
Edge target is finite, positive, directionally valid, and GTC
invalid Edge target returns PENDING_ONLY / EDGE_TARGET_REQUIRED with no IB order
TWS entry fills
TWS target is attached and working
Bridge callback reaches Render
Telegram OPEN is correct
Open Positions row is correct
Dashboard system label is correct
```

### Target

```text
TWS target fills
bridge verifies the broker position is zero
Bridge detects or reconciles fill
Render synchronously completes Open removal, Trades, Closed Trades, and Telegram
retryable publication failure returns HTTP 503 RETRY
Telegram target message is correct
Open Positions row is removed
Closed Trades row is added once
completed duplicate remains ignored after Render restart
No orphan target remains
```

### Manual / external close

```text
IB position is confirmed flat
managed target execution is not falsely inferred
exact bridge Stop Loss execution is not falsely inferred
Render receives EXTERNAL_CLOSE with reconciliation_id
Telegram says Vixale Edge closed manually once
Open Positions exact setup is removed
Closed Trades says Manual Close
unknown price shows price unavailable and no P&L
known execution price/quantity are preserved without P&L or percentage
unconfirmed or non-bridge callback leaves the public ledger open
```

### Opposite flip close

```text
Close is broker-confirmed
Telegram says Vixale Prime / Vixale Edge hit Stop Loss
Sheets event remains FLIP_CLOSE
Dashboard renders FLIP_CLOSE / CLOSE_STOP as Stop Loss
Position is flat or correctly reversed
New opposite target quantity is correct
```

### Vixale Edge Stop Loss

```text
payload-version-2 setup_id exactly matches the managed setup
close reservation is durable before target cancellation
only the exact managed target is canceled and cancellation is verified
target fill during cancellation submits no market close and later publishes TP
partial target fill sizes the close from the re-read remaining IB position
partial target position polling rejects a stale quantity above expected remaining
unconfirmed partial-fill position sync returns EDGE_STOP_POSITION_SYNC_UNCONFIRMED with no market order
partial target execution quantity, price, IDs, expected remaining, and confirmed remaining are persisted
unconfirmed target cancellation returns EDGE_STOP_TARGET_CANCEL_UNCONFIRMED
stale setup returns EDGE_STOP_SETUP_MISMATCH with no broker activity
concurrent/restarted duplicate recovers the stored close and submits no second order
CLOSE_SUBMISSION_PENDING recovery refreshes open/completed orders, executions, and position
the managed reconciliation scheduler resumes active reservations without another alert
webhook and scheduler recovery serialize on the same setup-scoped close lock
the scheduler reloads setup state inside the lock and rejects a stale setup
outside RTH scheduler recovery cancels no target and submits no close/replacement
outside RTH authoritative read-only refresh may still reconcile and publish an already-filled close
publication-only recovery states perform zero broker mutation
publication-only state plus non-flat position persists EDGE_STOP_POST_CLOSE_POSITION_CONFLICT
authoritative no-order recovery permits only one persisted replacement attempt
Rejected/Cancelled/ApiCancelled/Inactive close is retryable, not permanently in progress
ambiguous recovery returns EDGE_STOP_CLOSE_RECOVERY_AMBIGUOUS with no new order
every replacement re-polls position and rejects a stale quantity above expected remaining
Edge close execution is confirmed Filled
bridge verifies the actual IB position is zero with a bounded wait
only then Render receives CLOSE_STOP with broker_confirmed_flat=true
partial target plus Stop Loss produces one full-quantity weighted CLOSE_STOP
all stop attempts remain in close_attempts and are execution-ID deduplicated
every positive mixed/multi-attempt component has a real IB execId
duplicate execIds count once and conflicting duplicate quantity/price withholds publication
reconciliation_id contains the sorted complete execId set
mixed raw JSON contains target and every Stop Loss execution ID, price, and quantity
partial target plus confirmed manual remainder produces one full-quantity Manual Close
Manual Close keeps result and result percentage blank
incomplete mixed evidence withholds publication and retains managed state
partial target creates no standalone TP row
Render awaits Trades, Closed Trades, Open removal, and Telegram publication
retryable Sheets or Telegram failure returns HTTP 503 RETRY
completed callback duplicates remain ignored after Render restart
Filled but non-flat returns EDGE_STOP_CLOSE_POSITION_NOT_FLAT
non-flat state retains managed execution identity and position_after_close
no CLOSE_STOP or RECONCILE_FLAT is published while non-flat
Prime reversal and EOD behavior remain unchanged
```

### Vixale Edge 16:00 ET queued Stop Loss

```text
closing-bar flip emits one v2 NEXT_RTH_OPEN payload per setup + signal bar
payload retains setup_id, signal_session_date, and signal_bar_time
closing-bar signal creates no opposite Pending setup
active GTC target is not canceled by Pine or the queue webhook
queue reservation is durable before webhook acknowledgement
queue snapshots process instance, connection generation, exact signal
timestamp/New York date, and coverage-required start
duplicate queue payload reuses the same reservation and attempt remains zero
restart recovery needs no repeated TradingView alert
same-date restart may use successful since-midnight reqExecutions coverage
next-day reqExecutions success/empty response is not prior-day coverage proof
uninterrupted same-process/same-generation retained fills may prove overnight coverage
restart or connection generation change across midnight persists EDGE_STOP_NEXT_RTH_HISTORY_COVERAGE_UNPROVEN
coverage-unproven state cancels no target, submits no order, and consumes no attempt
coverage-unproven broker-flat state still enters TP/Manual Close reconciliation
same-date and outside-RTH passes submit no order
holiday, missing, unsupported, or ambiguous IB liquid-hours evidence fails closed
next-date wall clock alone is never sufficient
shared lock reloads and revalidates the exact setup before promotion
eligible queue promotes once into the existing Part 3A close sequence
overnight target-flat resolves through TP with no Stop Loss order
overnight external-flat resolves through Manual Close with no Stop Loss order
side/setup/evidence conflict submits no order
no public close occurs until broker-confirmed Render callback publication
Strategy Tester ordinary stops fill immediately; 16:00 queue fills next bar open
Prime/Shrek behavior remains unchanged
```

### EOD

```text
Bridge Shrek watchdog runs at 15:59 ET
Targets are canceled safely
Positions become flat
Render receives confirmed close
Dashboard and Sheets clear open rows
No duplicate Pine close is published later
Edge unfilled Pending emits one final-bar CANCEL on 15m, 30m, 45m, and 60m
Final-bar detection uses the explicit 09:30-16:00 New York custom-session close
Regular- and extended-hours chart alignment does not change that custom close
Render startup and interval cleanup remove exact stale Edge setup_id rows
All Pending upserts/removals and EOD cleanup share one mutation serializer
Render cleanup sends no Telegram or bridge/TWS request
Render cleanup leaves Prime, Open Positions, Closed Trades, and GTC targets unchanged
Edge Pending state and orange line are cleared before the next session
Missing-date or prior-date Pending fails closed on the next session
Edge open positions and active GTC targets remain untouched overnight
```

---

## 16. Change Management Policy

Each architectural patch should include:

```text
1. Problem statement
2. Current behavior
3. Desired behavior
4. Files touched
5. Payload/schema impact
6. Backward compatibility impact
7. Deployment steps
8. Verification plan
9. Rollback plan
10. Handbook update
```

Do not combine unrelated changes in one production patch.

---

## 17. Architecture Decision Log

### ADR-001 — Execution-first publication

**Decision:** No public OPEN or CLOSED state without broker confirmation.  
**Reason:** Prevent false positions and false results when orders are rejected, delayed, or unfilled.

### ADR-002 — Broker-side Shrek 15:59 EOD flatten

**Decision:** The local IB bridge is the sole forced-EOD execution authority
for managed `SHREK` / `SHREK_1_4` positions and begins flattening at 15:59
`America/New_York`. It verifies target cancellation, broker fill, and a zero
position before sending one idempotent callback to Render. `app.js` does not
independently submit an EOD close.
**Reason:** TradingView bar timing cannot guarantee a final-session close, while
parallel Pine and server timers could submit duplicate broker orders. TWS
remains the execution source of truth.

### ADR-003 — Fiona is a separate VECO system

**Decision:** `FIONA_LIMIT_PULLBACK_ATR_TARGET` is publicly labeled Vixale Edge across Telegram, website, dashboard, and Sheets-derived system labels. The internal Fiona identity remains unchanged.
**Reason:** It is a distinct trading model and basket from the internal Shrek / Vixale Prime system.

### ADR-004 — Shrek remains the reclaim system

**Decision:** Shrek, `SHREK`, `SHREK_1_4`, `FIONA_PULLBACK_HTF_ATR_TARGET`, and supported legacy Opposite-Flip identifiers remain the reclaim system internally and render publicly as Vixale Prime.
**Reason:** Preserve internal ecosystem compatibility while using the current public Vixale naming.

### ADR-005 — Variant-first classification

**Decision:** Internal Fiona Limit classification must run before generic Opposite Flip / Shrek classification; public renaming does not alter that precedence.
**Reason:** Both Pine scripts share a generic strategy identifier.

### ADR-006 — Paid Render instance, Hobby workspace

**Decision:** Keep the workspace on Hobby and run the Vixale web service on the paid Starter instance.  
**Reason:** Prevent sleep and free-hour exhaustion without paying for unnecessary team features.

### ADR-007 — NT8 Break at EOD required

**Decision:** All Fiona NT8 tests use `Break at EOD=True`.  
**Reason:** Required for TradingView bar alignment and valid optimization results.

### ADR-008 — Git-hosted living developer handbook

**Decision:** `/docs/VECO_DEVELOPER_HANDBOOK.md` in `ipotrader22-cloud/tv-telegram-bot` is the canonical project memory. Architectural changes update the handbook in the same branch and commit as the related code.  
**Reason:** Chat history and temporary downloaded artifacts are not reliable long-term sources of truth.

### ADR-009 — Standing owner authorization for normal merge/deploy

**Decision:** Normal owner-requested Engineering changes use a feature branch, checks, complete diff review, and Pull Request. When the task satisfies the eligibility rules in §14.2, the owner's standing 2026-10-06 instruction pre-authorizes Codex to merge the clean PR to `main` and allow the normal production deployment without a second confirmation message. Sensitive/excluded operations retain their task-specific approval or promotion gates.  
**Reason:** This removes a repetitive confirmation click while preserving clean-PR, test, Source-of-Truth, rollback, trading-freeze, secrets/config, destructive-operation, and deployment-verification safeguards.

### ADR-010 — Repository-root Codex instructions

**Decision:** `/AGENTS.md` is the persistent operating policy for Codex in this repository. It records the standing owner merge/deploy authorization and its exceptions so future Engineering sessions do not rely on chat memory for that workflow preference.  
**Reason:** Project chat memory may be unavailable or non-persistent; repository-root instructions provide a durable, reviewable workflow contract.

### ADR-011 — Public Vixale system names and Stop Loss terminology

**Decision:** Public surfaces render internal Shrek identities as `Vixale Prime`,
internal Fiona identities as `Vixale Edge`, and `CLOSE_STOP`, `FLIP_CLOSE`, or
equivalent opposite-flip descriptions as `Stop Loss`. Internal strategy IDs,
classification, raw events, Sheets values, payload contracts, and execution
behavior remain unchanged. Historical records are mapped when rendered rather
than rewritten.
**Reason:** Present consistent customer-facing product names and exit terminology
without changing the backward-compatible VECO execution contract.

### ADR-012 — Vixale Edge session-bound pending and overnight-open policy

**Decision:** Vixale Edge v1.1 creates pending setups only from confirmed RTH
flips before the closing bar only when completed 1H and 4H SuperTrend bias both
confirm the new direction. A pending setup has a stable `setup_id` and is
permanently invalidated by loss of either HTF confirmation, an opposite primary
flip, or RTH expiry. Cancellation removes the virtual entry and planned target,
emits one publication-only `PENDING_ONLY` event, and clears the setup so later
HTF realignment cannot reactivate it.

The final RTH bar for 15-, 30-, 45-, and 60-minute alerts is recognized only
when the confirmed bar's explicit `09:30-16:00`
`America/New_York` custom-session `time_close()` equals 16:00. The
session-filtered `time()` / `time_close()` representation is independent of
regular- versus extended-hours chart-bar alignment; the chart `time_close`
variable and a timeframe-duration heuristic are not used. A stored-session
fallback treats a missing or different New York date as stale and prevents
prior-session state from working the next day. Filled Edge positions are never
closed at EOD; their ATR targets remain GTC overnight. `app.js` publishes
Pending/CANCEL state to Sheets/site without Telegram, keeps pre-broker `SETUP`
execution-first, and publishes Telegram/Open only after broker-confirmed
`ENTRY_FILL`. A new pending setup publishes the current primary SuperTrend
`stLine` as `stop`, while preserving the frozen prior level separately as
`broken_stl`; broker-confirmed Telegram OPEN copy renders that threshold as
`Close Under` for LONG and `Close Over` for SHORT.

The July 30, 2026 miss was not reproduced by applying the legacy predicate to
modeled 15/30/45/60 final bars under regular and extended alignment. Alert
snapshot divergence remains possible because TradingView alerts retain their
creation-time source/settings/interval, but it is not established as the
incident root cause. `process_orders_on_close=false` controls simulated
same-tick fills, not whether the confirmed-bar strategy calculation can execute
a direct `alert()` call.

Render independently scans the existing `Pending` worksheet at startup and
every five minutes. It uses the existing Edge classifier plus immutable
`flip_bar_time` or the timestamp embedded in the exact `setup_id`, never only
the mutable row timestamp. Current-date rows remain until 16:00 ET; prior-date
rows are catch-up eligible on restart. Cleanup revalidates and deletes only
exact Edge identities and never publishes Telegram, forwards to the bridge,
touches execution-backed position/close sheets, or changes broker/GTC-target
state. Its complete read-through-delete sequence shares one Pending-only
mutation serializer with `PENDING_SETUP`, exact Edge `CANCEL`, `ENTRY_FILL`
Pending removal, and legacy symbol/side cleanup. This prevents concurrent row
deletions or appends from invalidating a validated row number without
serializing unrelated Open Positions or Closed Trades work.
**Reason:** Keep unfilled intent session-bounded while preserving the strategy's
overnight-position design and execution-first public ledger. Permanent
invalidation prevents an obsolete virtual order from silently reactivating
after its confirming market structure has disappeared. The independent Render
cleanup prevents an active, stopped, or divergent TradingView alert snapshot
from leaving virtual Pending rows indefinitely without creating a second
execution lifecycle.

**Deployment dependency:** This Part 2 source and server support must not be
activated in TradingView until the unfinished Part 3 migration is completed and
approved. This branch does not deploy or activate alerts.

### ADR-013 — Vixale Edge bridge isolation and evidence-based flat reconciliation

**Decision:** Vixale Edge is classified before generic Opposite Flip execution.
It may hold one managed position per symbol across timeframes, enters with an
ordinary MARKET order only when a finite, directionally valid frozen GTC target
is present, and never performs broker reversal-delta or stacking. Invalid
targets return `PENDING_ONLY / EDGE_TARGET_REQUIRED` before broker activity. A
later flat state is TP only with exact managed target execution evidence plus a
confirmed zero broker position, Stop Loss only with exact bridge-close
execution evidence followed by a bounded confirmed-zero position check, and
otherwise `EXTERNAL_CLOSE` / `Manual Close`. A Filled Edge Stop Loss that is
still non-flat persists `EDGE_STOP_CLOSE_POSITION_NOT_FLAT` and its execution
identity for recovery, and publishes neither `CLOSE_STOP` nor
`RECONCILE_FLAT`.

Payload-version-2 Stop Loss handling requires an exact active `setup_id` and a
durable setup-scoped close reservation before broker activity. It cancels and
verifies only the exact managed target, re-reads the broker position after the
target reaches a proven terminal state, and sizes any market close from that
current quantity. A partial target requires bounded position synchronization
at or below original quantity minus confirmed target executions; otherwise it
returns `EDGE_STOP_POSITION_SYNC_UNCONFIRMED` without a close order. A target
fill during cancellation produces no Stop Loss order; an ambiguous cancellation returns
`EDGE_STOP_TARGET_CANCEL_UNCONFIRMED`; a stale setup returns
`EDGE_STOP_SETUP_MISMATCH`. The deterministic setup-hash close `orderRef` and
reservation state prevent concurrent and post-restart duplicate orders.

An existing `CLOSE_SUBMISSION_PENDING` reservation is recovered through
bounded authoritative refresh of open orders/trades, supported completed-order
and execution history, and position. Exact order or execution evidence is
adopted without resubmission. Authoritative proof of an open managed position
and no matching close permits one persisted replacement attempt only after the
bounded position gate confirms the managed side and a quantity no greater than
original quantity minus confirmed target executions; stale position data
returns `EDGE_STOP_POSITION_SYNC_UNCONFIRMED` with no order. A rejected or
canceled close follows the same capped recovery. Ambiguity returns
`EDGE_STOP_CLOSE_RECOVERY_AMBIGUOUS` with no order. Flat recovery submits
nothing and defers to execution-evidence reconciliation.

The existing managed-position reconciliation scheduler performs this recovery
automatically after bridge restart and on every poll for active close
reservation states. It does not require a repeated TradingView alert. It
shares the webhook close lock, reloads and revalidates the exact setup inside
that lock, persists each transition before broker activity, adopts an already
accepted order, and honors the attempt cap. All scheduler target cancellation
and close/replacement submission is RTH-only and requires the configured stock
market-close block policy. Outside RTH it returns
`EDGE_STOP_RECOVERY_DEFERRED_OUTSIDE_RTH`, preserves the GTC target, and permits
only authoritative read-only refresh, flat reconciliation, and Render
publication retry.

Broker-action and publication-only recovery states are separate.
`CALLBACK_PENDING`, `MIXED_EXIT_EVIDENCE_INCOMPLETE`, and
`POSITION_FLAT_RECOVERY_PENDING_RECONCILIATION` never cancel or submit orders.
A non-flat broker position in one of those states becomes
`EDGE_STOP_POST_CLOSE_POSITION_CONFLICT` and requires explicit/manual
intervention. Ambiguous recovery remains non-mutating until authoritative
evidence resolves a specific state. `FILLED_POSITION_NOT_FLAT` can close only
an exact, execution-proven residual from the same setup.

Observation-only `CLOSE_SUBMITTED` is resolved by authoritative terminal
broker state. Filled plus flat advances to
`POSITION_FLAT_RECOVERY_PENDING_RECONCILIATION`; Filled plus non-flat advances
to `FILLED_POSITION_NOT_FLAT`; Rejected, Cancelled, ApiCancelled, or Inactive
plus an open managed-side position advances to
`EDGE_STOP_CLOSE_REJECTED_POSITION_OPEN`; working Submitted, PreSubmitted, or
PendingSubmit remains in progress. Ambiguous or non-authoritative evidence is
persisted as `EDGE_STOP_CLOSE_RECOVERY_AMBIGUOUS`. None of these read-only
transitions submits a broker order in the same pass.

A partial target followed by Stop Loss is one public `CLOSE_STOP` for the full
original quantity at the confirmed execution-weighted exit price. Every close
attempt is retained in managed JSON as `close_attempts`; reconciliation
aggregates confirmed fills across all attempts by real IB `execId`. Every
positive target, Stop Loss, or manual component requires an `execId`;
order-level identity alone is insufficient. Exact components are combined
from `trade.fills` and execution history. Identical duplicates count once,
overlapping ID sets retain their non-overlapping executions, and a conflicting
duplicate ID is ambiguous. A trade with multiple `execId` values is complete
when every execution has exact quantity and price and their unique total
equals broker cumulative filled quantity. Multi-execution partial-target
components are reconstructed and persisted from authoritative history after
restart. The unique component quantity must equal the original position, the
reconciliation identity contains the sorted complete `execId` set, and raw
JSON retains all components with reason
`IB_STOP_CLOSE_WITH_PARTIAL_TARGET_EXECUTION_CONFIRMED`. Incomplete component
evidence is persisted and retried, never published as a remainder-only close
or separate partial TP.

Read-only recovery treats refreshed execution-history persistence as a hard
precondition. A failed managed-file save returns
`EDGE_STOP_STATE_PERSISTENCE_FAILED` and authorizes no broker mutation or state
advance. In particular, a proven residual cannot be submitted until the exact
components proving that residual are durably saved.

When the remainder is an unambiguous post-entry manual execution, confirmed
target and manual components instead produce one full-quantity
`EXTERNAL_CLOSE` / `Manual Close` at their weighted actual price. Incomplete
component evidence is withheld, and Manual Close result/result percentage
remain blank.

Broker-confirmed Edge TP and `CLOSE_STOP` callbacks use synchronous persistent
Render publication keyed by `setup_id + reconciliation_id + event`. HTTP 200
means exact Open removal, one Trades row, one Closed Trades row, Telegram, and
Trade Metadata completion markers all succeeded; retryable failures return HTTP 503
and repair only missing components. `Trade Metadata` is authoritative for Edge
close identity, broker evidence, raw open/close payloads, ledger completion,
Telegram completion, and publication completion. The human-facing `Closed Trades`
sheet remains compact and is not used to reconstruct technical publication state;
legacy raw JSON in older rows may be read only as a compatibility fallback.
Broker evidence prefers exact `permId`,
then exact `orderId`;
legacy `orderRef` alone requires post-entry timestamped, quantity-complete,
unambiguous evidence. External Manual Close price/quantity attribution also
requires a reliable managed entry timestamp and a parseable, post-entry
execution timestamp. Manual Close is withheld without that evidence; when
published it retains actual price/quantity but never calculates fallback P&L.
The managed file persists
order/execution identity and a stable reconciliation claim until the fixed
callback is durable in the local Render outbox. The outbox then owns delivery
until Render confirms publication.

**Reason:** The shared Fiona/Prime strategy text previously allowed Edge to
enter Prime reversal handling, while flat-position reconciliation could
fabricate a TP at the stored target without broker evidence. Explicit family
isolation and durable execution identity keep TWS as the source of truth.

**Schema impact:** `Trade Metadata` extends through column Y with Edge close
identity, broker confirmation, and publication-state columns. Bridge identity
remains in the managed-position JSON; `Closed Trades` remains human-readable A:J.

**Activation dependency:** Part 3A remains the broker-close foundation. Part
3B implements the queued 16:00 Vixale Edge Stop Loss in source, but source
completion is separate from deployment and activation. Vixale Edge 1.1
TradingView alerts must remain inactive until Part 3B is reviewed, merged,
locally deployed, verified, and explicitly approved. Existing Fiona alerts are
not removed by this source patch.

### ADR-014 â€” Vixale Edge 16:00 signal queues for the next confirmed RTH

**Decision:** A confirmed Vixale Edge opposite flip on the bar closing at
16:00 `America/New_York` sends one v2 `CLOSE_STOP` with
`close_execution_policy=NEXT_RTH_OPEN`. The bridge persists
`QUEUED_NEXT_RTH_OPEN` without broker mutation and automatically resumes it
only on a later New York date, inside stock RTH, after authoritative
position/execution history, queue-ownership continuity, and IB contract
liquid-hours confirmation. Queue ownership snapshots the managed side and
quantity, entry identity/execution IDs, exact target identity, setup, signal
session date, and signal bar time. Before promotion, all post-signal symbol
executions must be exact queued-target fills or exact bridge closes in the same
reservation, the target identity must remain continuous under
`permId > orderId > orderRef`, and the position must equal the original
quantity less exact target fills. It then reuses the complete Part 3A Stop Loss
lifecycle. The GTC target remains active overnight and wins through TP
reconciliation if it fills first; an external flat wins through Manual Close
reconciliation. No queued signal changes public state.

Default TWS `reqExecutions` history begins at the current day's midnight, so a
successful next-day response is not previous-day coverage proof. Same-day
signals may use the successful since-midnight response. Previous-day promotion
requires the same bridge process instance and unchanged IB connection
generation from queue creation through recovery, allowing continuously retained
fills and the current API response to form one covered interval. The queue
persists both identities and every coverage scope/reason field.

If process or connection continuity across midnight is lost, recovery persists
`EDGE_STOP_NEXT_RTH_HISTORY_COVERAGE_UNPROVEN`. This is a read-only,
zero-attempt state: no target cancel, close/replacement order, Stop Loss
publication, or managed clear may occur. Broker-flat TP/Manual Close
reconciliation remains available. A same-date restart may recover from the
since-midnight response; an overnight gap requires manual reconciliation.
Automatic recovery after such a gap would require a separate durable broker
execution-history source, which Part 3B does not implement. No undocumented
TWS Trade Log setting is assumed.

**Reason:** A market order created on the 16:00 closing bar must not be held
blindly across a weekend/holiday or race an overnight GTC target. Durable queue
identity, exact setup locking, and broker-session evidence preserve
execution-first behavior without implementing a second close path. The durable
ownership snapshot prevents a manually closed then same-side reopened position,
a manual partial close, or a new same-side add from inheriting the stale queued
close. Unproven continuity persists
`EDGE_STOP_NEXT_RTH_OWNERSHIP_CONFLICT` and performs no broker or public-ledger
mutation.

Failing closed after an execution-history gap is intentionally safer than
possibly flattening a manually closed and subsequently reopened replacement
position.

**Pine emulator note:** `process_orders_on_close=false`, immediate pre-16:00
stops use `immediately=true`, and the closing-bar tester exit fills on the next
available bar open. This represents the 09:30 ET next-RTH open only on an
RTH-only chart/session. With extended-hours bars enabled, TradingView may fill
on the next extended-hours bar; live bridge execution remains IB-RTH-gated.
Bar-based results cannot reproduce IB session-detail failures or exact
overnight execution ordering, so universal tester/live parity is not claimed.

**Schema impact:** None. Queue state is stored only in existing managed-position
JSON. No `app.js`, route, Google Sheets column, or public ledger contract
changes.

**Deployment/activation status:** Part 3B implementation is complete in source
only when its feature PR is reviewed and merged. That is separate from local
bridge deployment and TradingView alert activation. This change does not
deploy/restart `C:\ib_bridge\ib_bridge.py`, activate Vixale Edge 1.1 alerts, or
remove existing Fiona alerts.

---

### ADR-015 — Private option proof storage with authenticated proxy delivery

**Public availability extension (2026-09-30):** The public Options journal reads
the existing `Option Proofs!A2:G` metadata with read-only Sheets credentials,
alongside its existing `Option Journal!A:S` read. Journal Q:S remain Notes,
Created At, Updated At; they are not proof fields. Only validated trade/proof IDs
are retained for the existing `/dashboard/options/:id/proofs/:proofId` links.
Storage keys, filenames, and owner actions are not rendered. At the owner's
explicit request, public Notes now comes from Option Journal column Q, matching
the admin/live journal, and is HTML-escaped between P&L and Proofs. Notes wrap
inside the existing content width; empty notes display a dash.
Anonymous proof requests still redirect to `/login`; approved viewer access is
still required. Multiple proofs use a native disclosure containing individual
view links. Metadata-read failure preserves the journal and displays a brief
availability message without creating or modifying a worksheet.

The public journal shows the eight newest entries with an in-page Show More /
Show Less button. All history remains in the response; no-JavaScript visitors
can see every row. Desktop uses thirteen compact fixed-layout columns, omitting
secondary times and the nonessential Exit Date column. Mobile presents labeled
trade cards. The existing compact SVG now includes exit-date ticks, dollar
ticks, and dotted horizontal gridlines including zero. Mobile card cells must
reset inherited table widths to `auto`; otherwise the first date cell can
collapse even when the page passes horizontal-overflow checks. The production
browser regression also checks that this cell is at least 100px wide. Credit/Debit formulas,
closed-only filtering, exit-date grouping, cumulative calculation, cache TTL,
preview order, CTAs, and authentication remain unchanged. No trading, execution,
broker, Google Sheets writer/schema, or admin implementation changes are involved.

Rollback: revert the Options public-journal/chart presentation commit and
redeploy. No proof-file, worksheet, broker-state, or customer-data rollback is
needed. Record the exact PR/deployment/production QA in the Current-State manifest
after live verification.

**Decision:** Option-trade brokerage screenshots are stored as private files
beneath the server directory configured by `OPTION_PROOFS_DIR`. Production must
mount that directory on a Render persistent disk; the recommended configuration
is a disk mounted at `/var/data` with `OPTION_PROOFS_DIR=/var/data/option-proofs`.
Generated storage keys and trade associations are stored in a separate
`Option Proofs` worksheet. The disk directory is not exposed as a static public
path, and raw storage keys are never rendered as public links.

Owner uploads are accepted only from the authenticated `/admin/live` surface,
validated by same-origin checks, compressed in the browser, revalidated by
server-side MIME signature checks, and limited to three screenshots per option
trade. The authenticated dashboard receives only application proxy links. The
Node process streams a file only after validating the dashboard or owner cookie
and the proof-to-trade relationship.

**Reason:** Render's ordinary service filesystem is ephemeral across deploys and
restarts. An attached persistent disk provides durable private screenshot bytes
without adding a second cloud-storage identity, while the separate Sheets
metadata preserves the existing Option Journal association model. Authenticated
proxy routes avoid permanent public file URLs and preserve owner-only
upload/delete controls.

**Operational constraint:** A Render persistent disk is required before proof
uploads are enabled. The web service must remain a single instance because the
disk is attached to one service instance. Attaching the disk also changes deploy
behavior: disk-backed services do not use zero-downtime deploys, so activation
and later deploys should be scheduled outside live signal windows.

**Execution impact:** None. Proof upload, view, and deletion do not call the IB
bridge, TradingView handlers, Telegram, or the execution-backed trade ledger.

**Rollback:** Revert the proof feature commit and redeploy the previous
confirmed commit. Existing files under `OPTION_PROOFS_DIR` and the `Option
Proofs` worksheet remain inert until explicitly deleted. Removing the Render
disk is a separate infrastructure action and must not be part of an automatic
code rollback.

---

### ADR-017 — Dashboard access requires bot defense, email verification, and manual approval

**Decision:** A public dashboard access submission does not enter the owner Pending queue until it passes the existing honeypot, bounded IP/email rate limits, server-validated Cloudflare Turnstile, and one-time email verification. Email verification changes only request review state; it cannot create a viewer code. The existing authenticated owner Approve action remains the sole viewer-code creation path. Rejected requests remain for audit; unlinked spam requests may be physically deleted only by the same owner authorization guard, and code-linked requests cannot be deleted from the request table.

**Reason:** Public form submission and email delivery are insufficient evidence of a legitimate applicant. Separating anti-bot admission, email ownership proof, and manual access approval prevents automated submissions from filling Pending while preserving the established dashboard viewer-code trust boundary.

**Schema impact:** `Dashboard Access Requests` extends from A:I to A:L by appending verification token hash, expiration, and verified timestamp. Existing historical A:I rows remain parseable. No dashboard access-code schema, trading worksheet, webhook payload, bridge, Pine, order, risk, or broker lifecycle contract changes.

**Deployment impact:** Production requires a Cloudflare Turnstile widget and Render environment variables `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. The secret is never browser-exposed. If configuration is incomplete, new public requests fail closed. Activation must be verified from the live Render deployment and public form before being recorded as active.

---

### ADR-023 — Vixale Edge GTC targets may execute in supported extended hours

**Decision:** Vixale Edge keeps its frozen ATR profit target as one broker-side
GTC limit order, but the bridge sets IB `outsideRth=true` on the attached
target and on any repaired replacement target created after a partial entry
fill. This permission is Edge-only. It does not change the frozen target price,
target quantity, entry rules, signal timing, Stop Loss conditions, queued
next-RTH close policy, or broker-confirmed publication requirements. Prime,
EMA Pullback, and other target families retain their prior outside-RTH behavior.

Edge market entries remain subject to the existing stock RTH entry gate. Edge
opposite-flip / Stop Loss market closes remain subject to the existing RTH close
gate. A target fill outside RTH still becomes a public TP only through the
existing exact target-execution evidence plus broker-flat reconciliation.

**Overnight venue boundary:** IBKR's distinct Overnight and Overnight+Day stock
sessions do not support GTC orders. Therefore `outsideRth=true` expands Edge
target eligibility to supported pre-market and after-hours execution but does
not provide the separate 20:00-03:50 ET Overnight venue. True multi-day
Overnight coverage requires a future durable target-rearm design that can
replace an expiring DAY-style Overnight+Day order without leaving an
unprotected window, duplicating targets, or breaking exact order/execution
identity.

**Reason:** Edge intentionally holds approved positions beyond the regular
session. Allowing the already-frozen profit target to execute during supported
extended hours captures valid target opportunities without modifying research
logic or weakening Stop Loss safety. Keeping the separate Overnight venue out
of this patch avoids pretending that a GTC order can provide unsupported 24/5
coverage.

**Schema/payload impact:** None. No TradingView payload, Render route, Google
Sheet column, or public lifecycle schema changes. The change is local bridge
order configuration only.

**Deployment impact:** Repository merge alone does not update
`C:\ib_bridge\ib_bridge.py`. Local bridge deployment/restart and paper
verification are separate owner-approved steps. Verify an Edge target appears
as GTC with outside-RTH eligibility in TWS and confirm that Prime targets and
Edge Stop Loss execution remain unchanged.

**Rollback:** Revert this bridge/handbook change and redeploy the previous
reviewed bridge. Existing broker orders must be inspected rather than assumed
to mutate automatically when code is rolled back.

---

## 18. Open Documentation Items

The following should be added when next inspected:

- exact Render repository folder tree;
- exact `package.json` scripts and dependencies;
- full list of public and private Express routes;
- dashboard HTML structure and CSS separated from landing-page CSS;
- exact Render Auto-Deploy configuration and watched branch;
- backup and rollback locations;
- exact Google Sheet document ownership and permissions model;
- whether strategy/system should become an explicit Sheet column rather than derived from raw JSON;
- unified admin panel requirements, if one is built later.

---

## 19. Owner Option Trading Journal

The website provides an owner-only manual option journal for personal
recordkeeping. It uses `ADMIN_DASHBOARD_KEY`, private no-store headers, POST for
all mutations, same-origin validation, and immutable UUID record identifiers.

Routes:

```text
GET  /admin/options/new
GET  /admin/options
POST /admin/options
GET  /admin/options/:id/edit
POST /admin/options/:id
POST /admin/options/:id/delete
POST /admin/options/:id/proofs
GET  /admin/options/:id/proofs/:proofId
POST /admin/options/:id/proofs/:proofId/delete
GET  /dashboard/options/:id/proofs/:proofId
```

The owner-only `GET /admin/live` page includes an Option Journal preview below
the existing Live Dashboard sections. It shows the latest 20 option records,
newest first, without filters, and links to the existing create, full-journal,
edit, and POST delete routes. Each row also includes owner-only proof controls:
view existing screenshots, upload another screenshot, or delete an individual
proof. Full filtering remains available only on `GET /admin/options`.

Legs are formatted for display only. Stored values remain unchanged. The
journal tables split display text on line breaks, `/`, semicolons, commas, and
repeated `Long` or `Short` markers; each resulting leg is HTML-escaped and
rendered on its own compact line. The entry form recommends entering one leg
per line for the clearest display.

The feature automatically creates an isolated `Option Journal` worksheet when
absent and writes user values in `RAW` mode. Columns A:S are:

```text
ID, Trade Date, Entry Time, Symbol, Strategy, Legs, Expiration, Contracts,
Multiplier, Trade Type, Entry Price, Exit Date, Exit Time, Exit Price, Fees,
Status, Notes, Created At, Updated At
```

Proof metadata is stored separately in an automatically created `Option Proofs`
worksheet. Columns A:G are:

```text
ID, Trade ID, Storage Key, File Name, Mime Type, Size Bytes, Uploaded At
```

The actual screenshot bytes are stored beneath `OPTION_PROOFS_DIR`. Production
must point this variable to an attached Render persistent disk; the recommended
configuration is:

```text
Render disk mount path: /var/data
OPTION_PROOFS_DIR=/var/data/option-proofs
```

The application creates the final directory when the first screenshot is saved.
Files use generated UUID-based storage keys, restrictive directory/file modes,
and are never served through Express static middleware. Authenticated routes
proxy the bytes after checking the journal association and the appropriate
owner or dashboard cookie.

The browser accepts PNG, JPG, or WebP input, resizes/compresses it to JPEG when
necessary, and submits at most 1.4 MB of decoded image data. The server validates
base64 syntax, allowed MIME type, image magic bytes, owner authentication, same
origin, option-trade existence, and the three-proof-per-trade limit before
writing the file and appending its metadata row.

P&L is derived only for closed records and is never entered manually:

```text
Credit: (entry price - exit price) × contracts × multiplier - fees
Debit:  (exit price - entry price) × contracts × multiplier - fees
```

This feature is recordkeeping only. It does not call the IB bridge, TradingView
handlers, Telegram helpers, VECO lifecycle code, or broker execution. It does
not read from or write to `Trades`, `Pending`, `Open Positions`,
`Closed Trades`, or legacy `Positions`.

The authorized public `GET /dashboard` view displays only Trade Date, Symbol,
Strategy, Legs, Expiration, Contracts, Credit/Debit, Entry Price, Exit Price,
Status, derived P&L, and authenticated brokerage-screenshot links. It shows the
latest 20 records, newest first, without filters. It never renders Notes,
owner upload/delete controls, create buttons, internal IDs, storage keys,
Created At, Updated At, owner-authentication details, worksheet credentials, or
internal errors. Screenshots are labeled as owner-provided and may be cropped or
redacted; the application does not claim independent broker verification.

Owner mutation surfaces remain protected by `ADMIN_DASHBOARD_KEY`. Option
Journal records are not published through public APIs, Telegram, or VECO
execution-backed Sheets. Proof files remain private on the persistent disk and
are streamed only after owner or dashboard-cookie authorization. Proof metadata read failure
falls back to the normal journal without links; journal read failure on either
dashboard is caught and logged server-side without exposing internal details,
and existing dashboard content continues rendering with a restrained warning
only in the journal section.

Rollback: revert the applicable dashboard journal/proof commit and redeploy the
prior confirmed commit. Reverting the proof patch removes upload and screenshot
links without changing saved Option Journal records. Existing files beneath
`OPTION_PROOFS_DIR` and the `Option Proofs` worksheet remain inert historical
data; deleting either requires separate explicit approval. Removing or resizing
the Render disk is a separate infrastructure action.

---

### ADR-016 — Durable TradingView Inbox and evidence-only manual close

**Decision:** Render persists every recognized non-broker TradingView lifecycle
delivery to a deterministic local ingress spool before HTTP 200. On the
production Render service that spool defaults to the persistent disk at
`/var/data/vixale_webhook_inbox_spool.json`; development/test falls back to the
OS temporary directory unless `WEBHOOK_INBOX_SPOOL_FILE` is configured. The
write is atomic and fsynced. A failed local durable write returns HTTP 503.
After the local write succeeds, Render ACKs immediately and the worker migrates
the delivery to the Google Sheets `Webhook Inbox`, which remains the
authoritative processing/retry queue. A deterministic delivery ID deduplicates
both TradingView retries and spool-to-Sheets migration; per-item backoff and
bounded recovery concurrency remain controlled by
`WEBHOOK_INBOX_MAX_CONCURRENCY` (default 4). Entry `SETUP` work expires after
90 seconds by default. A reliable payload alert/signal/bar-close timestamp is
used when available, with the original receipt time only as fallback;
setup-origin `flip_bar_time` and bar-start identity do not age a later
virtual-limit fill. Close/cancel safety work does not expire. COMPLETE status
persistence is awaited inside the retry boundary, so a post-side-effect
status-write failure becomes RETRY rather than an escaped lost promise.

The worker itself is single-flight and polls no faster than every 15 seconds.
Worker-owned Inbox reads disable gaxios request retries only for those reads.
A 429 or Sheets rate-limit reason starts one shared exponential cooldown with
jitter, beginning at 60 seconds and capped at five minutes; ticks during the
cooldown issue no worker reads, and a successful Inbox read resets the backoff.
This quota control changes neither the Inbox schema nor durable ownership,
per-item retry state, bounded processing concurrency, or the 90-second SETUP
execution TTL.

TradingView Edge v2 lifecycle admission is based on a structurally valid
canonical `setup_id`, matching explicit symbol/side, and the supported event
set (`PENDING_SETUP`, `SETUP`, pending-only `CANCEL`, `CLOSE_STOP`). Render
derives a missing redundant timeframe from that identity and normalizes a valid
JSON object, string, or UTF-8 Buffer before admission. Decoding must yield one
object, never an array or malformed input. Optional Fiona classifier fields are
not an admission dependency. This exception is source-scoped to TradingView; it
does not weaken the separate broker callback confirmation, flat-position,
execution identity, or reconciliation requirements. Structural validation
returns either the parsed canonical identity or one stable reason code. Only an
about-to-be-ignored request logs bounded transport/identity fields and that
reason; raw bodies and authorization data are excluded.

The bridge's `make_entry_fill_payload()` copies the canonical SETUP fields but
explicitly overwrites `source=IB_BRIDGE` and `event=ENTRY_FILL`. It carries the
actual IB fill price and quantity, entry execution IDs and normalized execution
identity, entry/target order identities, target metadata, and a missing canonical
timeframe derived from `setup_id`. A deterministic `bridge_delivery_id` keys the
same callback across retries. Render requires this broker source contract plus
canonical Edge identity and complete execution evidence. A fully populated
`source=TradingView` ENTRY_FILL remains rejected even when it invents non-zero IB
IDs and Render-forward markers. `ENTRY_FILL` remains outside the TradingView
event allowlist. Edge target, broker-confirmed Stop Loss, Manual/External Close,
and reconcile behavior retain their existing flat, execution-identity,
reconciliation, and durable-publication gates; Prime classification and trading
semantics are unchanged.

The bridge durably queues ENTRY_FILL, TP, Stop Loss, Manual Close, and
`RECONCILE_FLAT` callbacks before delivery. ENTRY_FILL uses the generic outbox
without clearing the managed open position; exit handoff retains its existing
managed-state clearing rules. Each callback has its own
`next_attempt_at`, and recovery is bounded by
`RENDER_OUTBOX_MAX_CONCURRENCY` (default 4), so one poison 503 cannot block later
callbacks or create an unbounded Render request fan-out. Complete absence of an
Open row, Trades/Closed row, and Trade Metadata is not proof of intentional
deletion: the callback stays retryable because it may have arrived before
ENTRY_FILL/Open publication. Render may return terminal HTTP 200 without another
close or Telegram only when the same exact setup has durable evidence of a
previous close in Trade Metadata/completed publication or compatible legacy
Closed raw JSON. Compact Closed Trades identity alone is insufficient. A private
operator can inspect, retry, or explicitly discard a genuinely abandoned local
outbox item through the bridge diagnostic routes; automatic absence never
performs that discard.

Repository bridge code preserves the deployed `v6_edge_exit_durable_v2`
operational contract while retaining the newer strict Edge recovery machinery:
payload-only pending-close handoffs recover after restart, outbox diagnostics and
explicit removal remain available, successful quote pushes log only when
`QUOTE_PUSH_LOG_SUCCESS=true`, and an explicit `NO_EOD_CLOSE` managed row is
excluded from forced flattening. A pending close handoff is also excluded from
target reconciliation, forced EOD flattening, and managed quote subscription so
the same broker lifecycle is not reclassified or executed again. Evidence-only
target/manual reconciliation is not weakened.

A broker-flat position alone is never TP or Manual Close evidence. Edge and
Prime require exactly one matching evidence class: exact attached-target fill,
exact bridge-close fill, or one unambiguous post-entry external closing
execution. Manual Close uses the actual execution price and quantity and is
published only after exact target cancellation is confirmed. Missing,
historical, pre-entry, ambiguous, or cancellation-unverified evidence retains
managed state and publishes nothing.

**Reason:** HTTP acknowledgement before any durable ownership created a loss
window, while waiting on remote Google Sheets before acknowledgement created the
opposite failure mode: TradingView could time out even though Render later
completed the delivery. Durable local ingress ownership closes both windows.
Exact broker evidence still preserves execution-first publication across retries
and restarts. Ledger absence remains ambiguous during out-of-order callback
recovery and therefore cannot be a terminal idempotency signal by itself.

**Schema impact:** The existing `Webhook Inbox` A:M worksheet is unchanged.
Render adds a disk-backed JSON ingress spool on the existing persistent disk;
`Trade Metadata` A:Y remains the technical publication authority and compact
`Closed Trades` A:J remains human-readable. The local bridge JSON Render
outbox is unchanged. TradingView payloads, canonical setup IDs, Pine logic,
sizing, and EOD policy are unchanged.

**Deployment impact:** The repository bridge and deployed
`C:\ib_bridge\ib_bridge.py` were different at implementation time. Merging this
ADR does not update or restart the local bridge; the deployed file remains the
read-only operational baseline, and deploying the reconciled reviewed bridge
file is a separate owner-approved production step. Render deployment likewise
requires merge approval. Do not clear either durable queue during rollout.

---

## 20. Handbook Update Protocol

When a future change is made:

1. Read `/AGENTS.md` and `/docs/VECO_DEVELOPER_HANDBOOK.md` before editing code.
2. Confirm the latest production source files, branch, Git status, and relevant hashes.
3. State `Handbook update required: YES / NO`.
4. Make the smallest safe patch on a feature branch unless an explicitly approved emergency requires otherwise.
5. Update the affected handbook sections in the same branch.
6. Add or amend an ADR when the change is architectural.
7. Update source snapshot/version/hash information when the canonical production baseline changes.
8. Review the code and handbook diff together.
9. Commit code and handbook together.
10. Push the feature branch and merge under the §14.2 standing owner authorization when the task is eligible; otherwise obtain the required task-specific approval before merge.
11. Verify Render and the complete VECO lifecycle after deployment.

A handbook is not considered implemented until it is committed at its canonical Git path. Temporary chat/download copies are not canonical.

## Public Trading Systems information architecture (2026-08-27)

- `/trading-systems` is presented horizon-first at the public product level: **Day Trading** and **Swing Trading**.
- **Day Trading** groups the public system families **Prime** and **Edge**. **Options** is a separate top-level category with its own public intro and protected viewer evidence; do not present Options/Straddles as Day Trading.
- **Swing Trading** is a single public category. Do not split the navigation into Daily and Weekly products; timeframe inputs belong inside each strategy profile.
- Swing strategy presentation can show multi-session holding, ATR / percentage targets, defined risk, and daily-close target / stop evaluation when those rules are part of the approved public strategy specification.
- This information-architecture change is website-only. It does not change signal generation, strategy logic, order routing, TWS / IBKR execution, risk-engine behavior, or live data sources.

### ADR-018 — Shared public navigation and system-aware Results hub (Issue #107 PR 1)

**Decision:** All major public English website surfaces use the shared navigation renderer in `website_navigation_disclosure_refinement.js`. The primary hierarchy is **How It Works**, **Trading Systems**, **Results**, **Services**, and **Help**, followed by a quiet **Log In** action and one prominent **Request Free Access** action. **About** is secondary/footer navigation rather than a competing first-time-visitor task. The shared renderer must also normalize standalone public page headers such as Swing Trading instead of allowing a separate mini-site navigation.

The canonical public Results destination is `/results`. It is a system-aware routing and explanation hub, not a new performance calculation layer:

- **Day Trading** links to the existing public Day Trading live/realized evidence and public closed-trades archive.
- **Swing Trading** links to the existing Swing Leaders research/model portfolio and must state that Swing model results are not broker execution or brokerage-account performance.
- **Options** links to the public Options evidence overview and the existing protected Options viewer; it must never reuse Day Trading performance as an Options result.

`website_public_ia_refinement.js` owns the synthetic `/results` composition using the same narrow route-rewrite pattern already used for other public IA pages. It must not calculate, merge, infer, or synthesize trade results from the three systems.

Homepage Day Trading, Swing Trading, and Options selector cards all route first to their public system-introduction pages:

```text
/trading-systems/day-trading
/trading-systems/swing-trading
/trading-systems/options
```

A system-specific evidence preview may still deep-link to its explicitly labeled evidence block, but a generic top-level **Performance** destination must not silently resolve to Day Trading only.

CTA text must describe the actual destination. An access-form link uses request/access wording; the public Swing page separates **View Swing Portfolio** from dashboard-access requests; Options evidence links remain Options-specific. Existing `/dashboard` and `/trading-systems/options/viewer` authentication and authorization boundaries are unchanged.

**Execution/trading impact:** None. This decision changes website navigation, public routing, copy, and presentation only. It does not change VECO strategy logic, signals, Pine, bridge behavior, TWS/IBKR execution, risk logic, Swing Trading Lab selection/writer behavior, Option Journal write workflow, or Google Sheet trading schemas.

**Rollback:** Revert the Issue #107 PR 1 website/handbook commit(s) and redeploy the prior confirmed website commit. No broker, trading, Pine, workbook, viewer-code, or Option Journal data rollback is required.

### ADR-019 — First-time-visitor homepage hierarchy (Issue #107 PR 2)

**Superseded presentation note (2026-10-06):** The October 6 user-friendliness / conversion contract in §11.5 supersedes the hero CTA hierarchy and primary-navigation implications below where they conflict. The evidence-source, read-only access, no-synthetic-data, and trading-safety boundaries remain in force.

**Decision:** The public homepage teaches a first-time visitor before asking them to interpret detailed performance or access workflows. The canonical top-of-home sequence is:

```text
Hero
-> How It Works
-> Day / Swing / Options comparison
-> one authentic Day Trading evidence preview
-> existing detailed Day Trading evidence
-> existing access and downstream public content
```

The hero keeps the approved H1 **“See how our trading systems perform before you commit.”** and exposes only one primary acquisition action, **Request Free Access**, plus the secondary **Explore Results** action. Returning-user **Log In** remains in shared header navigation and is not duplicated as a full-size hero CTA.

The homepage **How It Works** block must explain the product in plain language before evidence-heavy content:

```text
Explore systems
-> review available evidence
-> request viewer access if useful
```

It must also state that viewer access is read-only, automation/setup/custom development are separate services, and Vixale does not trade or manage customer brokerage accounts.

The homepage category comparison remains **Day Trading / Swing Trading / Options first**. It compares beginner-facing dimensions such as holding horizon, how often a visitor may check the category, public evidence, viewer-access boundary, and the relevant system-introduction route. Internal strategy/product names such as Prime, Edge, Swing Leaders, or Straddles are not introduced in this comparison before the visitor understands the three categories.

The product/evidence preview reuses the existing Day Trading source and mirror targets from the detailed homepage Day Trading block. It must preserve the same freshness state and unavailable behavior, and must never synthesize or substitute profit values. The preview is the strongest visual treatment in the top composition; explanatory sections should use restrained styling and readable text sizes instead of a competing wall of bordered cards.

The older lower-home beginner section beginning **“New to trading systems? Start here.”** is removed when the new early **How It Works** block is present, avoiding duplicate beginner guidance.

**Architecture ownership:** `website_home_conversion_refinement.js` owns the hero copy/CTA hierarchy and removal of the superseded lower beginner section. `website_home_system_selector_refinement.js` owns the top homepage composition, beginner explanation, category comparison, and mirrored Day Trading preview. This continues the existing narrow HTML-refinement architecture and does not expand Issue #107 into the broader preload-consolidation work owned by Issue #89.

**Execution/trading impact:** None. This decision changes homepage information hierarchy, copy, and presentation only. It does not change public data sources, calculations, authentication, viewer-code policy, VECO trading logic, strategy rules, Pine, bridge behavior, TWS/IBKR execution, Swing Trading Lab behavior, Option Journal writes, or Google Sheet schemas.

**Rollback:** Revert the Issue #107 PR 2 homepage/handbook commit(s) and redeploy the prior confirmed website commit. No broker, trading, Pine, workbook, viewer-code, Option Journal, or customer-data rollback is required.

### ADR-020 — Standard public system-page teaching sequence (Issue #107 PR 3)

**Superseded presentation note (2026-10-06):** The October 6 user-friendliness / conversion contract in §11.5 supersedes the older Options public/protected presentation and page-specific acquisition CTA wording below where they conflict. The system-specific evidence, authentication, and no-trading-change boundaries remain in force.

**Decision:** The public Day Trading, Swing Trading, and Options system pages teach first-time visitors in the same semantic order:

```text
What this system is
-> How it differs from the other two categories
-> What the visitor will see
-> What is available publicly now
-> What viewer access adds
-> Evidence/results for this system only
-> One clear page-specific next action
```

The Trading Systems landing page is category-first. Its comparison uses beginner-facing dimensions — holding horizon, how often to check, public availability, and viewer-access boundary — before strategy/product names.

**Day Trading:** The category is explained before Prime and Edge. Prime and Edge are described in practical user terms without exposing proprietary signal-generation rules. Public copy must remain accurate that some approved Edge positions can remain open overnight. Day Trading evidence links stay Day Trading-specific. The page-specific next action is the read-only access request; returning-user login remains in the shared header.

**Swing Trading:** The canonical public page remains the live Swing research/model portfolio. The explanatory layer is inserted before the existing portfolio data without recalculating or rewriting Trading Lab output. It must say that the Swing model portfolio is already public, quotes may be delayed, results are model-portfolio evidence rather than broker execution or brokerage-account performance, and viewer access is not required to inspect Active Portfolio. The page-specific next action is **View Swing Portfolio**.

**Options:** The public intro remains separate from Day Trading and Swing. It explains that Options evidence comes from the owner-entered Option Journal. Protected journal rows, closed-only realized equity, and owner-provided brokerage screenshots remain behind the existing viewer authentication. The page-specific next action is the access request; existing approved viewers can use the shared header login.

**Architecture ownership:** `website_trading_systems_product_refinement.js` owns the Trading Systems landing page and the Day/Options public intro composition (plus the non-data Swing fallback composition). `website_swing_canonical_refinement.js` owns the explanatory sequence layered over the canonical live Swing portfolio. The Swing feed, Options journal workflow, and protected viewer implementations remain separate data/auth owners.

**Execution/trading impact:** None. This decision changes public explanation, page composition, and CTA presentation only. It does not change strategy logic, Pine, signal generation, bridge/TWS/IBKR execution, Swing Trading Lab selection/scoring/writer behavior, Option Journal owner writes, public data calculations, Google Sheet schemas, or existing authentication/authorization.

**Rollback:** Revert the Issue #107 PR 3 website/handbook commit(s) and redeploy the prior confirmed website commit. No broker, trading, Pine, Swing workbook, Option Journal, viewer-code, or customer-data rollback is required.

### ADR-021 — Dedicated public access journey (Issue #107 PR 4)

**Decision:** The canonical public acquisition route is `/access`. It is a presentation/routing layer over the existing secured dashboard-access form and workflow; it does not create a parallel access backend.

The customer-facing process is:

```text
Request access
-> verify email
-> manual owner review
-> receive individual viewer code if approved
-> log in with that code
```

The dedicated page must explain before form submission that access is free and read-only, the email verification link expires after 60 minutes, approval is manual, the viewer code is used on the Log In page, and users should check Inbox plus Spam/Junk when the verification email is not visible. Approved viewer access opens the protected Day Trading dashboard and Options viewer; the Swing research/model portfolio remains public without login.

**Duration policy:** Public copy does not promise a fixed viewer-code duration. Runtime code supports configurable code expiry through `DASHBOARD_VIEWER_DEFAULT_DAYS` and per-code expiration/extension. Until the owner freezes a public duration policy, customer-facing copy remains neutral: access is free, each issued code has its own expiration date, and an expired code no longer logs in. This decision does not change expiry logic or Render environment configuration.

**Form and schema reuse:** `/access` reuses the existing `POST /password-request` form, Turnstile challenge, email-verification workflow, manual approval, code creation, sessions, and authorization. The already-approved `Dashboard Access Requests.Source` field stores presentation context such as `Access page · Day Trading`, `Access page · Swing Trading`, or `Access page · Options`; no new Sheet/API field is added.

System-origin context may be carried in the public URL query (for example `/access?system=day-trading`) only to choose the allowed presentation label and existing Source value. Unknown values fall back to generic `Access page`.

**Backward compatibility:** Legacy `/#password-access` links and the homepage access form remain functional for existing bookmarks/emails. New acquisition CTAs use `/access`. Funnel measurement must count both the dedicated route and the legacy fragment through the same privacy-preserving `access_cta_click` event.

**Architecture ownership:** `website_public_ia_refinement.js` owns the synthetic `/access` composition by reusing the existing landing-page access section. `website_navigation_disclosure_refinement.js` owns shared-nav access destinations and system context. `lib/website-funnel-client.js` owns client-side CTA measurement compatibility. Access security remains owned by `website_dashboard_access_security.js` and `lib/dashboard-access-security-*.js`.

**Execution/trading impact:** None. This decision does not modify Turnstile, verification tokens, email delivery logic, owner approval, viewer-code creation/expiry/session behavior, protected route authorization, Google Sheet schemas, strategy logic, Pine, bridge/TWS/IBKR execution, Swing Trading Lab behavior, or Option Journal writes.

**Rollback:** Revert the Issue #107 PR 4 website/handbook commit(s) and redeploy the prior confirmed website commit. Legacy homepage-fragment access remains available without broker, trading, Pine, workbook, Option Journal, viewer-code, or customer-data rollback.

### ADR-022 — Four-path Services taxonomy and intent-preserving forms (Issue #107 PR 5)

**Decision:** The public Services page presents one commercial taxonomy with exactly four paths:

1. **Signals & Research**
2. **Automation / Setup**
3. **Strategy Review / Development**
4. **Custom Bot / Integration**

Free viewer access is a small separate path to `/access`, not a fifth paid-service card.

Each service card explains what the visitor provides, what Vixale returns, the expected request/consultation outcome, and the pricing posture. The website does not invent fixed prices. Scoped work is discussed or quoted only after the request is understood.

**Intent routing:**
- Signals & Research uses the existing `POST /appointment-request` contract with the existing `request_type` field set to `Signals & Research`. The public Research form asks only research/use-case questions and does not default to TWS/IBKR/automation questions.
- Automation / Setup continues to use the existing `POST /appointment-request` form and may ask about TradingView, TWS/IBKR, alerts, dashboards, and setup state.
- Strategy Review / Development continues to use `POST /strategy-review` and asks for strategy-specific market/rules/goal context.
- Custom Bot / Integration continues to use `POST /bot-request` and asks for project behavior, market, platform/broker, and integration needs.

No new service-request schema or backend route is introduced. The existing appointment fields carry the Research request type; backend delivery behavior remains unchanged.

The legacy six-scenario **What can we help you with?** Services choice block is not rendered on the canonical Services page. Existing underlying form routes remain available and are reused rather than duplicated.

Customer-facing forms must not be called a “Chat.” The bot path uses wording such as **Describe Your Bot** / **Custom Bot / Integration**.

**Architecture ownership:** `website_public_ia_refinement.js` owns the canonical Services taxonomy, research-only presentation form, and presentation refinements for the existing Automation, Strategy, and Bot forms. The underlying POST handlers in `app.js` remain unchanged.

**Execution/trading impact:** None. This decision changes service discovery, copy, form presentation, and intent values only. It does not connect to a broker, place trades, modify strategy logic, Pine, bridge/TWS/IBKR execution, access security, Swing Trading Lab output, Option Journal writes, or Google Sheet trading schemas.

**Rollback:** Revert the Issue #107 PR 5 website/handbook commit(s) and redeploy the prior confirmed website commit. Existing service POST routes remain unchanged, so rollback requires no customer-data, trading, broker, workbook, or viewer-code cleanup.

## Public Swing Leaders display feed (2026-08-27)

- Frozen contract: **Research/Data Display Freeze: Vixale Swing Leaders v1.0**. Trading Lab remains the authority for Morning Leader scoring, Ready Now / Close to Breakout / Early Watch classification, portfolio membership, entry/exit values, market posture, research notes, and cash state.
- The public page is `/swing-leaders`; the sanitized read-only JSON endpoint is `/api/swing-leaders`. Neither route creates trading signals, broker orders, portfolio decisions, or research classifications.
- The backend reads only the approved workbook's `Public Feed` tab through the existing server-side Google Sheets authentication. Google credentials and private workbook access are never returned to browser JavaScript.
- `lib/swing-leaders.js` enforces a strict public whitelist for snapshot, active, watch, and closed-trade fields. Extra/private workbook columns are ignored and never serialized. Prices, returns, scores, classifications, market posture, and membership are not recalculated or inferred by the website.
- The approved quote source for v1.0 is the `GOOGLEFINANCE` value already resolved by Trading Lab in Google Sheets. The page visibly labels the delayed-quote/model-portfolio disclosure and never presents those values as broker execution prices.
- The server caches the last complete validated snapshot in memory for display resilience. A failed or invalid refresh keeps that snapshot and marks it stale; if no valid snapshot has yet been loaded, the page/API fail closed with HTTP 503 instead of constructing a partial portfolio.
- The displayed Last Updated value always comes from `snapshot_date` + `snapshot_time_et` in the feed. Website fetch time is not substituted for the research snapshot time.
- This integration is website/data-display only and must remain isolated from TradingView alerts, UAM, TWS/IBKR execution, VECO order/risk logic, and broker lifecycle behavior.

### Swing Equity History parsing and freshness gotcha (2026-09-16)

- `Equity History` is a separate Google Sheets read from `Public Feed` and must have independent freshness state. If its refresh fails, the server may retain the last validated chart history, but a successful `Public Feed` refresh stays independently fresh and the chart must visibly disclose that cached Equity History is stale.
- The Equity History read remains `FORMATTED_VALUE`. Its strict currency parser must accept legitimate Google Sheets formats such as `$99.95`, `+$99.95`, `-$99.95`, `$1,234.56`, `($99.95)`, and `($1,234.56)`, with accounting parentheses interpreted as negative values. Malformed currency text remains invalid.
- Do not switch the complete Equity History range blindly to `UNFORMATTED_VALUE`; its date/time display contract also depends on formatted values. A malformed nonblank historical row still fails that Equity History refresh. The website must not interpolate, reconstruct, or synthesize missing history.
- This is a Swing website/data-display concern only. It does not modify the Trading Lab writer, Sheet schema, scoring or membership logic, strategy rules, Pine, bridge, TWS/IBKR, or other trading systems.

### Swing Active Portfolio reference prices (2026-09-28, proposed source change)

`website_swing_active_model_pnl.js` displays TP and SL between Quantity and
P&L, $ on `/trading-systems/swing-trading`. TP is the displayed Entry price
multiplied by 1.10; SL is Entry multiplied by 0.95. Both use dollar formatting,
thousands separators and two decimals, without the positive P&L sign.
These are presentation-only reference prices, not execution targets or orders.
The existing daily-close stop explanation above the table is preserved in EN/RU.
Mobile rows use the existing data-label layout; empty rows span ten columns.

The unchanged path is Public Feed -> validated Swing snapshot -> base HTML ->
website display refinement. No API fields or Sheet columns are added. The
existing 60-second browser quote refresh updates Current/Return/P&L only and
retains its same-entry/membership guards. TP/SL remain tied to the rendered
Entry, including when quotes change or refresh fails. The five-minute server
snapshot cache, stale snapshot fallback and initial-unavailable HTTP 503 are
unchanged. This addition does not alter Trading Lab, VECO, execution or lifecycle.
Source/test status is recorded in `PROJECT-MEMORY/website/CURRENT-STATE.md`;
merge and live deployment require separate verification.


### Day Trading recent-signals card refinement (proposed source change)

`website_day_trading_live_access_refinement.js` owns the compact hero card.
Its desktop card starts 14px above the hero copy's content box, removing the
hero's top-padding gap, and stretches to the copy/pricing row with natural
minimum content height. Compact rows and padding keep the five signals visible.
At 900px and below, the existing stacked layout keeps natural card height;
the mobile header may wrap instead of overflowing.

Card typography uses weights 400/500. Shared `.vx-conversion-system-hero span`
styles otherwise override the card's font, color, case and letter spacing:
keep card-specific selectors strong enough to win that cascade. SHORT adds
only a presentation class for red symbol/side text; LONG remains green.
P&L retains its independent positive/negative/neutral classification. A
profitable SHORT still has green P&L. No data or lifecycle calculation changes.

The `/closed-trades` fetch, five-row order, public closed-only boundary,
all CTA destinations and Day Trading Live Overview remain unchanged.
Validation: EN/RU browser checks using fetched production HTML with the proposed
card assets and synthetic closed-trade fixtures at 1440/1024/768/390/320px.
Desktop card/pricing bottom difference was 0–3.3px; all checked viewports had
no horizontal overflow, correct direction/P&L colors and card weights <=500.
Node regressions cover EN/RU rendering, five-row ordering, escaping, empty/error
states and unchanged destinations. This is local proposed-source evidence,
not deployment verification; merge and production checks remain separate.


### Public Options results card and equity feed (2026-10-06)

The public `/results` page may display Options realized-equity evidence alongside Day Trading and Swing Trading. The Options chart must mirror the same closed-only cumulative realized P&L calculation used by the protected Options Viewer; the website must not create a second P&L formula.

`website_options_canonical_refinement.js` owns the canonical Options equity calculation from the owner-entered `Option Journal` and exposes only the sanitized read-only curve through `/public-options-performance.json`. That public response contains the equity curve and total realized P&L only. It does not expose journal rows, open-position detail, notes, brokerage proofs, credentials, or viewer-session data. Load failure returns an unavailable state rather than simulated or stale substitute values.

`website_conversion_results_refinement.js` consumes that public endpoint for the Options card on `/results`. The card uses the same dark results-card presentation as Day Trading and Swing Trading, shows cumulative realized P&L history, and the whole card routes to `/trading-systems/options`. The protected `/trading-systems/options/viewer` authorization boundary remains unchanged.

This is website/data-presentation only. It does not modify Option Journal writes, trading logic, signal generation, order/risk logic, Pine, bridge/TWS/IBKR execution, Google Sheet schema, pricing, or customer authentication. Rollback is to revert the public Options results-card/feed commits; no trading or journal-data rollback is required.


### ADR-023 — Shareable daily trading summaries

**Decision:** Vixale publishes a read-only daily recap archive at `/daily-trading-summary` with date permalinks at `/daily-trading-summary/YYYY-MM-DD`. The archive includes every activity date available from the existing authoritative ledger, including dates earlier than October 5, 2026, and has no fixed rolling-day limit; older posts remain addressable by their date permalinks as the history grows. The recap is generated server-side from existing Google Sheets records using the current service-account read-only access; it does not create a second trading ledger or a write path.

Public Day Trading recap ownership is deliberately narrower than the private 16:05 owner email:

- `Trades!A:J` supplies the aggregate count of broker-confirmed `FILL` / `ENTRY_FILL` records for the selected New York trading date.
- `Closed Trades!A:J` supplies the public closed-trade rows and recorded numeric realized P&L for positions whose close date is the selected date.
- `Trade Metadata!A:H` may supply the already-recorded public system label for a closed trade. Raw technical metadata, execution IDs, payload JSON, reconciliation IDs, and broker identities are never rendered.
- `Option Journal!A:S` is included only for rows already marked Closed whose **Exit Date** equals the recap date. Each published closed Options trade also shows its realized Result/P&L using the existing canonical `optionPnl()` calculation from `website_options_canonical_refinement.js` (Credit/Debit direction, entry price, exit price, contracts, multiplier, and fees). The daily recap must not implement a second Options P&L formula. Open option positions, notes, internal IDs, brokerage-proof paths, and other private journal fields are not published.
- A fill that remains open after the selected date contributes only to the aggregate new-fill count. Its symbol, side, entry, target, stop, and quantity are not exposed by this public recap.

Historical Open Positions or Pending state is intentionally not reconstructed after the fact because those worksheets are mutable operational state. The private end-of-day email may include the live Open/Pending snapshot captured at its scheduled run; the public permalink remains durable evidence of recorded fills and closes without pretending to preserve that point-in-time state.

The routes use the existing `GOOGLE_SHEET_ID` and `GOOGLE_SERVICE_ACCOUNT_JSON` configuration, a bounded one-minute process cache, canonical/Open Graph metadata, and share actions for copying the permalink, X, and LinkedIn. No new environment variable or Google Sheets schema is introduced.

**Public discovery:** Daily Trading Recaps is a first-class public discovery route. The homepage hero includes a prominent `Daily Trading Recaps` CTA to `/daily-trading-summary`. The unified primary navigation uses the shorter label `Daily Recaps` and occupies the former About slot so the main menu does not grow wider; About remains available in secondary/footer navigation. The recap index and dated permalink pages are treated as public-navigation routes, with Daily Recaps marked active on dated pages. Russian localization uses `Ежедневные торговые итоги` for the hero CTA and `Ежедневные итоги` for the main-menu label.

**Execution / trading impact:** None. This is website/data presentation only. It does not change TradingView/Pine, strategy rules, signals, entries/exits/stops/targets, sizing, bridge/TWS/IBKR execution, Telegram trade lifecycle, Google Sheets writes, authentication, or risk logic.

**Rollback:** Revert the daily-summary website module/preload commit and redeploy the prior confirmed website commit. No broker, Pine, trade-ledger, Option Journal, or customer-data rollback is required.


### Primary navigation Daily Recaps (2026-10-06)

The public primary navigation includes `Daily Recaps` between `Results` and `Pricing`, linking to `/daily-trading-summary`. The Russian label is `Ежедневные итоги`. The existing Daily Recaps link may also remain in secondary/footer navigation for discovery. This is a website navigation-only change and does not modify trading logic, data generation, execution, authentication, or the Daily Trading Summary data source.


### Swing Total P&L QA label contract (2026-10-06)

The Swing page's current summary calculation remains `active_unrealized_model_pnl + closed_realized_model_pnl`. The final public presentation label is `Total P&L` (with `Portfolio P&L` used for the chart heading), not the older `Total Model P&L` label. Regression tests must validate the unchanged arithmetic separately from the current presentation copy. Russian public-page localization maps these labels to `Общий P&L` and `P&L портфеля` respectively. This is presentation/test localization only and does not change Swing Trading Lab calculations, feed fields, portfolio logic, or execution behavior.


### Swing opening-stop clarification and recovery findings (2026-10-12)

Owner-approved model policy uses the verified regular-session 9:30 AM ET opening price, at least 5% below original lot entry (inclusive), for lots held at that opening. Close using the actual contemporaneous market quote after confirmation. Late recovery is recorded at its real quote timestamp, never as an opening fill. A verified score below the existing minimum 70 closes immediately after new rankings. The +10% target remains unchanged.

The shared `lib/swing-risk-copy.js` and English/Russian presentation now describe this policy consistently. Website runtime remains read-only: it does not research, score, execute exits, write Sheets, or send alerts. A separate 9:30 scheduled checker was proposed but its creation was blocked by automatic approval review pending explicit owner approval; this patch does not activate it.

Recovery producer failure: explanatory text appended to `snapshot_time_et` invalidated the feed. Keep Public Feed B3 and Equity History B as strict `HH:MM ET`; place phase/status prose in market_posture or notes. An opening-event publication may retain explicitly labeled prior research dates. The daily-review gate must require fresh verified research for every active holding and candidate before a morning email. These are distinct gates, not interchangeable success claims.

Current-day unrealized formulas must not remain in completed historical snapshots: October 9 D28 was found referencing mutable Open Positions after October 12 closes. Preserve Q/R inclusion-aware realized formulas and C+D / 100000+E totals. Restore historical marks only from dated verified evidence, disclose its true valuation time, and retain provenance; never manufacture the missing original morning mark.

The retained ChatGPT tasks were hardened against self-disabling after failures and oversized read batches (at most four independent reads per invocation, lower if documented). This does not provide a distributed writer lock. PR287's concurrency protects publication verification only. A fully orchestrated research/ledger/delivery worker and immediate 9:30 scheduling remain separate work requiring their own verified activation.

Validation: existing Swing core, active-rule, and instructional regression suites cover shared English policy and Russian summary copy. No schema, credentials, broker execution, or model accounting arithmetic changes in this presentation patch.

Swing deployed-page follow-up (2026-10-12): the UI summary preload replaces the core How It Works section, so core-only rule changes were insufficient. `website_swing_ui_refinement.js` now uses the same shared opening rule and immediate below-70 ranking exit, with Russian translations. Its regression suite verifies the actual transformed output; obsolete test assumptions about adjacent start-command preloads were updated to check required modules independently. Four relevant Swing suites pass. The approved 9:30 Codex heartbeat is now ACTIVE; this supersedes the earlier pending-activation note. The verified two-lot event alert was delivered, but full daily research and immutable historical valuation restoration remain pending.


### Swing daily research inputs and operational gates (2026-10-12)

Owner requested fresh rankings and daily-task conflict audit. The missing technical evidence was obtained through dated Yahoo Finance daily charts (250 completed bars per current ticker), rather than substituting social message activity for exchange volume. New read-only `Swing Daily Research Inputs` Actions workflow runs at09:50 NewYork (DST guard), discovers the current public Active/Candidate universe plus benchmarks, validates today's quote and the previous completed NYSE session, computes MA20/50/200, relative performance, prior completed-session relative volume and ranges, and retains the source bars/metrics for30days. It makes no Sheet writes, model trades, email sends or broker calls. Source outages fail with exact fields; transient retries are bounded at3, batches at4. Full-year raw bars are retained; this is a research input gate, not a scored-review certificate or an automatic analyst.

The independent morning parity gate now rejects explicit pending ranking reassessments even when public news-note dates are today. Event parity remains separate. NYSE published2026–2028 holidays/early closes are explicit; unknown years fail requiring calendar maintenance. Calendar source: https://www.nyse.com/trade/hours-calendars. No holiday is inferred from bank holidays.

Saved operational roles: opening-stop job09:30–09:50; primary10:00–10:20; recovery10:25–10:35; TARGET monitor hourly minute40–50 from10:40. Scheduled writers check actual time before each atomic batch and do not start within2minutes of their window end; late runs are read-only/deferred. The hourly task's contradictory opening-stop recovery sentence is removed. Each writer re-reads exact lots including excluded ClosedTrades and reconciles Portfolio as well as OpenPositions. All delivery paths share the canonical morning date key or exact lot/date/reason event key, paginate full-date provider history, and distinguish accepted/delivered. Full internal factor review dates and no pending rankings are required for morning delivery; public note dates alone are insufficient.

These are explicit task ownership/windows plus independent code gates; they are not a cross-service atomic distributed lock. Prompt adherence and scheduler timing still require operational verification. GitHub concurrency serializes its read-only workflows only. Runtime website remains read-only, with no new secrets/environment changes. The new source-input job is dynamic, but primary must re-read actual membership rather than trust an artifact after later exits.

Validation: daily review gate rejects current-dated pending Active and Candidate research; source collector rejects stale quotes/missing completed sessions and excludes partial current bars from averages; calendar handles exchange holidays/early closes and the Saturday NewYear exception; publication bounded-retry tests pass. Live source collection passed for13tickers+5benchmarks. Rollback: revert this PR; protected formulas/accounting and broker runtime are unchanged.


### Swing native write fencing and cloud task migration — final 2026-10-12 checkpoint

This supersedes the earlier local-only 9:30 activation and window-only locking checkpoint. The existing owner-approved opening-stop task was migrated to an enabled ChatGPT cloud task in the VIXALE project; the local Codex duplicate is PAUSED after independent cloud readback. Exactly four cloud writer tasks are active: opening09:30, primary10:00, recovery10:25 and hourlyTARGET :40. Their final saved prompts were read back and require the same project Operational Control source, separate ownership windows, bounded retries, no failure-triggered task disable, and independent DATA/PUBLICATION/DELIVERY gates. Saved task details may show stale cached prompt values immediately after Save; reload before concluding that the server did not persist the update.

Architecture decision: use native Google Sheets developerMetadata unique fixed IDs for a short writer lease (1030100, VIXALE_SWING_LEASE_V1) and persistent revision fence (1030101, VIXALE_SWING_FENCE_V1), DOCUMENT visibility. Acquire by fixed-ID create; refresh/reclaim by exact key/value conditional delete followed by same-ID create. Each financial batch replaces BOTH exact expected fence and owned lease in the same ordered atomic batch as the ledger/feed/history changes. Duplicate-ID rejection on a changed value aborts the whole batch. See docs/ADR_SWING_NATIVE_WRITE_FENCING.md for the complete recipe, release/timeout rules and connector metadata readback. Never infer locking from GitHub concurrency or writer windows alone.

Live metadata proof: a wrong-value guarded batch failed HTTP400 on duplicate ID; a correct-value batch succeeded. Disposable metadata were removed; persistent production fence initialized. A later real service-note alignment used the guarded batch, verified factor notes after row compaction, then released its lease. Independent cloud readback verified the current fence and free lease. No broker or financial event was generated by these lock tests. Protection depends on all participating writers following the protocol; arbitrary unguarded manual edits and exact-second scheduling remain outside its guarantee.

Completed daily review: all thirteen then-active/candidate scores were reassessed on actual dated technical inputs and private news evidence. Five authorized below70 model exits were recorded without replacement entries or duplicate opening exits. All current active representations reconcile; public notes are concise and full-review dates are current. The historical unrealized mark was restored only from a delivered dated report with honest evening publication-time provenance; current-date unrealized is numeric/frozen while protected Q/R, cash, spill and C/E/F formulas remain intact. Closed Last Score uses verified current research, not immutable Entry Score. Full-date provider dedup and delivered report/event readbacks passed. Independent main research-input and full-day publication workflows passed and retained artifacts.

Validation boundary: the migrated 9:30 task has not yet completed its first timed October13 run. No executable server-side analyst/outbox worker was added; orchestration remains cloud scheduled research tasks, native guarded commits, provider idempotency and independent read-only Actions checks. Do not describe this as a guaranteed scheduler or completely deterministic autonomous scoring engine. No app.js/package.json/runtime/credentials changes in this documentation checkpoint. Rollback: revert these docs only; production metadata/task controls are separate and must not be silently removed by a documentation revert.



## 2026-10-22 — Engine 2 durable private staging pipeline (PR #329)

Handbook update required: **YES**. Architecture: see
`docs/ADR_ENGINE2_STAGING_PIPELINE.md` for the transaction, recovery, formula and
activation contract. PR remains **DRAFT / UNMERGED**, with no production cutover.

- `engine-v2/staging-pipeline.cjs`, `staging-pipeline-store.cjs` and
  `staging-artifact.cjs` coordinate durable research/model commit → private native
  Sheet batch/readback → exact uncached API/HTML → separately enabled staging
  email with persisted message identity and confirmed delivery. Canonical hashes
  survive PostgreSQL JSONB ordering. Full research source evidence is retained.
- `staging-research-runtime.cjs` collects an explicitly configured independent
  Yahoo universe and company news, preserving verified exchange labels. Uses the
  existing versioned mechanical nine-factor policy; catalyst remains zero until
  substantive event evidence is independently vetted. No legacy holdings seed
  the universe. Late collection blocks instead of backdating.
- `target-window-provider.cjs` verifies every regular-session minute since the
  last certified watermark, including yesterday afternoon. Missing coverage or
  a missed daily opening-stop review blocks. Prior-day targets precede today's
  opening stop; actual exit date and effective review date are distinct.
- `staging-sheets-publisher.cjs` checks all planned cells/formulas, normalized
  equity, cash, extra lots and immutable closed rows. A lost batch response
  recovers only the same native fence/date/content. The only workbook target is
  `1Ii20kcegWWhQfz_RUrDe0OhfFG1y9TNjrEI1Xy6mqyA`.
- Staging Open Positions R now stores **Review Reference Price ($)**. Public Feed
  current/return formulas use R, preserving the fixed review snapshot for page
  and email while Open Positions I:L and Portfolio retain Google Finance.
  Public Feed B7/A33 and Equity C/E/F remain formulas; Closed Q/R are preserved.
  Exact live staging B7/A33 formulas were read and matched to the guard constants.
- `shadow-swing-page.cjs` matches the inspected authenticated page structure:
  light header, Active Portfolio introduction beside equity chart, total P&L,
  four KPI cards, four explanation cards and matching Active/Closed column order.
  Existing production authentication, English/Russian flows and site unchanged.
- `shadow-health.cjs` serves the Sheet-verified journal artifact (or existing
  truthful inception/clean-ledger preview) with no-store. Query-string cache
  busting is supported. Health exposes only configuration readiness/status,
  never credentials, recipients or private research. Production readiness false.

### Staging configuration and outstanding verification

All settings belong only to `vixale-engine-v2-shadow-observer`:

- `VIXALE_V2_STAGING_PIPELINE_ENABLED=YES`: explicit worker activation; off by default.
- `VIXALE_V2_STAGING_SERVICE_ACCOUNT_JSON`: staging write identity; must already
  have editor access to the private staging workbook.
- `VIXALE_V2_RESEARCH_UNIVERSE`: independently selected comma-separated candidates.
- `VIXALE_V2_RESEARCH_SECTORS_JSON`: candidate-to-SMH/XLK/XLE mappings.
- `VIXALE_V2_STAGING_EMAIL_ENABLED=YES`: separate email activation; off by default.
- `VIXALE_V2_STAGING_EMAIL_TO` and `VIXALE_V2_STAGING_EMAIL_ALLOWLIST`: same approved
  staging recipient. No customer list or production recipients are inferred.
- `VIXALE_V2_STAGING_RESEND_API_KEY`: staging send/read credential; never printed.

The shadow service's existing root npm install includes googleapis and pg. Its
current **free web plan can sleep**, so the in-process 60-second timer is not a
production scheduling guarantee. Do not call autonomous daily publication live
until an approved durable trigger/always-running service and a real morning
provider-to-Sheet-to-page-to-confirmed-email test pass. Current staging workbook
permission metadata shows **owner only**; service-account editor access has not
been established. No real staging financial write or email was performed here.

Validation adds real HTTP page/API tests with synthetic provider boundaries,
ambiguous Sheet/send recovery, no duplicate sends, full visible-content mismatch,
recipient/formula/hash failures, target coverage, and real PostgreSQL journal
roundtrip/competing-lock/restart/idempotency checks. CI uses a separate disposable
loopback database `vixale_engine_v2_shadow_20990101`; never run its cleanup against
an existing shadow or production database. Exact check/deploy evidence is recorded
in the PR after completion. Production app, Windows bridge/TWS and legacy live
schedule were not modified. Roll back only the isolated shadow code/flags.

## 2026-10-23 — Independent staging cron command (PR #329)

`engine-v2/staging-cron.cjs` runs one staging cycle and exits without starting a
web server or importing the legacy portfolio. Shadow mode and the existing shadow
database-name allowlist are required before constructing the worker. NYSE-closed
days and the alternate UTC hour are skipped; an unmaintained calendar fails closed.
Provider exceptions, credentials, recipients and private artifacts are never logged.
Failed/bounced/complained/suppressed runs exit nonzero. API acceptance remains
ACCEPTED_NOT_DELIVERED, requiring another scheduled check; it is never called delivery.

Prepared Render cron settings (not provisioned):
- Repository/branch: existing PR #329 branch, not main; auto-deploy disabled.
- Region: Oregon, same workspace and private database as the shadow observer.
- Build: `npm install --no-save --no-package-lock pg@8`.
- Start: `timeout --signal=TERM 240s node engine-v2/staging-cron.cjs`.
- UTC schedule: `* 14,15 * * 1-5`. Code permits only 10:00–10:20 ET on NYSE
  sessions, handling DST; fresh model commits remain restricted to 10:00–10:05 ET.
  Later invocations only finish/recheck durable work; missing first runs fail closed.
- Configure the shadow database URL and dedicated staging credentials securely
  on the cron service. No production credential copying or checked-in secret values.
- Keep the observer publisher disabled when cron becomes the designated writer;
  it continues serving the shared journal's verified snapshot. Existing database
  advisory locks also protect accidental overlapping invocations.
- A cron may need to wake the free preview server during HTTP readback. Retry
  from the durable Sheet receipt; a timeout is not evidence of website parity.
- Monitor nonzero exits and independently check journal delivery=DELIVERED after
  the retry window. A successful process exit with ACCEPTED_NOT_DELIVERED is not
  an end-to-end pass. No failure-alert destination is configured by this change.

The owner approved a sole staging recipient, saved together with its matching
allowlist on the shadow service; sending remains disabled. The recipient-setting
deployment reached LIVE at commit 593c206. VIXALE's Resend domain is verified.
Staging workbook permissions still show only its owner. Connected Drive tools can
grant file access but cannot create a Google Cloud IAM service-account credential.
The owner must provision a dedicated Sheets-enabled service account and securely
install its JSON as VIXALE_V2_STAGING_SERVICE_ACCOUNT_JSON; only its non-secret
client_email is needed to grant staging editor access. A dedicated Resend send/read
credential must also be installed securely. Do not send credentials in chat.
No paid cron resource, live staging write, email or production cutover was created.

Rollback: leave publisher/email disabled, remove the cron schedule if later
provisioned, and redeploy the prior shadow revision. Preserve the durable journal.

## 2026-10-23 — Dedicated staging identity and read-only access preflight

Owner created vixale-engine2-staging@tv-trading-journal.iam.gserviceaccount.com
and securely installed its credential on the shadow service. Drive permission
readback confirms writer access only to the private staging workbook was added.
The owner-triggered deployment reached LIVE at 876ba7d.

`staging-preflight.cjs` performs GET-only workbook metadata validation at shadow
startup even while the publisher is disabled. It rejects a different identity
before constructing the client; health returns only sanitized access status,
configuration validity and credential-presence booleans. It does not prove a
financial write or actual market-provider coverage. No keys or error bodies are
returned. No lease, portfolio cells or email are mutated by this check.

Bounded integration-test universe: NVDA, AMD, AVGO, MU, AMAT (SMH); MSFT, AAPL,
ORCL (XLK); XOM, CVX (XLE). This deliberately exercises all three currently
supported sector benchmarks and is not the final production selection universe.
Production universe breadth and factor coverage still need review before cutover.
The workbook and email publishers remain disabled pending real provider and
delivery verification. The approved staging email recipient is already configured.

## 2026-10-23 — Publication-first scope and independent cron provisioned

Owner deferred morning email: publication success requires real research, durable
portfolio commit and exact Sheet/API/HTML readback, not Resend credentials or
delivery. Keep email disabled. EMAIL_DISABLED is a terminal journal state for
pending-run selection and does not prevent the next session. Sixteen focused
pipeline/cron tests passed with this existing behavior.

Owner approved the Render cron charge (minimum $1/month plus usage). Created
`vixale-engine2-staging-daily`, resource `crn-dbdknsl9fdbs73bfloi0`, in Oregon,
on the isolated PR branch with auto-deploy off, starter plan, schedule
`* 14,15 * * 1-5`, and the documented 240-second cron command. Email is explicitly
NO; pipeline is explicitly NO pending credential wiring. This is not an active
or verified morning publisher yet. No production service was modified.

The new cron has the same bounded staging universe/sector configuration as the
shadow observer. Owner must securely add VIXALE_V2_SHADOW_DATABASE_URL from the
existing isolated observer (or shadow Postgres Internal connection URL) and
VIXALE_V2_STAGING_SERVICE_ACCOUNT_JSON using the dedicated staging identity.
The connected service-creation tool accepts literal values but cannot reference
existing service secrets or environment groups. Never place these values in
source, comments, logs or chat. After values are installed, verify the cron build
and configuration before setting its pipeline flag YES. Keep the observer's
writer disabled and use the shared shadow ledger for preview readback.

Disable the cron pipeline or suspend its schedule to roll back activation; keep
the existing journal. New-epoch end-to-end verification and production website
cutover remain pending.

## 2026-10-23 — Legacy scheduler retirement audit (read-only)

Five enabled ChatGPT automations were inspected. No task was changed or disabled.
- 09:51 Swing Opening Stop Check: retire at cutover after Engine 2 opening-stop evidence is verified.
- 10:00 Swing Portfolio Review: legacy writer/email publisher; retire at verified cutover. Its two-new-entries/day cap conflicts with Engine 2.
- 10:25 Swing Recovery & Email: legacy recovery writer/email publisher; retire after Engine 2 publication retry/restart verification. Its two-additions cap is also stale.
- Intraday Target & Change Monitor: not yet fully replaced. Its hourly same-day target publication differs from Engine 2 morning reconciliation of the preceding interval. Implement equivalent Engine 2 intraday coverage or obtain an explicit timing-policy decision before retiring it.
- VIXALE 2 Clean-Slate Build: retain during implementation; its mandatory email-delivery gate is stale under the owner's publication-first scope and needs prompt correction. Retire after stable handoff.

Fetched origin/main confirms four scheduled GitHub workflow definitions.
Swing Daily Research Inputs is a retirement candidate once independent Engine 2
research is verified. Swing Morning Publication Verification should be retained
and adapted to the new epoch/schema. Public Daily Market Skim and Production
Locale Browser QA serve separate functions and should remain. This verifies
repository schedule definitions, not GitHub's runtime enabled state or delivery.
Render inventory contained only the newly provisioned Engine 2 cron; no older
Render cron was identified. Windows Task Scheduler/TWS jobs were not inspected
or changed and are outside this retirement scope.

Do not treat the new cron's successful build as an end-to-end publication PASS.
Its two isolated credentials remain unwired and its publisher remains disabled.
Coordinate legacy-writer retirement with verified production cutover; do not
leave competing writers publishing the same portfolio.

## 2026-10-23 — Owner-installed cron credentials and staging activation

Owner confirmed both isolated credentials saved and deployed. Verified cron
deploy dep-dbdusnbncjis73dj9jv0 LIVE at 5925435. Connector cannot inspect secret
values; this is not yet credential-access or publication verification.
Merged only VIXALE_V2_STAGING_PIPELINE_ENABLED=YES and
VIXALE_V2_STAGING_EMAIL_ENABLED=NO into the cron environment, preserving all
other values. Requested activation deploy dep-dbdutemc36kc738267bg at 5925435.
The observer writer, production services, legacy schedules and TWS are unchanged.
Twenty-five focused cron/preflight/target/minute-provider tests passed. Real
provider-to-workbook publication and subsequent preview parity remain pending
the next supported session window (Monday October 26, 10:00 ET). No backdating
or off-window bypass. Rollback: set only the cron pipeline flag NO and deploy.

## 2026-10-23 — Owner-defined delayed-price staging scenario

Handbook update required: YES. The owner requested formalizing the pre-open
prior-session research / 10:00 decision / 09:40 model-price scenario for staging.
See docs/ENGINE2_STAGING_DELAYED_0940_RUN.md for timing, provenance, model price
semantics, accounting order and acceptance cases. This is a specification, not
an implemented or verified new runtime. The current enabled cron still uses
the old logic; its LIVE status does not certify this scenario. No production
code, broker path, schedule or environment was changed by this documentation.

## 2026-10-23 — Delayed 09:40 staging implementation

Handbook update required: YES. PR #329 adds an explicitly selected delayed model
policy, immutable pre-open preparations in the isolated database, prior-session
stop/target queues, fixed completed-bar cutoff, exits-before-entries accounting,
and distinct decision/source timestamps. See ENGINE2_STAGING_DELAYED_0940_RUN.md
for exact policy, UTC schedule, deployment gates and rollback. No broker path or
production code changes. The old five-minute freshness rule remains unchanged
for other modes. Real provider/authentication/publication acceptance is pending;
new schedule must include pre-open invocations. Email stays NO.

Delayed-policy ledger commits also compare the exact persisted pre-open artifact
inside the transaction; a caller cannot replace it with a newly hashed artifact.
The PostgreSQL integration test exercises missing-artifact rejection, JSONB
roundtrip, next-session delayed commit and idempotent replay.

## Engine 2 read-only external staging parity probe — 2026-11-01

Draft PR #329 shadow branch includes `engine-v2/staging-external-parity.cjs` and `.github/workflows/engine-v2-staging-external-parity.yml`. The workflow is manual/push-triggered on the isolated branch, has contents:read permissions only, and does not access trading, Sheets-write or Resend credentials. It requests only the approved external Render observer endpoints `/health`, `/v2/model/snapshot` and `/v2/swing-trading` with no-cache/no-store enforcement and no redirects. It fails closed on HTTP errors, incorrect shadow mode/epoch, enabled staging email, unsafe production readiness, wrong count or fingerprint, and any byte-level rendered HTML mismatch against the exact JSON feed.

The existing observer's loopback startup audit on October 31 reported EXACT_API_HTML_MATCH for the October 30 snapshot, but this does not establish independent external ingress parity. A GitHub Actions run must actually complete successfully, with a dated artifact/log, before the EXTERNAL PARITY gate is treated as PASS. The Resend customer-email gate remains disabled. A separate, allowlisted, durable-outbox-backed Engine 2 send/readback/idempotency replay test can happen only after DATA + SHEETS + exact external API/HTML publication succeed and an approved test recipient is configured; do not change credentials or send just because this probe exists. No production cutover or legacy-task retirement. Handbook update required: YES.

## Engine 2 external parity cold-start hardening — 2026-11-01

The branch-only external read-only probe now retries ONLY transient network errors, HTTP 429 and HTTP 5xx for at most three attempts per endpoint, with 3s/8s pauses. HTTP 4xx other than 429, missing no-store, malformed date, wrong epoch, mismatched active count, enabled email and exact rendered HTML drift remain permanent fail-closed gates. The date syntax check uses a real YYYY-MM-DD regex, not an escaped literal backslash. A dedicated Node regression file covers successful parity, transient recovery/exhaustion, no retry on 403, HTML drift, enabled email, missing cache protection, invalid dates and wrong host. The external workflow runs these tests before attempting network readback and is triggered on changes to the test file as well.

GitHub content readback and independent six-case in-memory injected-fetch simulation passed on the branch. These are NOT proof that the real GitHub Actions workflow or external Render ingress succeeded. The GitHub connector's commit workflow lookup only surfaces pull-request-triggered runs; an empty result cannot be treated as a CI failure or success. Obtain an actual workflow run/job log at the exact head and an external HTTP 200/HTML parity receipt before marking this gate PASS. The currently deployed isolated observer/cron still point to prior SHA ae345628; do not manually deploy this new head until full CI is confirmed. No Resend send or customer email was authorized; staging email remains disabled. No production merge, bridge or legacy task changes. Rollback: revert these branch-only probe/test/workflow changes; existing isolated deployment is unaffected. Handbook update required: YES.

## Engine 2 Resend provider-readback negative gates — November 1, 2026

Only the isolated PR #329 shadow branch is changed. `engine-v2/resend-provider-readback.test.cjs` covers the real `resend-client.cjs` code with mocked authenticated HTTP: provider accepted-not-delivered remains pending; delivered must match message ID, recipient, sender, subject and body exactly; cc injection and mismatched identity are blocked; bounced/failed/complained/suppressed never certify success; HTTP 503 lookup cannot pass; absent key or unmatched outbox lease never invokes a send. The existing read-only external API/HTML workflow now runs these tests before probing Render. The test uses no real Resend credential and sends zero messages.

This is code-level safety coverage, not a production-delivery receipt. A historical external parity PASS from commit 254f87c remains valid only for that commit/snapshot. Check a new exact-head GitHub Actions job log before claiming new PASS, and verify isolated staging Render deployment by commit ID. Only then, following a fresh NYSE research/market-data/ledger/Sheet/API/HTML gate, permit one allowlisted private Engine2 test email, retrieve actual provider status, and replay the same run to establish zero duplicate deliveries. Until then keep `VIXALE_V2_STAGING_EMAIL_ENABLED` disabled, do not use customer addresses, do not change live services, never import legacy lots or P&L. No cutover. Handbook update required: YES.


## Engine 2 isolated preopen safe diagnostic classification — 2026-11-03 (proposed)

A real November 3 staging cron incident repeatedly returned BLOCKED/PREOPEN_PREPARATION_FAILED/exitCode=1 from the isolated pre-open phase. That reason was the catch-all of engine-v2/staging-cron.cjs: it did not establish which actual provider or immutable preparation check failed. Provider exception text must not appear in unattended logs.

The proposed minimal **diagnostics-only** change adds an allowlisted safePreopenFailure mapping at the cron's existing exception boundary. Known exact RESEARCH_OHLCV_HTTP_### errors map to STAGING_RESEARCH_SOURCE_UNAVAILABLE; known research identity errors map to STAGING_RESEARCH_EVIDENCE_INVALID; exact minute-source errors to STAGING_MINUTE_SOURCE_UNAVAILABLE; completed-session evidence failures to STAGING_MODEL_EVIDENCE_INCOMPLETE; immutable preopen identity/hash conflicts to STAGING_PREOPEN_STATE_CONFLICT; and pre-open window errors to STAGING_DECISION_WINDOW_EXPIRED. Unknown or free-form exceptions remain PREOPEN_PREPARATION_FAILED. Error strings, dynamic symbols, provider URLs, headers, secrets and user data are never printed.

**No model/business-logic change:** the same preopen worker is called once, exceptions still return BLOCKED exitCode=1 with productionCutover=false, and the scheduler's phase, retry window and all financial source/ledger/Sheet/Resend gates remain unchanged. Neither a source fallback nor an automatic replay is added. The same test covers a successful preopen and the normal morning delivery status; malicious input cannot alter a reason. Verify via node --test engine-v2/staging-preopen-diagnostics.test.cjs plus the existing Engine 2 shadow suite.

This proposal does not diagnose the November 3 underlying failure retroactively, and is not deployed to the cron. Only a future permitted isolated deployment and subsequent direct log evidence can confirm its diagnostic value. No production merge/cutover or secrets/config changes. Rollback: revert the isolated cron diagnostic addition and test only, retaining all immutable staging financial history.


## Engine 2 preopen failure-stage isolation — 2026-11-03 (draft; no deploy)

The November 3 isolated staging cron repeatedly returned the opaque preopen
failure status while the preceding completed session had two carried lots.
The original exceptions were suppressed by the cron and cannot be recovered
retroactively. The prior regression suite tested source-backed preopen research
but did not test a two-lot carryover on November 3.

The isolated follow-up PR adds a completed-minute carryover test and a
redacted diagnostic boundary around exactly three existing preopen steps:
read-only previous-ledger lookup, collection/certification of completed-session
research evidence, and the previous-session carried-lot minute-history scan.
Errors are reduced to fixed, allowlisted status categories; no provider URL,
secret, symbol or raw exception is printed. Known HTTP/source/status codes are
retained only through safe classifier mapping. Missing minute coverage,
stale/incomplete research evidence and failed previous-ledger reads still
abort before a financial decision or publication.

This is **not** a retry, source substitution, skip, change to entry/exit
strategy, stop/target threshold, model pricing, persistent hash, DB schema,
Sheet formula, email setting or scheduler. No current-session financial
E2E PASS is claimed from simulated coverage; only the following real session
can identify which failure stage actually occurred. A stage label narrows
diagnosis but does not itself prove the underlying provider cause.

Validation: exact-head Engine 2 Shadow Tests including disposable PostgreSQL,
staging-preopen-diagnostics.test.cjs and preopen-preparation.test.cjs.
Keep production/main and existing staging services unchanged unless separately
authorized. Rollback: revert the isolated diagnostics source/tests to the
previous tested staging revision, without modifying immutable financial data.
Handbook update required: YES.


## Engine 2 Yahoo 1m exact-start boundary / November 3 carried-lot incident — 2026-11-03 (proposed)

The isolated Engine 2 staging cron emitted STAGING_CARRIED_MINUTE_EVIDENCE_INCOMPLETE
in all 21 preopen retries November 3 (09:01–09:20 ET), after the research phase
and while checking CVX/XOM carried lots from November 2. The exact underlying
Render-side upstream response was not retained. Fail-closed behavior prevented
a speculative portfolio update.

Read-only Yahoo v8 chart queries from a separate GitHub Actions runner at
09:26–09:28 ET (before the next NYSE opening) reproduced a query boundary
artifact on both names: interval=1m with period1 at November 2 10:00 ET and
period2 at 16:00 ET returned HTTP 200 but only 359 of 360 valid minutes.
The 10:00 candle was returned with invalid bar values and excluded by the
existing strict parser. The same query beginning one minute earlier (09:59
ET), 30 minutes earlier (09:30 ET), and range=5d each returned all 360
strictly valid 10:00–15:59 ET bars. This proves historical Yahoo data were
available before the November 3 opening and the missing minute is correlated
with exact request period1, not the delayed *current* quote. GitHub workflow
evidence: runs 41653638220 and 41653966023. Separate runner egress is not
direct proof of the precise Render egress problem at 09:00 ET.

The proposed staging-only source-request repair subtracts 60 seconds from
the Yahoo chart period1 of a carried lot; the original persisted entryTime
and lastTargetCheckedAt watermark, close time, strict minute coverage,
opening STOP vs TARGET rule, ranking, quotes and model/ledger contracts
are **not** altered. The separately fetched preceding minute is not scanned
for targets/stops. Tests assert the older minute may have an otherwise
qualifying target high and still cannot trigger a close. No source
substitution, history backfill, simulated financial result, cron retry,
DB/Google Sheet/Resend change, production code or customer action.

Rollback: restore the original request period1 without changing any persisted
ledger; keep the November 3 session unverified. Promotion requires exact-head
CI including PostgreSQL integration and a separately authorized isolated cron
deployment, followed by a successful real-session preopen and 10:00 readback
before any public cutover. Handbook update required: YES.

## 2026-11-04 — Engine 2 staging delayed opening release gate and Yahoo availability retry

Owner clarified that Yahoo and Google Finance model quotes may arrive roughly
20 minutes delayed: a 09:30 ET opening candle is expected no earlier than
approximately 09:50 ET. Staging opening evidence is therefore requested only
after 09:50 ET for carried positions; 10:00–10:05 model decision and frozen
09:40 reference price remain unchanged. No opening read, fresh model decision
or financial write is allowed on missing or fabricated 09:30 source evidence.

The Engine 2 Yahoo minute provider now attempts a single alternate fixed
Yahoo chart hostname for retryable HTTP 429/5xx, timeout or transport failure,
or a valid primary response that omits the exact completed 09:30 bar. Both
hosts pass through identical strict OHLCV, symbol, minute-time and opening
source validation. Other HTTP failures, malformed payloads, and unverified
prices fail closed. Stage diagnostics distinguish provider throttling,
upstream/server error, timeout and transport errors without leaking dynamic
provider messages or credentials. Google Finance remains the model quote
source under GOOGLE_LATEST_1000_MODEL_V1; its latest quote is not evidence
of exact 09:30 open. No broker, production, strategy, risk, customer-email,
sheet-schema or deployment policy changes. See
docs/ENGINE2_STAGING_DELAYED_0940_RUN.md. Handbook update required: YES.

## 2026-11-04 — Staging DB integrity: missing session versus inconsistent journal

The shadow observer previously reported SESSION_JOURNAL_CARDINALITY_MISMATCH
whenever the day's immutable clean run, daily state, publication journal or
preopen preparation did not each contain exactly one row. This conflated two
distinct situations: an aborted 10:00 market-data cycle that correctly committed
no financial session, and a genuinely partial/inconsistent financial journal.

The isolated, read-only auditor now returns BLOCKED/SESSION_NOT_COMMITTED with
sanitized per-table row counts when *all three* session financial tables have
zero rows (with zero or one preopen preparation). It still returns
BLOCKED/SESSION_JOURNAL_CARDINALITY_MISMATCH, also with counts, for every
partial run, orphan, duplicate or missing preopen record. It does not re-create,
backdate, delete or silently certify any session. No API surface, database
schema, production, broker, strategy, email, workbook or customer data change.

Live evidence: November 2 observer startup checks reported PASS with one run,
two events and two active positions; November 4's failed 10:00 Yahoo evaluation
did not establish a published session. The new count-bearing read-only startup
receipt is required to determine whether November 4 was truly a missing session
or a partial journal. Runtime validation after deployment must inspect that
receipt, not infer PASS from code tests. Next successful real 10:00 cycle remains
a separate launch gate. Handbook update required: YES.

## 2026-11-04 — Independent read-only next-session preflight

Following the Nov 4 minute-source block, Engine 2 staging now includes
`engine-v2/staging-morning-readonly-preflight.cjs` and a narrowly scoped
read-only GitHub Actions workflow (manual dispatch or staging push).
The script checks independent external Render observer health, exact
shadow mode/price policy, Google Finance quote observation, and Render-hosted
Yahoo minute-source opening evidence. It separately requests completed
09:30 Yahoo OHLCV for current held tickers from the isolated GitHub runner.
Only aggregate PASS/BLOCKED category/number-of-holdings is logged; no prices,
private worksheet data, secrets, customer emails, portfolio mutation or
broker operations are performed.

The Render SPY probe additionally exposes whether the completed
09:30 opening bar exists even when the legacy five-minute latest-bar
freshness gate correctly rejects a roughly 20-minute delayed mark.
An observed 09:30 bar is independent of the latest indicative price
and does not authorize a trade. An after-hours diagnostic does not
certify next-session provider availability; a real 10:00 financial cycle
and full publication parity remain separate gates.

Read-only test failures must be resolved before interpreting a next-session
launch as ready. This workflow does not merge production or initiate a
new financial cycle. Handbook update required: YES.

## November 4, 2026 — Google Finance minute OHLCV empirical read-only research

The owner requested a measured, one-time source-quality and access audit for
CVX:NYSE and XOM:NYSE on November 3, 2026. An experimental feature branch
`probe/google-finance-minute-cvx-xom-20261104` contains a strictly separate
source-audit script, validator tests and research workflow. It does not replace
staging or production market providers or grant market-data usage rights.

GitHub Actions measured CVX:NYSE at 389/390 regular session bars, with the
09:30 start bar absent and all returned OHLCV values valid; XOM:NYSE had
390/390 valid bars. The initial-date boundary was retested with a one-day
buffer and CVX's 09:30 bar was STILL missing. Counts come from actual Google
Finance c2u4wc response; no price values or raw bars are persisted or printed.
Conclude the source is not certified as a full-coverage OHLCV replacement.
The experimental workflow's source finding is intentionally a WARNING rather
than code-test PASS; the JSON status retains BLOCKED and never enters the
financial launch gate.

The isolated shadow observer has a Nov-4-only READ_ONLY startup probe to test
actual Render outbound Google minute-chart access. It logs a single safe,
aggregate result. Never expose a public route, quote prices, API tokens,
positions, source raw payload or any trading state mutation. Deploy observer
ONLY after Engine 2 exact-head Shadow Tests succeed; staging cron does not
need redeployment for this observer-only diagnostic. This hook self-disables
on days after Nov 4. No effect on production, trades or emails.

Google Finance legal disclaimer expressly restricts copying, downloading,
storing, reprocessing and commercial use of market data absent prior written
consent. A scraper's source-code licence is not market-data usage permission.
This isolated feasibility test does NOT establish commercial approval. Do not
activate Google 1m data as a VIXALE market source without a valid license.
Handbook update required: YES.

## 2026-11-04 — Historical Google-minute quality gate starts 09:31 (owner direction)

The owner explicitly accepted 09:31 ET as the first *required historical
minute* when evaluating Google Finance OHLCV quality. A missing 09:30 candle
must NOT cause the historical target-window research audit to fail. The
required coverage is strictly 09:31 through 15:59 ET inclusive, **389**
separate completed 1m OHLCV candles, valid timestamp, regular session, price
hierarchy and positive volume. Every missing bar from 09:31 onward, malformed
required bar or duplicate is still a BLOCKED source-quality failure. An
optional 09:30 bar, when present, is excluded from the 389 count and is not
used to fill another minute. The audit continues reporting its presence
separately for investigation.

**Critical unchanged safety boundary:** a current-session 09:30 opening STOP
for a held lot must be independently proved with the exact session-opening
price (e.g., certified Google `priceopen`, once its own staging PR is
separately validated and merged). The 09:31 OPEN/LOW is NOT a replacement
for the market-opening price, and this historical research-gate change
does not alter, activate or merge any trading strategy, broker, source
adapter, preopen processing, financial commit, or production code.
Google scraper's commercial/storage rights remain unverified; this read-only
research scope grants none. Source windows crossing short trading days
need future calendar-aware generalization before operational integration.
Handbook update required: YES.

## 2026-11-04 — Google-only Engine 2 staging daily research and carried 09:31 minute targets

Owner direction: complete the staging migration away from Yahoo, after the
read-only source proof verified 296 daily 1d bars for each of the configured
10 stocks and five benchmarks, and 389/389 completed 09:31–15:59 1m OHLCV
for held CVX/XOM on Nov 3 and Oct 12 from GitHub and Render.

New narrow `google-finance-chart-source.cjs` validates the fixed authorized
universe and exchange identity, 1d/1m resolution, timestamp order and uniqueness,
actual OHLCV, source hash and completed NYSE sessions. A Google-policy preopen
fetches a 440-calendar-day daily window to certify at least 200 completed
sessions for nine-factor scoring, using the unchanged scoring engine and
Google RSS evidence. It never requests the Yahoo daily chart in that policy.

The preopen carried-lot scanner uses certified Google 1m candles from 09:31
through each completed close, strictly requires every expected intraday minute
since the watermark, and blocks on a missing/non-trading/minute-invalid bar.
A historical opening STOP at 09:30 still requires a *separate* authentic
Google completed daily OHLCV OPEN; the 09:31 low/OPEN is not a substitute.
A 10:00 same-day held-lot STOP requires the independent `priceopen`
Google Sheets source, not a missing minute candle. No fictitious fills,
no daily low used as a stop. Previous immutable historical session records
are never replayed or rewritten to force artificial success.

IMPORTANT: The observable price source remains an indicative, delayed
research model, not an executable broker fill. The staging Google mode
does not use Yahoo for daily research, carried-target history or 09:30 STOP.
Legacy Yahoo policy code remains untouched for backward compatibility.
Testing is confined to isolated staging; production cutover is gated on
real data availability, evidence matching private Sheets/API/HTML, financial
reconciliation, no duplicate commits, and separate market-data rights.
Handbook update required: YES.

## Engine 2 staging — November 5 delivery receipt isolation

Once the private Sheet and shadow publication are verified and Resend has returned a durable message ID, retries check only that ID. A restricted send-only key can send the allowlisted test but cannot retrieve its receipt. A persisted SEND_ONLY receipt flag prevents repeat denied lookups for that message. An explicit provider restricted_api_key reply is reported as STAGING_PUBLICATION_VERIFIED_DELIVERY_LOOKUP_RESTRICTED. The journal keeps ACCEPTED_NOT_DELIVERED until a matching provider receipt is obtained. Invalid credentials, provider identity mismatches, and transient lookup failures remain errors. Verify external delivery against the exact provider ID without resending or granting broad key access. A prior verified publication with an accepted ID cannot consume a newer financial decision window. Unfinished publication and ambiguous sends retain their existing recovery priority. No schema migration or financial replay is required.

## 2026-11-12 — Completed daily negative-target proof for carried lots

Handbook update required: YES. Isolated Engine 2 staging only; no production
cutover, trading-rule change, historical replay, or decision-window extension.
The Nov 12 preopen was blocked by missing Google 1m bars for AIZ, EXR and PSA.
No prepared journal then surfaced as generic STAGING_RESEARCH_EXCEPTION at
10:00, followed by the correctly enforced expired decision window.

A certified Google completed 1d session HIGH strictly below the original
entry × 1.10 (including the existing comparison tolerance) proves no target
touch anywhere in that session. Preopen now uses this negative evidence
without requesting or inventing missing minute candles. Proof requires matching
symbol, source, raw hash, daily bars, completed-session date, valid OHLCV and
session close no later than the scan cutoff. Every session is checked separately.
If the daily high can reach the target, the original complete 09:31+ minute
history is still required to establish a real post-entry touch and its time.
Missing or invalid proof cannot relax that requirement. Opening STOP continues
to use the independent daily session OPEN, never the intraday low.

The proof is part of the existing immutable research artifact/fingerprint.
Raw historical minute quality audits remain strict and unchanged. Known
PREOPEN_PREPARATION_MISSING is now returned explicitly; unrecognized research
errors remain redacted. Universe (518), nine-factor scoring, ledger, Q/R,
fixed-$10K accounting, native outbox and all schedules are unchanged.
Tests cover target equality/tolerance, bad provenance, incomplete/short sessions,
DST, entry-day timing, missing per-day evidence, conflicting minute highs,
opening STOP and zero publication/email on absent preparation. A missed Nov 12
10:00 review must not be backdated or represented as delivered. Rollback: revert
this PR on the isolated staging branch and redeploy the staging cron; no schema
or financial data migration is involved.

## ADR — Engine 2 exact publication with read-only valuation — 2026-11-13

Handbook update required: YES. The observer decorates its immutable morning
feed with current quotes. Comparing that entire response against the undecorated
manifest caused STAGING_WEBSITE_PARITY_FAILED after a valid financial commit.
Direct readback now recomputes the complete valuation from the saved manifest
and an allowlisted valuation_quotes evidence array, at the observed timestamp
(maximum 60 seconds old, five seconds future tolerance). Exact whole-object
comparison still rejects altered entries, scores, history, P&L, totals, coverage,
unknown properties and snapshot identity. Stale quote P&L remains null.
This validates deterministic valuation arithmetic and provenance fields; it does
not independently certify a provider's prices or replace DATA verification.

API and HTML requests share one UUID nonce per verification attempt. The
observer pins the real valued response for that pair for 45 seconds, at most
32 pairs per process. Ordinary visitors retain the live read path. Exact HTML
bytes must match the verified valued API response. Retries use a fresh nonce;
no special unvalued publication endpoint bypasses the visible page.

Deploy observer first, then cron, only on the isolated Engine 2 staging branch.
The native journal, financial artifact, protected Sheets formulas, trading
rules and shared Resend outbox/idempotency key are unchanged. Resume only an
existing committed artifact for a missed publication; never recreate or backdate
a 10:00 decision. Confirm real DB/Sheet/publication gates and check the accepted
provider ID before any resend. Rollback: revert this PR and redeploy both staging
services, preserving all financial and delivery journals. No main cutover.

## ADR - Score-only Active Portfolio allocation - November 13, 2026

Handbook update required: YES. Owner explicitly replaced the Engine 2 entry
policy: verified score strictly above 70 enters automatically into free slots,
up to ten fixed $10K model positions. Effective November 16, the first new
regular-session decision after the instruction. No >=80 gate, technical setup,
near-high, relative-volume or compelling-entry exception remains. The nine
factors and their weights still determine the unchanged research score.

`entry-allocation-policy.cjs` centralizes ranking, the date boundary, and
duplicate protection across assessment/compiler and all entry coordinators.
Historical dates keep their original behavior because delayed commits are
recomputed during ledger/publication readback. Changing past selection rules
would invalidate immutable evidence and block the observer. Preserve old lots,
events and fingerprints. Fresh eligible previously closed tickers may form new
dated lots; same-day exit/reused-lot churn remains blocked. Existing holdings
are retained unless their existing independent exit rules apply.

The $100K gross model allocation is ten normalized slots, independent of
cumulative realized gains/losses. Prior losses no longer leave slot ten empty.
Original cash/equity formulas and every realized loss remain intact; full gross
allocation can therefore show negative derived model cash after realized losses.
This is not a broker order, financing instruction or reset of capital/history.
Only selected new entries plus all carried holdings need quotes; unused reserve
candidate quotes cannot block the decision. Missing selected quote or incomplete
research still fails closed. Preserve the 518-stock universe and TP/SL/dropout.

Current research is prepared before open and committed once at the existing
10:00 ET review. Qualifying candidates are promoted in that same transaction,
without another signal. No intraday rescoring or off-window/after-hours fill is
introduced. The active financial writer remains the Render cron on
`engine-v2-shadow-foundation-20261016`; production main reads its existing Engine 2
workbook. Merge this narrow PR into that branch and deploy observer then cron.
Do not merge the whole development branch into main or modify production secrets.
See `docs/VIXALE_Active_Portfolio_Source_of_Truth.md` for the operating amendment.
Rollback by reverting this PR/redeploying both services; preserve resulting lots.

### Engine 2 shadow ledger read timeout on November 20, 2026

Shadow Postgres canceled the cumulative clean-state query at the five-second
statement timeout. The cancellation at 10:19:17 ET coincided with the staging
cron's ledger exception. The read now projects historical model totals and
fetches active lots, closed lots and candidates only for the latest joined
session, in the same statement. Check the query and startup readback on the
shadow Render services before certifying recovery. Legacy imported valuation
certification is independent of this clean-state read path.
