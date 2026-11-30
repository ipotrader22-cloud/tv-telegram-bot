# Engine 2 preopen recovery — November 30, 2026

Scope: isolated Engine 2 writer only. Do not deploy website main, rewrite
financial history, change sources/scoring/allocation, or synthesize late trades.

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
- Configure the same cron with `* 11-15 * * 1-5` UTC. Code admits preparation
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
