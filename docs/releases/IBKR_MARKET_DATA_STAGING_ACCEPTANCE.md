# IBKR Market Data Service 1.0 staging acceptance evidence

## December 12, 2026 — Live grant recovery after a cold start

[PR #463](https://github.com/ipotrader22-cloud/tv-telegram-bot/pull/463)
deployed `8331accaf2f8c378cfa33fa0d65e361be96a8769` as
`dep-dcekrr6q1p3s73et5lf0`. [CI run 48980481056](https://github.com/ipotrader22-cloud/tv-telegram-bot/actions/runs/48980481056)
passed 596 tests plus five constrained-memory tests, zero skips or failures,
and the disposable Valkey integration. The isolated free cache requires
internal authentication; the external IP allowlist is empty.

Render application events on December 12 (UTC), same deployment:

| Time | Evidence |
| --- | --- |
| 14:14:40 | Original process saved a fresh encrypted grant. |
| 14:23:39 | Same process claimed and rotated the grant. |
| 18:52:45 | A different instance claimed the stored grant on startup. |
| 18:52:46 | The new instance completed rotation before starting its HTTP listener. |
| 18:56:38–18:56:59 | The recovered instance ran the AAPL/ES sample and emitted a MEASURED receipt with one renewal and both AAPL history gates passing. |

This verifies a successful refresh exchange, encrypted record replacement
and a broker read without renewed IBKR consent after 4h 29m between rotations.
Continuous uptime and cache durability remain unproven.
Health returned the exact SHA with storage enabled and orders, financial
writer and production provider disabled. Anonymous status, results and session
returned 403/no-store. The prior browser session no longer unlocked controls.
After owner access resumed, the report showed REFRESH_SUCCEEDED and one renewal.

The sample took 20.575 s, with 15 requests, one cache hit and zero retries,
rate-limit responses or session resets. The private report showed:

| Gate | December 12 post-recovery result |
| --- | --- |
| AAPL 265598 | 210 completed daily bars through December 11 and 390 minute bars for December 11 including 09:30 ET. Zero missing. |
| AAPL shadow comparison | All 210 closes matched Google. Maximum relative volume difference 71.1254%. Yahoo unavailable on Render. Volume units unverified, Engine readiness false. |
| AAPL quote | Frozen last, no bid or ask. |
| ES 515416632 | Frozen bid 7082.75, ask 7083.25, last 7082.75. Last timestamp December 11 at 21:59:59 UTC. |
| ES daily options | Six rows each for December 14 E2A and December 15 E3B. Four contracts sampled per expiry. All eight frozen with valid spreads and four Greeks each. Zero validated IV values. |

The Saturday sample proves read access after recovery. Regular-session quote
freshness and independent bid/ask and Greeks timestamps remain unverified.
For recovery rollback follow the [staging ADR](../ADR_IBKR_MARKET_DATA_SERVICE.md);
the evidence-only change requires no deployment.

## December 12, 2026 — All 518 measured; Engine 2 acceptance blocked

PR [#459](https://github.com/ipotrader22-cloud/tv-telegram-bot/pull/459)
deployed `26941c0e1934e1a4e666db7501b30b637cc754cf` as
`dep-dcdvg1lbedkc73aiub0g`, Live December 11 at 13:18:21 UTC.
[CI run 48790322077](https://github.com/ipotrader22-cloud/tv-telegram-bot/actions/runs/48790322077)
at head `a1e5b406db0200fbb347bcd0de3df3ac1933d930` passed 588 tests plus
five constrained-memory tests, zero skips or failures. Disposable PostgreSQL
ran. Local focused tests: 47 passed.

The [sanitized Render completion receipts](ibkr-batches-2026-12-11.json)
cover all eight distinct pinned slices for the completed December 11 session.
Times below are December 12 UTC; quote freshness means LAST age 0–60 seconds
at observation. These were outside US equity regular hours.

| Batch | Attempted | Identity | Daily pass | Minute pass | Complete quote | Fresh LAST | Requests | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 65 | 63 | 48 | 63 | 63 | 7 | 268 | 305.808 |
| 2 | 65 | 64 | 43 | 64 | 64 | 4 | 268 | 296.110 |
| 3 | 65 | 65 | 39 | 65 | 65 | 2 | 271 | 301.619 |
| 4 | 65 | 64 | 38 | 64 | 0 | 0 | 272 | 503.523 |
| 5 | 65 | 65 | 39 | 65 | 0 | 0 | 271 | 502.109 |
| 6 | 65 | 65 | 41 | 64 | 0 | 0 | 272 | 501.524 |
| 7 | 65 | 64 | 43 | 64 | 0 | 0 | 268 | 500.308 |
| 8 | 63 | 63 | 37 | 63 | 0 | 0 | 264 | 495.658 |
| Total | 518 | 513 | 328 | 512 | 192 | 13 | 2154 | 3406.659 |

From the repository root, verify the saved receipts offline:

```sh
node -e "console.log(require('./engine-v2/ibkr-coverage-batches.cjs').aggregateBatchReceipts(require('./docs/releases/ibkr-batches-2026-12-11.json')))"
```

All slices reproduced the ordered 518-member list with no duplicates or
omissions. The 00:21:26.817–12:42:08.676 window spans 12h 20m 41.859s including
gaps; active collection took 56m 46.659s including repeated samples. No retries,
rate-limit responses or MCP session resets were recorded. This does not establish
an API ceiling. All eight AAPL daily and minute gates passed. The AAPL snapshot
in batch 6 returned IBKR_TOOL_ERROR; the next two were observed again.

Startup at 11:56:11 UTC and a 403 on the previous results page confirmed loss
of the prior owner session. Health still reported the same commit, with orders,
financial writer, token persistence and production provider false. The last
receipts in the two sessions recorded two and four renewals respectively;
all eight recorded REFRESH_SUCCEEDED. Restart recovery required interactive
authorization, not persistent credentials.

Rollback for #459: revert through a PR to the IBKR branch and manually deploy
only the probe, or restore `a2f6ee075049c1c9f233327254c098115a4adbc1`.
Check Live SHA, startup, health and private-route protection, then reauthorize.
The evidence files alone require no deployment.

### Resumed sample and shadow comparison

After interactive authorization the same deployment resumed at batch 4.
The private report showed AAPL 265598: 210 daily and 390 one-minute bars,
including 09:30 ET, through December 11 with zero missing. Daily observation
at 11:59:16.422 UTC was reused in batch 5. After cache expiry the 12:16:36.220
UTC observation in batch 6 had a different raw hash but the same reported
coverage and comparison metrics. Do not infer identical raw fields.

Google matched all 210 closes exactly. Maximum absolute relative volume
difference was 71.1254% (IBKR divided by Google, minus one). IBKR describes
[historical trade filtering](https://www.interactivebrokers.com/docs/tws-api/doc/md/market-data-limitations);
this does not prove MCP units, explain that specific gap or justify rescaling.
Direct Yahoo comparison on Render remained UNAVAILABLE; the report does not
identify the underlying error. Independently, a local read with the repository
Google source and Yahoo chart validator matched all 210 dates from February 12
to December 11. Google had the exact Render source hash. Google vs Yahoo
maximum close difference was 0.000566 bps, maximum relative volume difference
6.6542% (Yahoo denominator). This corroborates closes indirectly and is not
a direct IBKR/Yahoo volume comparison.

| Evidence | SHA-256 |
| --- | --- |
| Batch 4 IBKR AAPL daily | `700408d90a23bbe53c6f7c135457cf21b8193081ba576bd33d832f5a95914d5f` |
| Batch 4 IBKR AAPL minute | `35fd2cbee33da041537fe5b73c79b5c1e357b9865b79435d07f5cf1ae6c9207d` |
| Google series | `e226f72f4a3db43ca56b4c28b1ea803ed7050cbdb2a6888e845e1cfddefca2f0` |
| Local Yahoo chart | `6d1e186a4eaa34b8bcf5efea7abd9598c426ad41041c3e888835c3985bb29ca9` |

Saturday batches 4–8 showed FROZEN CME ES 515416632 (December 18 expiry)
with bid, ask and last. Batch 4 returned six rows each for December 14 E2A
and December 15 E3B. All eight sampled options had valid spreads and Greeks,
none had validated IV or fresh LAST. Separate spread and Greeks timestamps
were unverified. AAPL had a frozen LAST without a usable spread. A real-time
sample from December 11 is documented separately below.

### Failure analysis

190 daily histories and six minute histories did not pass. Five identities
were unverified. Friday evening ET (1–3) accounted for all 192 complete equity
quotes and 13 fresh LAST observations. Saturday (4–8) returned 321 FROZEN
equity quotes and no complete spreads with LAST. Do not extrapolate market-hours
freshness from this sample. Detailed rows from 1–3 were lost on restart.

In the 323 retained row summaries for batches 4–8, median elapsed time per
security was 7.476s and nearest-rank p95 was 7.792s. Daily: 198 passed, 121
failed OHLCV validation, two were incomplete and two failed contract identity.
Minute: 320 passed, one incomplete, two failed identity. All 198 daily passes
also passed minute checks and included the opening bar. A validation failure
does not mean data was absent. Never repair bars by guessing or rescaling.

The minute continuity gate begins at 09:31 ET; check openingPresent separately.
NVR had only 388 bars: no 09:30 and one missing later minute. HLT lacked one
daily session; SPCX had 127 of 210. GM and TECH failed unique identity
verification; the aggregate reason
does not distinguish zero matches, ambiguity or an invalid identifier.

## December 11 fixed-version acceptance

PR [#458](https://github.com/ipotrader22-cloud/tv-telegram-bot/pull/458)
deployed `a2f6ee075049c1c9f233327254c098115a4adbc1` to the isolated probe as
`dep-dcdpnluk1f9s739ghg90`, Live `2026-12-11T06:45:04.244788Z`.
Startup at `2026-12-11T06:44:59.74323767Z`, external exact-SHA health and
anonymous 403/no-store/no-Refresh checks passed. Production deployment identities
and main remain unchanged. Exact PR head
`9642322d7fb00c7d3983a38969a472b08c313faa` passed
[CI run 48730410442](https://github.com/ipotrader22-cloud/tv-telegram-bot/actions/runs/48730410442):
582 tests plus five constrained-memory tests, zero failures/skips. All 41 focused
local tests passed. Full disposable PostgreSQL and dated research/calendar checks
executed. The explicit BRK.B/BF.B symbol fix does not change pinned membership.

Fresh owner authorization preceded the full-universe run starting
`2026-12-11T06:47:20.333Z`. The initial Render-origin sample succeeded:

| Gate | Observation |
| --- | --- |
| AAPL identity | Exact US/NASDAQ STK 265598 |
| Daily history | 210 completed sessions through December 10; zero missing |
| Minute history | 390 December 10 bars; zero missing; 09:30 present |
| AAPL quote | REALTIME, valid spread, LAST age 51,448 ms |
| ES futures | CME 515416632, expiry 20261218, REALTIME, LAST age 1,593 ms |
| Daily options | December 11 EW2 and December 14 E2A, six chain rows each |
| Eight sampled options | REALTIME, complete spreads, finite Greeks, valid IV |
| Option LAST freshness | One fresh, six stale, one missing timestamp |

Separate bid/ask and Greeks freshness remains unverified; provider subscription
status cannot establish recency. Options are a bounded ATM sample, not all strikes.
Google matched all 210 closes with zero difference; maximum relative volume
difference remains 71.1254%, and Yahoo remains UNAVAILABLE. No volume repair,
provider activation or strategy change is authorized by these observations.

Sample hashes: AAPL daily
`b9ed507bbd507561704f4675c8341c10a00b7344998020606bb44cfa826c7702`;
AAPL minute
`6bf85d477fe9e28a53cfb2c5a2cfdd8f3e768720ccb5925c3365543365c8e764`;
ES ladder
`7c9b5f91e6cb64fc6fbe1f6cf1085bd0cb1f046464d7ef8c9a6cc3067ccb375a`;
December 11 option chain
`a13a1a018c7f52e2960975c6f9b06215ad41e5a5cf1c3f2bccc345ae722bc6a8`;
December 14 option chain
`226cdd1dffffe3970b96daf4f9360c3bd422428b98b9733a3e9658bbd4776cb5`.

The full run did not complete. A sanitized interruption receipt at
`2026-12-11T07:18:31.26075677Z` records 347 attempts, 343 verified identities,
221 daily passes, 342 minute passes, 337 complete quotes, 15 fresh LAST quotes
and three successful renewals. At least 171 members were unattempted; a final
in-flight attempt may be unfinished. No final transport totals or complete
coverage percentages can be reconstructed. On resumption at 08:05 ET, protected
results returned 403. The successful initial sample above remains evidence of
that sample, not full-universe acceptance or durable authorization.

The operational follow-up partitions the unchanged 518-security universe into
eight fixed batches with independently verifiable completion receipts. This
allows matching completed measurements to be retained across process loss;
tokens remain memory-only and restart still requires interactive authorization.
The focused suite passes 47 tests, including batch membership, subset counts,
partial cancellation, session-boundary rejection, aggregate deduplication/context
validation and authenticated/CSRF-protected routes. Live fixed-version batch
coverage remains pending; do not combine these older partial runs as a full set.

## December 10 observation deployment

PR [#457](https://github.com/ipotrader22-cloud/tv-telegram-bot/pull/457)
merged only into `engine-v2-ibkr-market-data`. Runtime
`8152ab80261211720fac524877f1ef43e2e73e35`, deployment
`dep-dcdji9e7bikc73ehmes0`, reached Live at
`2026-12-10T23:43:56.449121Z`. Startup receipt at
`2026-12-10T23:43:55.281342971Z` reported orders=false,
persistentTokens=false and financialWriter=false. External health returned the
exact SHA; anonymous status/results returned 403 with no-store and no Refresh
header. Auto-deploy remains off. Website, observer and writer deployment
identities remained unchanged from the task baseline.

Exact PR head `16b24a5f5ba6094461c6a9798faf447b65c6ffa2` passed
[CI run 48674847387](https://github.com/ipotrader22-cloud/tv-telegram-bot/actions/runs/48674847387):
581 tests plus five constrained-memory tests, zero failures/skips, including
real disposable PostgreSQL and the dated research/NYSE calendar regression.
All 40 focused local tests passed. These results establish code/deployment
checks separately from the live market-data gates below.

Fresh owner authorization succeeded with a refresh token and initial expiry
`2026-12-10T23:59:53.932Z`. The full pinned-universe measurement started
`2026-12-10T23:50:20.378Z`; the owner results page displayed running-only
automatic refresh, and sanitized progress receipts appeared in Render logs.

## December 10 full-run interruption and verified automatic renewal

The run above did not complete. The browser retained a stale RUNNING page at
306 attempts when control resumed on December 11 at 01:39 ET. Render's
`IBKR_MARKET_DATA_INTERRUPTED` receipt at `2026-12-11T00:29:09.203321455Z`
records graceful shutdown after approximately 38 minutes 49 seconds, with:

| Counter at interruption | Observed count |
| --- | ---: |
| Requested pinned securities | 518 |
| Attempts started | 499 |
| Identities verified | 494 |
| Passing 210-session daily histories | 318 |
| Passing minute histories | 491 |
| Complete quotes | 493 |
| LAST timestamps within 60 seconds | 43 |
| Successful automatic token renewals | 4 |

At least 19 securities were not attempted; the final in-flight attempt may be
unfinished. These are partial counters, not completed coverage percentages.
Transport totals and final duration were not finalized and cannot be inferred
from null receipt fields. No completion receipt was present. The browser's
last data preceded shutdown by approximately 15 minutes; idle shutdown is
consistent with that timing, but the shutdown receipt does not identify its
cause. On resumption a wakeup page was followed by protected results returning
403. Active-page refresh does not operate while its browser/computer is suspended.

Automatic renewal is now live-verified: the browser showed REFRESH_SUCCEEDED,
renewals=1 and extended expiry `2026-12-11T00:08:53.366Z`, with collection
continuing. Subsequent sanitized receipts recorded four renewals before shutdown.
Memory-only restart recovery still requires interactive authorization. This is
renewal evidence, not proof of uninterrupted unattended operation on a free
instance. No token persistence, paid tier or independent keepalive was added.

The initial AAPL sample independently returned 210 daily bars and 390 minute
bars through December 10, zero missing, 09:30 present. Daily raw hash:
`0eb2023c10d99ada636ed4457f77b480feb849cad9d0780791050d42822a963f`;
minute raw hash:
`965524b360b68326f9996607428dbbea6cc355fe76b89b1b08f03559807508d2`.
AAPL subscription was REALTIME, valid spread and LAST age 41,849 ms. Google
matched all 210 closing prices with zero difference; maximum relative volume
difference remained 71.1254%. Yahoo was UNAVAILABLE. Initial AAPL and ES contract
searches returned IBKR_TOOL_ERROR; the later universe AAPL identity succeeded.
December 7 ES evidence below remains historical, not a successful December 10
retest. Volume semantics, invalid OHLCV responses and quote freshness remain
acceptance gates; engineReady remains false.

Captured identity failures included AES, BF.B and BRK.B; later aggregate counts
cannot reconstruct all failing symbols. AJG had 387 minute bars, two missing
09:31-to-close slots and no 09:30 bar. AES's issuer confirms its acquisition
and trading cessation on December 2; preserve its pinned membership and report
unavailability rather than substitute another security. Reference:
[AES transaction completion](https://www.aes.com/energy-insights/aes-announces-completion-acquisition-consortium-led-global-infrastructure-partners).
The separately tested share-class alias follow-up does not retroactively
improve these baseline counters. Full fixed-version coverage remains pending.

## December 7 historical evidence

Evidence date: December 7, 2026. This is an isolated staging report, not
production provider approval. Runtime source is
`0d4cfc429d78fdcd2afcc6726f9bb891a9685c39` from PR #454, following PRs #452
and #453. Render service `srv-dc2fh66k1f9s73fr7n4g`, deployment
`dep-dcbav73rjlhs73ckm7d0`, reached Live at 08:08:02 ET. URL:
https://vixale-ibkr-auth-probe.onrender.com/ .

## Independent Render sample

The sample started `2026-12-07T13:10:50.538Z` and completed in 16,416 ms.
All six approved methods succeeded. Transport: 15 HTTP requests, zero retries,
zero HTTP 429s and zero MCP session resets. Live schema profiles confirmed
int32/int64/double formats and no unsupported validation features; numeric
format support resolved the local validation blocker.

| Gate | Observed result |
| --- | --- |
| AAPL identity | Exact US/NASDAQ STK, contract 265598 |
| AAPL daily history | 210 completed sessions through December 4; zero missing |
| AAPL minute history | 390 bars for December 4; zero missing; 09:30 present |
| AAPL snapshot | REALTIME; valid bid/ask/last; LAST age 11,680 ms |
| ES futures | Independently resolved CME contract 515416632, expiry 20261218 |
| ES snapshot | REALTIME; valid bid/ask/last; LAST age 852 ms |
| ES daily options | December 7 E1A and December 8 E2B; six chain rows per expiry |
| Option sample | Eight contracts; all have valid spreads, finite Greeks and valid IV |
| Option LAST freshness | One of eight within 60 seconds; seven stale |

Bid/ask and Greeks have no independently supplied timestamps in the observed
response, so their freshness is not certified from the LAST timestamp. REALTIME
is the provider's subscription classification, not a guarantee of a recent trade.
Daily options are a bounded ATM sample, not exhaustive chain coverage.

AAPL daily raw hash:
`167ae7322fb60dce8edefdc954cde688f194d288c6cb6913d85b94275cc95433`.
Minute raw hash:
`fb38ad390c0224ee35f4d113a16bf7d7cfb61f5cf3d7dd84ecc0ef9d105b13db`.
ES ladder hash:
`7c9b5f91e6cb64fc6fbe1f6cf1085bd0cb1f046464d7ef8c9a6cc3067ccb375a`.

## Shadow comparison and Engine compatibility gate

Google matched all 210 AAPL dates with zero closing-price difference. Maximum
relative volume difference was 0.7112537092125024 (71.1254%). Yahoo chart retrieval
was UNAVAILABLE from Render. No source switch, fallback activation, adjustment,
volume multiplier or strategy/rubric change was made.

IBKR documents that historical/chart volume can differ due to included/excluded
trade types. That is a possible explanation, not proof of the MCP feed's exact
volume definition. The existing Engine requires actual exchange-volume evidence;
this release retains `volumeUnits: PROVIDER_REPORTED_UNVERIFIED` and
`engineReady: false`. Closing-price parity does not settle volume compatibility.
See [IBKR volume FAQ](https://www.interactivebrokers.co.uk/support/faq/content/chart-volume-differ-volume-other-102546341)
and [IBKR historical-data limitations](https://www.interactivebrokers.com/docs/tws-api/doc/md/market-data-limitations).

Before treating this source as Engine-compatible, obtain an authoritative MCP
volume definition: shares versus lots, regular-session coverage, included trade
conditions/auctions and adjustment conventions. Confirm whether an approved
read-only MCP method can supply the Engine's required volume semantics. Do not
silently accept a filtered substitute, change factor scoring, multiply volume
or repair inconsistent OHLC fields. Any change to required research semantics
is outside this staging integration's authorization.

## Universe and reliability

The full pinned 518-security measurement started `2026-12-07T13:11:20.875Z`.
The last captured intermediate report had 67 attempted, 64 verified identities,
49 passing daily histories, 64 passing minute histories, 64 complete quotes and
15 fresh LAST quotes. These are provisional counters, not final coverage
percentages. Daily failures included `IBKR_HISTORY_OHLCV`; unresolved identities
included AES, BF.B and BRK.B. Do not impute bars or shrink the pinned universe.
Membership hash:
`8dae345cb02854f73e08a1a01057825af5a04bd0f3d612eff4b123b579a10297`.

At the next inspection, December 7 at 17:04 ET, the browser displayed Render's
service-wakeup screen. A new startup receipt at `2026-12-07T22:04:43.738009238Z`
and protected results returning 403 establish that the prior memory session was
lost. The latest deployment and health SHA still matched the runtime above.
Render application logs queried from the run's start through that inspection
contained no `IBKR_MARKET_DATA_RECEIPT`. The exact interruption time/cause is not
established; the free-plan idle lifecycle is consistent with the observed wakeup.
There is no evidence that the full run completed, and final duration, coverage,
rate-limit counters and automatic renewal cannot be reconstructed.

This is an incomplete acceptance run. A fresh owner authorization and supervised
full measurement are required. Keep this Render authorization exclusive and
capture the private report and sanitized completion receipt during the active
session. Do not assume an asynchronous collection prevents free-service idle
shutdown. Do not add credential persistence, paid capacity or an unattended
keepalive as an incidental workaround. Manual renewal was verified on December 6;
automatic renewal is implemented and fixture-tested but remains live-unverified.

## Reauthorization attempt at 18:27 ET

Owner completed another official IBKR authorization. The token response was
rejected as `UNEXPECTED_TOKEN_SCOPE` at `2026-12-07T23:27:34.175841204Z` before
token installation or any new collection. No raw response/scope was retained;
whether this was formatting, additional scopes or another malformed value is
unknown. The completed morning sample remains valid evidence of that run, not
of current authorization availability.

The follow-up keeps exact read-only validation, repeats `mcp.read` explicitly on
the code exchange and adds fixed-category scope-rejection diagnostics. All 37
focused local tests pass, including a rejected expanded-scope HTTP callback that
cannot create a session or expose tokens. Live resolution, automatic renewal and
full universe coverage still require a new successful authorization. Do not
claim a diagnosed provider cause from the generic prior error.

## Successful reauthorization and second interrupted universe run

PR #456 deployed `03f962ed635ca9044c759fe939d6889c11b21351` as
`dep-dcbk46uk1f9s738mh0dg`, Live December 7 at 18:33:02 ET. CI run
47945092353 passed 578 tests plus five constrained-memory tests, zero skips;
37 focused local tests passed. Exact health SHA, startup and private-access
checks passed. Scope rejection was not reproduced after the next fresh login:
the browser showed AUTHORIZED with refreshTokenReceived=true and expiry
`2026-12-07T23:47:35.550Z`. This proves that authorization succeeded; it does
not establish the cause of the earlier rejection.

The second full run started `2026-12-07T23:37:52.882Z`. A tool-approval usage
limit interrupted the monitoring turn before counters were captured. On the
next inspection at 22:22 ET, the browser displayed a service wakeup and logs
showed startup at `2026-12-08T03:22:23.779342027Z`. Health still returned the
same deployed commit, but protected results required authorization. No completion
receipt was retained. This run supplies no final coverage or renewal evidence.

The follow-up adds authenticated results-page refresh during active collection
and sanitized progress receipts every 60 seconds, plus a best-effort receipt on
SIGTERM. Closing/suspending the browser or stopping the service still requires
interactive recovery. No credentials are persisted and no paid service or
external keepalive is provisioned. All 40 focused local tests pass; full CI and
the exact deployment must be recorded independently before a live rerun.

## Checks and boundaries

PR head `bf59e877b48364288f820b43c438420acce6b945` passed
[CI run 47826834777](https://github.com/ipotrader22-cloud/tv-telegram-bot/actions/runs/47826834777):
577 tests plus five constrained-memory tests, zero failures/skips. Real disposable
PostgreSQL tests executed. Local focused tests: 36 passed. Swing/calendar
regression, syntax and diff checks passed. External health returned the exact
deployed commit, and anonymous status/results returned 403 with no-store.
These health/access controls were checked again after the December 7 17:04 ET
wakeup. Documentation PR #455 changed no runtime files and needed no deploy;
the later scope-diagnostic runtime follow-up requires its own CI and deployment.

No broker orders, financial writes, strategy changes, production provider or
production environment changes were made. Website, observer and writer latest
deployment identities remained equal to the task baseline. Source is merged
only into `engine-v2-ibkr-market-data`; `main` is unchanged by this task.

## Recovery and rollback

Tokens remain memory-only. Restart, deployment and idle shutdown require fresh
interactive IBKR authorization. IBKR permits one AI platform connection per
account; reconnecting another platform can revoke the Render connection.
Completion logs contain sanitized aggregate receipts; full reports remain
private and must be captured while the process and owner session are alive.

Revert the relevant staging PR through a narrow PR into the IBKR branch and
manually deploy only the probe. Previous runtime is
`15b1fa55ff39d06ba66fe803b5afd5872f95a9ad`; original authorization-only baseline
is `57ca530313a6aa597cd7d5ee1ac75a101f213c2d`. Verify Live SHA, startup, health
and access controls after rollback, then authorize again. No financial data or
production source rollback is necessary or authorized. Auto-deploy stays off.
