# December 1 historical-proof recovery — owner-approved scope

## Implemented and accepted

The five approved bars were imported idempotently with their actual IBKR
provenance. The real December 1 preparation saved at 08:18 ET includes the
archive and passes stored-predecessor, source, research and universe validation.
Financial/state/email-journal row versions remained unchanged by recovery.
Current acceptance evidence is in the [incident record](ENGINE2_PREOPEN_RECOVERY_20261130.md)
and [receipt](releases/ENGINE2_PREOPEN_RECOVERY_ACCEPTANCE_20261201.json).
The original scope/implementation proposal below is retained as the dated
authorization and validation design, not a pending approval request.

The owner explicitly approved this five-bar backfill on December 1. The narrow
implementation and verification are now authorized. Rollout/import/preflight
receipts belong in the incident record; approval alone is not an acceptance
claim. No order or order instruction was created. IBKR evidence retains its
actual provider identity throughout the historical-proof path.

## Verified problem

The working cron's December 1 read-only preflight, run
`crn-dbdknsl9fdbs73bfloi0-1796113515`, reached PostgreSQL and passed current daily
coverage: 532 required symbols, 527 with sufficient history, five existing
unscored exclusions. It then blocked in CARRIED_HISTORY with
`STAGING_CARRIED_MINUTE_EVIDENCE_INCOMPLETE`. The prior clean session is November
27 and contains ten held model lots.

An internal Render shell audit used explicit PostgreSQL READ ONLY transactions,
verified the exact database identity, and found zero December 1 preparations,
zero December 1 decisions, 16 total clean runs and 123 total events. Its per-lot
audit called the existing carriedCoverage implementation against the actual
stored lots, entry times and scan watermarks:

| Model ticker | Google-only historical result | Verified IBKR US stock contract |
|---|---|---|
| WEC | PASS | Not needed |
| CAH | GOOGLE_HISTORICAL_OPEN_MISSING | 5407 |
| COST | PASS | Not needed |
| AEE | PASS | Not needed |
| BDX | GOOGLE_HISTORICAL_OPEN_MISSING | 4886 |
| CHD | GOOGLE_HISTORICAL_OPEN_MISSING | 5651 |
| DLTR | PASS | Not needed |
| AZO | GOOGLE_MINUTE_COVERAGE_GAP | 4750 |
| BRO | PASS | Not needed |
| MRSH | GOOGLE_MINUTE_COVERAGE_GAP | 9705 |

Google daily responses for CAH, BDX, CHD, AZO and MRSH omit November 27 while
including November 30. Both existing RPC methods and short request ranges
retained the omission in the sampled CAH/BDX/CHD/MRSH comparison. Their November
27 minute histories also have gaps; these cannot certify an untouched target.
The omission therefore survives publication of the latest completed daily bar.

## Available replacement evidence

Read-only IBKR connector calls resolved the exact US stock identities above and
retrieved ONE_WEEK / ONE_DAY / STK history with outside_rth=false. Every response
included November 25, November 27 and November 30. Array lengths, finite numeric
OHLCV, OHLC ordering, positive prices and nonnegative volume were checked. No
broker-account positions, balances, credentials or order endpoints were used.

For each affected lot, IBKR's November 27 daily high was below its original
entry times 1.10. For CAH/BDX/CHD, which were already held at that session's
opening, its reported OPEN was above the opening-stop threshold of original
entry times 0.95. AZO and MRSH entered after the opening; an opening stop must
not be inferred for them. These are source-audit observations, not engine
acceptance, financial events or execution/fill claims. Actual market-data
payloads remain private and are not published in this repository.

## Exact approved scope

Authorize a one-time, immutable IBKR historical DAILY evidence backfill for
November 27 only, limited to CAH, BDX, CHD, AZO and MRSH, for the carried-lot
historical-proof path. Keep Google as the existing research/current-quote source
and preserve every entry, exit, score, sizing, deadline and publication rule.

This requires explicit approval because the deployed historical-proof contract
currently certifies Google evidence only. The prior recovery rollout approval
did not activate IBKR as an engine source. Reading IBKR data through ChatGPT does
not establish autonomous authentication from Render.

## Proposed implementation and acceptance

1. Implement on a fresh isolated Engine 2 feature branch. Add an explicit
   versioned historical-proof policy; its default remains the existing Google
   contract. Preserve provider identity throughout normalization and validation.
   Never label an IBKR bar or composite proof GOOGLE_FINANCE_CHART_1DAY.
2. Bind the supplement to November 27, the five verified stock contracts,
   exchange/symbol identity, regular-session request parameters, original lot
   identity and prior-state fingerprint. Validate complete OHLCV, dates, session
   close and corporate-action/adjustment metadata. Store request/response hashes
   and observation time. A hash verifies integrity; trusted authenticated import
   and retained source-call evidence establish origin.
3. Import only those five authentic bars through an authenticated internal
   read-only-data maintenance path into an additive, separately typed evidence
   namespace under the existing advisory lock. Existing preopen_source_cache
   storage may be reused with domain-separated keys; validate the schema before
   choosing this over an additive evidence table. Never overwrite conflicting
   evidence or mutate clean_runs, clean_events, financial Sheets or the outbox.
4. Use the approved historical supplement only when a required Google historical
   proof is missing. Keep Google factor research and current decision quotes
   unchanged. A completed daily high below target may prove no touch; a positive
   high never supplies an invented trigger time. Any possible target still
   requires the existing ordered minute evidence. Opening stops remain restricted
   to lots actually held at that opening.
5. Require disposable PostgreSQL CI and regressions covering provenance/contract
   mismatch, conflicting or tampered evidence, duplicate import, foreign/future
   dates, corporate actions, malformed OHLCV, same-day entry, positive-target
   timing, fixed allocations, calendar/deadline gates and email deduplication.
   Run isolated synthetic staging first and then a read-only full real-data
   preflight against the existing ten lots. Do not run destructive tests on the
   hosted database.
6. After approval, merge/deploy only the tested narrow change and verify the
   exact runtime SHA, import receipt and unchanged financial journal counts.
   Normal preparation must still be completed within the actual allowed window
   before 09:30 ET. Decisions remain 10:00–10:05 and committed publication/email
   recovery remains bounded to 10:20. No November 30 decision is recreated.

This is a bounded historical repair with reusable immutable evidence, not an
unverified promise of a permanent native IBKR connection. A general always-on
IBKR fallback needs separate verified authentication/renewal and provider policy.
Existing bounded Google transport retries and preparation checkpoints remain.

Rollback: disable the new historical-proof policy and redeploy the preceding
compatible runtime. Retain all real financial history, outbox records and
immutable source evidence. A safely blocked preflight remains blocked if the
approved source cannot certify the required facts.
