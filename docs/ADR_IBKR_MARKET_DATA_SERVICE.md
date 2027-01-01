# ADR: Independent IBKR market-data staging service 1.0

## January 4, 2027 rehearsal

The December 31 owner approval covers the diagnostics in PR 476 and one
read-only staging rehearsal. This supersedes the earlier draft status and
December 22 date only. Use one combined deployment on the existing paid
probe. No new services or external triggers. No authentication expansion.

The exchange calendar gives December 31 as the prior close and December 30
as the replay date. The December 31 observer snapshot showed six holdings
and five candidates under GOOGLE_LATEST_1000_MODEL_V1. Validate those counts,
epoch, identities, policy and date before the review. Use the actual
January 4 decision basket when published. Never assume a fixed 600 observations.

Follow the [checklist](releases/IBKR_SHADOW_REVIEW_2026-12-31.md).
The 54 slots and separate audit use new dated claim keys. Compare the Google
daily sample, matched opening and minute evidence, and published decision
references. Count all 40 live selector checks by source, misses and age.
Report Google comparisons separately from Google fallback. Stop admitting
work at 16:10 ET. Retain the existing five-minute internal health checks
and reuse the single cloud monitor for exceptions and the dated 16:25 report.
Never retry a consumed claim or attempt unattended sign-in. If authorization
is lost, record the gap and request separate permission before any reauthorization.

Rollback to probe commit 70228a3f1803c38a0739e7e519f9fdeade243234
(previous deployment dep-dcqbtp8ae00c73bp54fg) or revert both staging
PRs and deploy the probe only. Verify SHA, startup and recovery. Preserve
cache entries and alert monitoring. Mark missing observations explicitly.
No production, pricing, financial, billing or database rollback.

## December 31, 2026 - Isolated rehearsal diagnostics (draft)

The [December 22 reconciliation and January 4 checklist](releases/IBKR_SHADOW_REVIEW_2026-12-31.md)
separate recorded observations from hypotheses. The expired plan stays expired.
This change neither arms another session nor authorizes deployment.

* Check native pass, failure, eligible and recovery totals for each measured
  batch. Block inconsistent results. The raw batch receipt precedes recovery.
  Keep native, experimental hourly and Google totals disjoint. Record only
  aggregate reason counts. Budget-limited hourly candidates can still use a
  whole Google series if the existing Google budget allows it.
* Classify close failures within the required window separately from the
  legacy histogram over all returned bars. An outlier outside the required
  window is diagnostic evidence only. Keep the strict native rejection.
* Re-evaluate the basket after every chart read. Each symbol can use at most
  one chart request under the existing deadline. Never replace a known halt.
  Count missing references separately from successful fallback. Compare option
  LAST ages at the final chain snapshot. Spread, Greek and IV presence do
  not establish the timestamps of those fields.
* If startup encounters an in-flight claim, poll the same marker with 22.5
  seconds of total scheduled waits plus bounded store reads. This covers one
  normal 20-second exchange deadline and a short commit margin. Only a valid
  committed envelope enables recovery. An abandoned claim, denied exchange
  or ambiguous timeout cannot be replayed. Never clear a claim to force a retry.

No new broker methods, scope, secrets, storage formats, financial consumers
or public endpoints. Discard the draft to roll back. If later released,
revert through the IBKR staging branch only, preserving grants and markers.

## December 22, 2026 rehearsal

December 15 recorded 29 of 54 slots through noon ET. A free instance can
sleep, but the cause of the missing afternoon receipts was not established.
Use the single isolated service and the existing private store. Always-on
compute requires owner approval of its separate per-service charge.
No change to production Google pricing, orders, financial data or secrets.

Only December 22 admits automatic collection. Use the December 15 schedule
below with December 21 as the prior session and December 18 for replay.
The observer was checked on December 21 with ten holdings and five candidates.
Always revalidate at runtime. Keep the 05:15 diagnostic separate from slots
0-53. Stop new collection by 16:10 ET. Authentication checks continue every
five minutes while running, with exception transitions in Render logs.
During the rehearsal the watchdog checks read-only observer health every ten
minutes from 09:25. A missing observer or a sleeping probe can still lose
samples. Check Render logs independently after a restart. The probe makes
no outbound notifications. A separate scheduled report must verify evidence.

Reuse the dated seven-day cache markers. Atomic claim writes 1, compare
and swap updates 1 to 2 for measured or 3 for exceptions. A nonempty marker
always prevents replay. After each window plus 30 seconds check for missing,
unfinished and exceptional markers, including after restarts for one day.
No grant key changes or portfolio data in markers. Cache loss can still
erase deduplication and require consent. Restart can repeat alerts. Compare
by date, slot and gate. Never replay missing work or infer a successful
observation from a marker alone.

The eight raw batch receipts retain strict daily validation. The separate
recovery experiment operates only on verified, pinned IBKR_HISTORY_OHLCV
failures. Recheck the contract and request up to 1500 hourly SMART stock
bars with outside_rth false. Validate ordered timestamps, price ranges,
positive volume, all 210 consecutive completed sessions and a consistent
hourly grid, including short sessions. Derive each day's first open, maximum
high, minimum low, last close and summed volume from that source alone.
Run the strict daily validator again. These aggregates are experimental.
Provider volume units, hourly coverage and equivalence to official daily
closes remain unverified. Never substitute or clamp fields in native bars.

If reconstruction fails validation, check an independent Google chart
series for the same identity and all 210 dates in groups of up to four.
Stop hourly attempts after two consecutive request rejections within a batch.
Reserve time for existing deadlines. Transport, authorization and rate
failures must remain visible. Log only recovery counts, including unresolved
and budget limits. Never mix provider bars, count a fallback as a native
pass or pass experimental results to a strategy. The eight-batch summary
is process-local. Use the original receipts if a restart splits the run.

Rollback via a narrow revert on the IBKR branch and manual probe deploy
or restore 8f65b0c75c3526941f350306a4dae175fa6bc922 on the probe alone.
Verify SHA, startup, recovery and route protections. Preserve all grant and
marker records. Stop the matching report if the experiment is cancelled.
A tier change is separate from code rollback.

## December 15, 2026 shadow test and exception alerts

This supersedes Monday's expired schedule only. Use the single staging
instance with the existing encrypted private store. No new endpoint,
secret, broker method, financial writer, publication or order path.
Google remains the production source. Each slot requires its own atomic
marker under the New York date and slot number with seven-day expiration.
Restart skips claimed slots, including interrupted ones. No backfill.

Monday morning's eight verified batches covered the December 11 close.
All 518 were attempted, 513 identities were verified, 328 daily checks
passed and 512 minute checks passed. Of 190 daily failures, five occurred
before identity verification and 185 after. Those original receipts have
no per-symbol reasons. A separate one-shot audit on December 15 between
05:15 and 07:40 ET has a 35-minute budget and its own marker. It reads
up to 211 daily observations for each verified identity. Apply the same
strict validator at both the current close and the preceding close.
The replay uses today's payload. It cannot establish yesterday's exact
response. Range magnitude counts are diagnostic only. Never repair a
bar by clipping, rounding, removing sessions or relaxing the gate.
Only fixed reason counts, timing, revision and manifest evidence enter
logs. A transport or authorization outage stops the audit.

Tuesday's 54 slots use EST and verify the exchange calendar. The original
eight batches run at 08:00 through 09:10 every ten minutes. Aggregate
only the matching Tuesday receipts with December 14 daily and minute data.
At 09:30, 09:31:10, 09:35 and 09:50 check the prior ten holdings,
completed opening minutes, AAPL/ES sample and external comparisons as
in the earlier schedule. Use the fixed observer and pinned universe.
Run the morning capture at 10:00 and compare Tuesday's actual published
references at 10:04 and 10:15. An unavailable review remains pending.
Morning capture is memory-only and may be lost during a restart.

Exercise the internal equity selector at 09:40, 09:55, after the 10:00
and 10:04 raw checks, 10:10, every ten minutes from 10:20 through
15:50, and 15:57. The 16:02 check requires final regular-session
minute closes. Stop admitting work at 16:10 ET. These are snapshots,
not a streaming feed. A bounded in-flight request may finish late,
in which case the window guard prevents a successful receipt.
Separate quote slots may still check Google with a missing grant if
the private marker store works. Never count fallback as IBKR coverage.

While running through the test window, the service logs
IBKR_SHADOW_HEALTH every five minutes and IBKR_SHADOW_ALERT on a change
to an exception or recovery. The local chat monitor inspects only public
readiness responses and sanitized Render events. Check login failures,
missing receipts, rate limits, repeated data outages and revision drift.
Deduplicate incidents, report only actionable changes and a final summary.
Keep all secrets out of chat. A cold start requires time for recovery.
Free instances can sleep, local monitoring requires an awake computer
and neither mechanism guarantees delivery. An always-on upgrade requires
separate expenditure approval. No paid resource is provisioned here.

Rollback by restoring only the probe to
aa11104058efa2703e01641d66bcd6048bbea79b and pausing the matching
local monitor. Verify health, startup and grant status. Retain all
markers and encrypted recovery records. Never restore old credentials.

## Internal equity quote selection and renewal

December 14, 2026. The owner authorized an internal read-only repair. The
staging service runs on the isolated IBKR branch. The public website,
writer, observer, broker execution and existing Google pricing policy remain
unchanged. No new credential storage, environment settings or paid resources.

The morning run recorded 15 successful rotations followed by an unconfirmed
claim at 10:09:29 ET. The 10:15 assessment was blocked. No reliable historical
error code identifies the cause. The new IBKR_RENEWAL event contains only
CLAIM, EXCHANGE or COMMIT, a bounded reason category, attempt count, startup
flag and action. The owner session shows the last failure until reconnection.
Never record a response body, access token, refresh token, client ID or key.

For grants lasting at least five minutes, refresh 90 seconds before expiry.
Shorter grants retain the 60-second margin. Readers wait for a single
pending exchange. Retry only connection establishment errors that precede
HTTP transmission, at most twice after one and two seconds. A response,
read timeout or reset can mean the provider consumed the grant. Do not
replay. See [OAuth refresh token rotation](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14.2).
An old request's 401 cannot remove a replacement access token. An active
token rejection still invalidates local access and requests cache removal.

This supersedes the blanket cache retry rule below only for transient reads
and reconciled compare-and-swap operations. On lost acknowledgement, re-read
the exact random ticket or ciphertext. Accept the intended value, retry only
against the still-matching predecessor (two bounded retries), and stop on a
conflict. Never replay a broker exchange to repair a cache write. A replacement
process can briefly wait for an in-flight rotation to commit. An unfinished
claim requires new consent. Disconnect and restart protections remain in force.

POST /unlock uses the same owner-secret, origin, CSRF and rate checks to
open the two-hour owner session independently of IBKR. POST /collect/quotes
requires the owner session and CSRF. It reads the fixed Engine 2 observer
snapshot, checks policy, epoch, date, counts and unique pinned identities.
The previous session's basket is allowed during the morning handover through
10:05 ET. No client-selected symbol, URL or broker method. Only one collection
runs at a time. Private GET /quotes and /quotes.json re-evaluate age without
fetching. The last basket remains in process memory. Logs contain only counts
and aggregate status. Raw acceptance tests still measure IBKR alone.

For equities prefer IBKR REALTIME with a valid spread and non-halted
regular-session LAST aged 0–60 seconds at evaluation. Bid/ask timestamp
freshness remains unverified. On missing consent, transport failure, stale or
invalid quotes, validate the same symbol's Google Finance chart and use only
the most recent completed regular minute with positive volume, age at most
five minutes from bar end. Recheck ages across the basket. Label Google as
indicative and never borrow a spread, certify a fill, trigger a stop/target
or relabel a bar as realtime. Known halts stay unavailable. Outside regular
hours use only the final completed session minute, including early closes.
This feature does not provide Google fallback for futures or options.

Verify /health and anonymous 403/no-store on the private routes. With fresh
consent confirm automatic ROTATED before expiry, a subsequent read and source
counts. Simulated failure tests cannot certify live renewal. For rollback
restore only probe commit 33ad75a0802fe9a498eceba0a0c134180b054911 and check
Live SHA, startup and protected routes. Keep the existing encrypted vault
format. Reauthorize if needed. No production or data rollback.

## December 14 shadow schedule

Owner-authorized staging amendment dated December 13, 2026. During market
hours, ONE_MIN now uses the current NYSE date from 09:30 through the last
closed minute at request start. Exclude the forming bar. Mark the first minute
PENDING and reject gaps including 09:30. Before open and outside the session,
retain the completed-session check below. Daily history always uses the last
completed session. Never pool receipts across different minuteThrough dates.
Coverage does not certify target evidence, volume units or strategy readiness.

Only the fixed probe service with encrypted recovery configured starts the
internal timer. It expires on December 14, 2026 at 10:21 ET. All times are ET.

| Start | Observation |
| --- | --- |
| 08:00 through 09:10, every ten minutes | Eight ordered batches over 518 names, AAPL daily/minute history, Google/Yahoo daily comparison, ES futures and daily options, renewals and request counts |
| 09:30 | Subscription, spread and LAST age for the seven prior positions |
| 09:31:10 | First completed 09:30 minute and positive volume |
| 09:35 | Holding quote freshness, intraday continuity and AAPL/ES sample |
| 09:50 | Holding minute OHLC comparisons using matching opens and closes from Google and Yahoo, plus AAPL/ES sample |
| 10:00 | Capture fresh real-time LAST observations for prior holdings and displayed candidates in memory |
| 10:04 and 10:15 | Read Monday's actual Google references, compare captured prices and timestamp gaps, and compare each against the corresponding IBKR minute range and close. Repeat AAPL/ES at 10:15 |

Use the fixed read-only observer snapshot, verified epoch, policy, dates,
membership and decision time. A missing Monday review stays pending. Freshness
requires a complete real-time non-halted equity quote with same-session LAST
age of 0–60 seconds. A matching minute is not a simultaneous trade. Captures
are lost on restart. Report comparison counts separately. Never change scores,
infer fills, publish positions or attach a writer. The AAPL/ES sample, like
the separate portfolio checks, can finish with partial or failed gates.

No public trigger or extra credentials. Manual routes retain owner and CSRF
checks. Each internal slot requires an atomic one-time marker in the existing
authenticated private cache, separate from the grant. Only the digit 1 is
stored with seven-day expiry. Missing consent or cache failure blocks work.
An interrupted claim is not replayed. Cache loss invalidates recovery and
markers. Check receipts before reauthorizing. Stale slots are never backdated.
Use the sanitized IBKR_SHADOW_START, IBKR_SHADOW_AUTH_REQUIRED,
IBKR_SHADOW_RESULT and IBKR_MARKET_DATA_RECEIPT log events. Check all 15
slot IDs and aggregate only the eight matching completed batch receipts.

The free probe can sleep. The owner's local Codex checks run
`node engine-v2/ibkr-shadow-monitor.cjs history <deployed-sha>` from 07:54
and the same command with `market` from 09:24. They check only the public
health responses every six minutes, ending at 09:22 and 10:22 respectively.
The market monitor checks the read-only observer as well as the probe so
that an observer cold start can finish before the opening sample.
Keep the computer awake, online and Codex running for monitoring and the
follow-up report. No continuous availability guarantee. Roll back by stopping
the dated monitors and restoring only the probe to
`8331accaf2f8c378cfa33fa0d65e361be96a8769`. Verify Live SHA, grant recovery,
health and anonymous 403s. Preserve the encrypted cache and Google writer.

## Original staging decision

Date: December 6, 2026. Scope: isolated read-only staging, never a production
provider activation. Owner request authorizes implementation, tests and deployment
to the existing probe only. Runtime acceptance is separate from source/CI/Live.

## Boundary and source

Repository `ipotrader22-cloud/tv-telegram-bot`; PR base
`engine-v2-ibkr-market-data`; entrypoint `engine-v2/ibkr-auth-discovery.cjs`.
Render `vixale-ibkr-auth-probe`, service `srv-dc2fh66k1f9s73fr7n4g`, Trader's
workspace `tea-d86vflpkh4rs73f3t7n0`, Oregon, free plan, one instance,
auto-deploy OFF. Existing build/start commands syntax-check/run that entrypoint.
No dependency installation, extra paid resource, environment change or persistent
disk is needed. The inherited engine writer, database, email, Sheets, bridge,
website and strategy modules are not activated.

Baseline observed LIVE: `57ca530313a6aa597cd7d5ee1ac75a101f213c2d`, deployment
`dep-dc2fmp68bjmc73fibh8g`. The branch head at task start is `5af96ab` (later
documentation only). Preserve the original working checkout and unrelated edits.

## Transport and authorization

`ibkr-mcp-client.cjs` sends requests only to
`https://api.ibkr.com/v1/api/mcp-public`, with redirects prohibited. It negotiates
MCP initialization, sends initialized notification, retains session IDs in memory,
pages tool discovery, validates input schemas, parses JSON and bounded SSE,
matches JSON-RPC IDs and refuses server requests. It supports protocol versions
2025-03-26, 2025-06-18 and 2025-11-25. Unsupported schema validation keywords
fail closed; provider schema hashes are recorded for review.

Only six exact semantic tools are callable: `search_contracts`, `search_futures`,
`get_price_history`, `get_price_snapshot`, `get_option_parameters`, and
`get_option_data`. Discovery may resolve their exact bare, `ibkr_`, or
`interactive_brokers_ibkr_` names. No generic method passthrough, account inspection,
watchlist/alert change, instruction creation, order, prompt or resource operation
exists. The explicit allowlist is enforced independently of MCP annotations.

Requests are serialized with at least 1.1 seconds between starts. Each HTTP/body
operation has a 20-second deadline and 4 MiB response cap. Transport/429/5xx
failures get at most three attempts; Retry-After above 30 seconds defers instead
of retrying early. A 404 session loss permits one new handshake. Auth denial,
schema drift, invalid data and tool errors fail closed. Metrics describe the
observed conservative workload, **not the provider's maximum rate capacity**.

OAuth remains public-client PKCE S256, fixed official origin/issuer, exact
`mcp.read`, state plus browser binding, owner-secret/CSRF admission, HttpOnly
Secure cookies and no-store responses. No IBKR password is collected locally.
All action routes are owner-session/CSRF protected. User-supplied tool names,
contract IDs, endpoint URLs or arbitrary payloads are not accepted by the UI.

`ibkr-token-manager.cjs` renews 60 seconds before expiry and before a request
near expiry. Renewal is single-flight and adopts rotated refresh tokens. A
failed or ambiguous refresh clears authorization without replaying a potentially
consumed token. Browser authorization lasts two hours; its expiry does not turn
refresh tokens into persistent credentials. Disconnect/SIGTERM clears tokens.
No token, client ID, session ID, owner secret or raw provider error is logged.

**Recovery limitation:** restart, deployment, crash or free-plan spin-down loses
tokens. Recovery requires interactive owner authorization at the probe. Automatic
restart recovery is impossible under the retained memory-only restriction.
Encrypted storage alone is insufficient: durable storage, managed encryption
keys, access control, rotation/revocation and audit must receive separate security
approval. This release implements none of that and does not raise the Render tier.

## December 12 — Separate browser access from the IBKR grant

After the same owner-secret, CSRF and rate-limit checks, POST /authorize first
checks for a usable in-memory grant, including the normal near-expiry refresh.
The verified single owner can resume without repeating broker consent while
that grant is valid. Treat the owner secret as access to this delegated
read-only session, not just a registration key. Rotate the browser cookie,
invalidate its predecessor, keep reports and leave the MCP client untouched.
No public endpoint signals whether an authorization exists. Disconnect also
invalidates outstanding registration and token exchange results. Rejected or
ambiguous refresh is not replayed. No sign-in or MFA automation.

Authenticated GET /session shows only status, counts and expiries. A 60-second
page refresh stops on loss of renewal capability or in the last minute of
the fixed two-hour session. It does not send broker requests, slide the cookie
expiry or guarantee uptime. [Render Free](https://render.com/docs/free) can
spin down after 15 minutes of inbound inactivity or restart at other times.
Rollback: revert this change on the IBKR branch, deploy only the probe, verify
health and protected routes, then authorize again. Prior live SHA:
`26941c0e1934e1a4e666db7501b30b637cc754cf`.

### December 12 amendment: encrypted recovery approved, no additional spend

The owner separately approved encrypted refresh storage and investigation
of existing paid infrastructure. This supersedes memory-only refresh storage
for the isolated IBKR probe only. No shared production storage, paid upgrade,
database migration, order access or unattended password/MFA login. The only
existing disk belongs to the website and the paid database serves Engine 2.
Use neither. This cache option is distinct from the durable proposal below.

**Staging configuration.** One dedicated Oregon [Render Key Value](https://render.com/docs/key-value)
Free instance, no external access, noeviction, persistence off. Enable internal
authentication before connecting. In the probe's own Render environment set
IBKR_RECOVERY_URL to its authenticated internal URL (username must be default
or exactly the private red- hostname, port 6379). Preserve the supplied username
for AUTH, with no alternate credential retry. Set IBKR_RECOVERY_KEY to a separately generated
high-entropy secret (at least 32 random printable characters). Save together;
deploy only the probe. Never put credentials into chat, source, CI or logs.
The service checks its Render identity, requires anonymous GET to fail with
NOAUTH, then authenticates. No retry of unknown writes. No settings means
memory-only; partial settings fail closed. The cache is not a disk or KMS:
the wrapping secret lives in the probe's Render environment. Restrict access
to service administrators. Compromise of that service can expose the grant.

**Lifecycle.** AES-256-GCM wraps a fresh random data key per record; the same
algorithm with separate nonce and data key seals only client ID and refresh
token. Both layers bind issuer, service, resource, scope and version. HKDF
derives the wrapping key from the dedicated secret. The private store retains
one ciphertext with seven-day expiry since last write. On startup or refresh,
atomically replace the exact ciphertext with a random claim before the token
exchange. Only the matching claim can commit the rotated record. A crash
after claim leaves no usable grant; never retry an ambiguous exchange. A new
interactive consent can replace a stranded claim. Refuse unreadable records.
Disconnect clears memory and requires an acknowledged cache deletion. A 401
invalidates the corresponding local grant and attempts conditional removal.
If removal is unconfirmed, revoke access at IBKR before restarting. Rotate
the wrapping secret by disconnecting, verifying deletion, replacing the secret,
deploying and reauthorizing. Audit only fixed event labels. Never restore a
previous record or snapshot.

**Verification and rollback.** Free cache restart, upgrade or expiry loses
the grant. The probe still sleeps on idle; renewal resumes on wake if IBKR
accepts the grant. Verify Live commit, startup, health, anonymous 403/no-store,
then consent, observe SAVED, restart only the probe and confirm CLAIMED,
ROTATED, incremented renewal count, owner-only resume and an actual sample.
Test disconnect and a second restart with synthetic grants in CI. Treat
configuration, synthetic verification and successful live recovery separately.
For rollback revoke at IBKR, clear the record, remove both recovery settings,
restore probe revision 415a23825ca451fe2cf3837c2ff1555bd33091ca and verify
memory-only health and protected routes. No production rollback.

### Alternative durable recovery — not provisioned; separate spending approval required

Separate approval required for credential persistence and additional costs.
Use one always-on staging instance with a private durable volume and a
dedicated managed encryption key. Restrict decryption to this service's
identity and audit every key operation. Store only the rotating refresh token
and client ID under authenticated envelope encryption, binding service, issuer,
resource, version and exact mcp.read scope. Keep access tokens, cookies and
PKCE material in memory. No broker password, MFA seed or browser profile.

Serialize refresh and startup under an exclusive lock. Atomically mark the
record in flight and sync before sending; sync and atomically replace after a
validated response. Reject in-flight, ambiguous, stale, revoked or corrupt
records; never replay a possibly consumed token or restore older snapshots.
Require fresh consent on those failures. Disconnect must durably invalidate
the record, prevent late writes and retire its key material before confirming.
Rotate keys with audited re-encryption; log only fixed outcome codes. Test
rotation, crash windows, revocation, disconnect, key denial and rollback with
synthetic grants before enabling. Rollback must disable recovery and revoke
the saved grant, never restore old ciphertext. Provider reauthorization can
still be required. This proposal is not authorization to provision resources.

## Data contracts and measurement

`ibkr-market-data.cjs` binds equities to exact ticker, US country, primary listing
and STK identity. AAPL must resolve to 265598. It requests 211 daily bars, excludes
an incomplete current session, and checks the most recent 210 completed NYSE
sessions, vector lengths, timestamps, ordering, uniqueness, OHLC hierarchy and
finite nonnegative actual provider volume. No imputation or volume multiplier is
applied. Unknown calendar years fail closed. Volume units remain explicitly
unverified until live comparison/provider evidence establishes Engine suitability.

Minute coverage requests two days and measures the latest completed session's
09:31 through close-minus-one-minute slots using the maintained NYSE calendar.
Exact 09:30 opening availability is reported separately and never substituted
with 09:31. Zero-volume bars are retained as provider observations; this collector
does not certify the engine's stricter positive-volume target proof or complete
multi-session held-lot scan. No scores, lots or financial decisions are produced.

ES is independently searched by exact root, CME and FUT/FOP sections; the active
ladder is verified and sorted by expiry. The earliest unexpired expiry is an
explicit front-month sample, not an assertion that it is the most liquid. Two
nearest non-regular option expirations and a small bounded ATM strike range are
sampled. Duplicate dates with multiple classes block rather than silently choose.
Option calls/puts are batched below the 100-data-point cap. This samples daily
expirations; it does not claim exhaustive coverage of every strike or expiration.

Snapshots keep REALTIME/DELAYED/FROZEN/DELAYED_FROZEN/NOT_SUBSCRIBED/UNKNOWN
classification separate from source LAST age. Missing/crossed bid/ask, absent
Greeks, invalid IV (`isValid:false`, including negative sentinels), and stale LAST
remain explicit. Bid/ask and Greeks timestamps are not supplied by the observed
schema, so their freshness is not independently certified from LAST timestamps.

The `universe` action measures all 518 pinned members without shrinking the
manifest. It records membership hash, identity/historical/intraday/quote counts,
per-symbol failures and duration, transport retries/rate limits, quote age and
cache hits. A 90-minute deadline or authorization failure produces a partial
BLOCKED report; unattempted securities are not counted as successful. Caches are
memory-only, bounded to 600 entries, coalesce requests and are cleared on new
authorization/disconnect. Only the latest aggregate/per-security report is kept.

`ibkr-shadow-comparison.cjs` compares AAPL's dated closes and volumes against the
existing Google chart reader and Yahoo chart source, reporting matched dates and
maximum differences. It is a shadow diagnostic, not a fallback or provider switch.
No Sheets credentials are copied. Provider denial remains UNAVAILABLE. Broader
cross-provider comparison, adjustment conventions and exchange-volume semantics
remain acceptance limitations until measured and reviewed.

## Acceptance and operations

1. Pass scoped unit/HTTP/security tests and exact-head Engine 2 Shadow Tests
   (Node 20, disposable PostgreSQL 16); inspect actual jobs, not path skips.
2. Review narrow diff, push and PR to the IBKR branch, merge only that branch.
3. Re-read service identity/branch/start/auto-deploy and previous Live commit;
   manually deploy the existing probe. Verify exact Live SHA, startup receipt,
   external `/health`, and anonymous 403 for `/status` and `/results`.
4. At `https://vixale-ibkr-auth-probe.onrender.com/`, owner enters the existing
   probe secret and completes official IBKR consent. Never put secrets in chat.
5. Run the AAPL/ES sample, inspect `/results` or authenticated `/status`, then
   run the 518-member measurement and verify renewal. Results are private/no-store.
6. Treat `MEASURED` as completion of requests only. Review every data gate.
   Closed-market, frozen or incomplete quotes do not certify real-time acceptance.
   Record Render-origin evidence separately from ChatGPT connector experiments.

Initial local focused tests pass; full CI, staging rollout and authenticated
Render data evidence must be recorded in the release report. No market coverage
percentage, successful independent data retrieval or Engine-ready claim is implied
by this ADR. Production services and financial records must remain unchanged.

## December 6 staging evidence and diagnostic follow-up

PR #452 merged only into the IBKR branch. Commit
`5f1344c3f01daf98f41628a3f5fe8496231ae965`, Render deploy
`dep-dcb1597lk1mc73bu12lg`, reached Live at 20:58 ET. External health returned
the exact SHA; anonymous status/results returned 403 with no-store. Exact-head
CI run 47702360591 passed 569 tests with zero skips, plus five constrained-memory
tests. Website/observer/writer deployment identities remained unchanged.

After interactive authorization, the independent Render MCP handshake and
discovery succeeded for all six allowlisted methods. The AAPL/ES sample at
21:02:34 ET took 4,585 ms and returned tool errors on both contract searches.
Its five transport requests had zero retries or HTTP 429s. Live manual refresh
succeeded at 21:02:53 ET and reported expiry 21:12:53 ET.

The universe run at 21:03:03 ET stopped at 21:05:06 ET after 122,902 ms:
100/518 identities attempted, 99 tool errors, then HTTP 401 on CLX; zero verified
identities/history/minutes/quotes, 418 unattempted. Transport lifetime counters
(including the prior sample) were 109 requests, two retries and zero HTTP 429s.
There is no evidence establishing the rate-limit ceiling, historical volume
semantics, quote freshness, or Render-origin futures/options data. AAPL search
through the separate ChatGPT connector succeeded during the investigation; that
does not establish independent Render access. That comparison reauthenticated
the ChatGPT connector. IBKR's official connection FAQ states that authorizing a
new AI platform disconnects the prior platform for the same account. This is a
likely explanation for the later HTTP 401, not proof of token-expiry malfunction,
and does not explain the preceding tool errors. Do not use/reconnect the ChatGPT
IBKR connector during subsequent Render acceptance, and do not broaden scope.
Reference: [IBKR connection FAQ](https://www.interactivebrokers.co.uk/support/faq/content/connecting-ibkr-account-ai-platform-1437187133).

The follow-up adds per-method attempt/success/failure counts with fixed local
error indicators and a small HTTP-status allowlist. Raw error messages, arbitrary
provider object keys and credentials never enter reports. These indicators are
diagnostic clues, not authoritative provider error classifications. HTTP 401
clears the token manager and cancels collection, even before announced expiry.
The UI offers reauthorization; an interrupted universe becomes BLOCKED with
explicit missing/unattempted counts and per-run transport deltas. Automatic
timer renewal remains unverified in a sustained independent session.

AAPL's explicitly owner-pinned contract 265598 is tested separately for daily,
minute and quote data if search is unavailable; a contradictory resolved identity
blocks those probes. These isolated gates prevent one failure from concealing
the other method results. Shadow comparison still requires validated daily data.
Further staging deployment and authorization are needed to diagnose and retest;
these changes do not establish successful market-data acceptance.

## Exclusive-session schema follow-up

PR #453 deployed `15b1fa55ff39d06ba66fe803b5afd5872f95a9ad` as
`dep-dcb1bgd9el5s73b3ri30`, Live December 6 at 21:11:33 ET. Exact-head CI
passed 573 tests plus five constrained-memory tests, zero failures/skips. Health
confirmed the exact SHA; startup and anonymous 403/no-store gates passed.

After fresh authorization, no ChatGPT IBKR calls were made. The 21:13:53 ET
sample completed in 4,916 ms: both contract searches succeeded, AAPL matched
265598, but history, snapshot and futures lookup stopped locally with
IBKR_SCHEMA_UNSUPPORTED. Five HTTP requests, zero retries or HTTP 429s. This
establishes independent Render contract retrieval, not OHLCV/quote acceptance.

The compatibility change validates numeric formats int32, int64, float and
double. Integer IDs must remain exact safe JSON numbers; int32 range and finite
float/double values are enforced. Unknown formats and validation rules still
fail closed. Fixed-vocabulary schema profiles report supported numeric formats,
presence of patterns/unsupported references/rules, and known unsupported standard
keyword names. No arbitrary schema keys, descriptions, examples or values are
published. Method failure accounting now includes local schema validation.
Numeric formats are a plausible cause, not a verified interpretation of the
live schema; the next authenticated run must confirm the profile and result.
Reference: [OpenAPI int64 format registry](https://spec.openapis.org/registry/format/int64).

On December 7, the retained log showed the exclusive universe collection
finished MEASURED at `2026-12-07T02:24:35.599Z`, approximately 592 seconds after
its start. MEASURED does not mean data passed. The last captured intermediate
report had 112 attempts, 63 verified identities and zero history/minute/quote
passes; failures included local schema rejection, contract mismatch and tool
errors. Idle wake then returned FORBIDDEN: the process's authorization and full
report were lost. Final coverage counts and automatic renewal count cannot be
recovered from that earlier status-only completion log and remain unverified.

The follow-up emits `IBKR_MARKET_DATA_RECEIPT` with only fixed-vocabulary gate
statuses, validated timestamps, nonnegative integer counts/duration, transport
counters and renewal state/count. No credentials, provider error text, contract
identifiers, per-symbol rows, market prices or volumes are logged. This preserves
an aggregate operational receipt through ordinary Render log retention without
persisting tokens or provisioning storage. Full private reports still need to
be captured while the process and owner session are alive.

## December 7 independent-data evidence and remaining gates

PR #454's deployed numeric-schema support is verified against live profiles:
all six allowlisted methods succeeded in the Render-only sample. AAPL supplied
210 completed daily sessions and 390 minute bars, ES futures quotes succeeded,
and eight daily options supplied valid spreads, finite Greeks and valid IV.
See [the dated acceptance report](releases/IBKR_MARKET_DATA_STAGING_ACCEPTANCE.md)
for exact commit, deployment, test counts, hashes and timestamps.

This does not establish full acceptance. Google close parity accompanies a
71.1254% maximum relative volume difference; MCP volume semantics still need
authoritative evidence. Yahoo was unavailable. Seven of eight option LAST
timestamps were stale, and separate bid/ask/Greeks freshness was not supplied.
The full-universe run has only partial captured counters and no completion
receipt before a later service wakeup. Automatic timer renewal remains
live-unverified. A completion-only receipt cannot recover a killed in-flight
run. Memory-only credentials and full reports remain intentionally ephemeral;
do not infer successful continuation from deployment Live status or add storage,
paid capacity or keepalive infrastructure without the appropriate authorization.

## Reauthorization scope rejection — December 7, 18:27 ET

The fresh authorization-code exchange returned a response rejected locally as
`UNEXPECTED_TOKEN_SCOPE`; no owner session or market-data run was created. The
earlier logger deliberately omitted raw scope values, so its precise contents
are unknown. Public authorization-server/resource metadata still advertises
`mcp.read`. Advertised additional scopes are not granted authorization to use
them. The general IBKR Web API client-credentials documentation describes a
different flow and does not establish this MCP response's scope semantics.

Keep validation unchanged: when the response supplies `scope`, it must be exactly
`mcp.read`; absence keeps the existing requested-scope behavior. Null, arrays,
extra whitespace, duplicate names, identity scopes, write/order scopes and
unknown names remain rejected. Explicitly repeat the fixed requested scope in
both token grant requests. This is a conservative request constraint, not a
verified server-side fix or an expansion of consent.

On scope rejection only, emit `IBKR_TOKEN_SCOPE_REJECTED` with fixed format and
boolean categories for exact/read/write/order/identity/offline/unknown presence
and oversized strings. Bound inspection to 4096 characters, never serialize raw
scope values, token bodies, arbitrary keys or callback parameters. Tokens still
remain memory-only and a rejected response is never installed. Tests cover
credential-safe diagnostics, unchanged rejection behavior, explicit requested
scope on both grants, no owner session after rejection and successful fresh
authorization afterward. Live retest requires new owner authorization; do not
retry a consumed code or bypass the scope gate.

## Active-run observation — December 7, 22:22 ET

The scope follow-up successfully authorized an independent Render session with
a refresh token at approximately 18:37 ET; no broader response scope was accepted.
The next universe run started `2026-12-07T23:37:52.882Z`. The monitoring turn was
interrupted when tool approval review hit a usage limit. At 22:22 ET, Render's
wakeup screen and startup at `2026-12-08T03:22:23.779342027Z` established a new
process; there was no completion receipt. Full counts and renewal cannot be
inferred. The exact shutdown time is unknown.

[Render's free-service documentation](https://render.com/docs/free) specifies
idle shutdown after 15 minutes without inbound traffic, and possible restarts
at any time. An outgoing broker collection is not incoming browser activity.
The owner-authorized staging results page now sends `Refresh: 30; url=/results`
only to an authenticated owner while the collector is running. It stops after
completion/failure or owner-session expiry, never restarts collection, and makes
no broker call itself. Keep the page open and the computer awake. A suspended
browser or closed page still cannot guarantee completion. This is an active-run
status display; there is no independent uptime service, scheduler or paid tier.

`ibkr-collection-observer.cjs` observes an existing collection promise and emits
the existing fixed-field aggregate receipt immediately and every 60 seconds.
The timer is cleared on both resolution and rejection; logger failures do not
alter collection. Log labels distinguish `IBKR_MARKET_DATA_PROGRESS`,
`IBKR_MARKET_DATA_RECEIPT`, `IBKR_COLLECTION_FAILED` and, on graceful shutdown,
`IBKR_MARKET_DATA_INTERRUPTED`. RUNNING is now an allowed receipt status.
Progress may have null final duration/transport totals; it never implies final
coverage. A SIGTERM receipt precedes credential clearing, without containing
credentials. SIGKILL can still lose the latest interval and full report.

Tests isolate both OAuth and the MCP transport before client construction; the
HTTP test confirms running-only refresh, anonymous 403 without refresh, no
refresh after failure, and no broker calls from status reads. Observer tests
verify partial counters, renewal observations, sanitization and timer cleanup.
No token persistence, response-scope relaxation, method expansion, financial
writer, production provider or strategy change. Full live acceptance remains
pending a new supervised run after this deployment.

## December 10 share-class symbol normalization

The live pinned-universe baseline failed exact identity for BRK.B and BF.B.
The [official BRK B symbol FAQ](https://www.interactivebrokers.co.uk/support/faq/content/enter-symbol-berkshire-hathaway-class-40363782)
and [IBKR US listings](https://www.interactivebrokers.com/en/?cntry=usa&f=4587&tag=Uni)
document the provider spellings `BRK B` and `BF B`. Add only these explicit
aliases to search and identity matching. Retain canonical pinned symbols in
membership, cache keys and output. Do not generally replace punctuation or
match company names. Exact country, primary listing, STK section and one result
remain mandatory; duplicate canonical/alias rows are still ambiguous.

Fixtures verify both classes, reject class A, other punctuation, foreign/wrong
exchange/non-STK results and duplicates, and exercise all 518 collector rows
without changing membership. All 41 focused tests pass. This is a narrow
provider symbol correction; baseline coverage and live fixed-version coverage
must remain separately labeled. No new method, scope, credential persistence,
strategy rule or production provider is introduced.

## December 11 fixed coverage batches

The next full run also outlived active browser observation and received SIGTERM
at `2026-12-11T07:18:31.26075677Z`, with 347 attempts and three renewals.
Repeatedly restarting a 518-member run does not provide reliable complete
measurement under the retained free-instance/memory-only constraints.

Partition the unchanged deterministic manifest into eight nonoverlapping batches:
seven of 65 and one of 63. Owner/CSRF-protected POST `/collect/batch/1` through
`/collect/batch/8` are the only new action routes; arbitrary offsets, tickers,
contract IDs and broker methods remain unavailable. Existing smoke/full-run
routes stay compatible. Each batch runs the sample and its exact subset. A
ten-minute batch budget is checked between securities and at completion; it is
not an instantaneous cancellation of an in-flight bounded transport operation.
Crossing a completed-session boundary blocks certification for both full and
batch coverage. Missing/unattempted counts use the requested subset size.

Private reports and sanitized receipts add deployed commit, completed-session
date, manifest hash and batch index/offset/size/member hash. RUNNING snapshots
now include elapsed duration and per-run transport deltas, so interruption
diagnostics retain useful bounded progress instead of null final-only fields.
The completed receipt is still distinct from progress or SIGTERM receipts.
No token, client/session identifier, raw provider error or price enters logs.

The offline `aggregateBatchReceipts` verifier requires all eight unique MEASURED
receipts with exact planned subsets, the same commit, date and pinned membership,
complete attempt counts, consistent missing counts and valid transport/time
totals. It rejects malformed, duplicate, incomplete and mixed-context inputs.
It summarizes data failures rather than converting collection completion into
Engine readiness. No broker or network call is made by aggregation. Operators
must select receipts from the verified staging service's logs and retain the
private per-security report while it exists; a hash is not a signed attestation.

Completed measurements can therefore survive process loss within Render log
retention, without credential persistence or an always-on helper. Reauthorize
after restart and collect the missing batches for the same context. If the
deployed revision or completed-session date changes, start a new eight-batch
evidence set. Do not aggregate old partial full runs, sum duplicate retries or
claim simultaneous quote freshness across batches. All 47 focused tests pass;
full CI, exact deployment and live batch acceptance must be recorded separately.

## Rollback procedure

Stop collection/disconnect if needed; revert this narrow change through a PR into
the IBKR branch and manually redeploy that branch. Alternatively deploy the retained
known-good probe revision above through Render's reviewed rollback flow. Verify
Live SHA/startup/health again. OAuth must be completed again after either direction
of deployment. No DB, portfolio, Sheet, broker journal, production source, secret,
scope or trading rollback is required or authorized. Keep auto-deploy off.

References: [IBKR custom MCP connector](https://www.ibkrguides.com/releasenotes/connector-v1.1.5.htm),
[MCP Streamable HTTP](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports),
[Render deploy lifecycle](https://render.com/docs/deploys),
[Render health checks](https://render.com/docs/health-checks).
