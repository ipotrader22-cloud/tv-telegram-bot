# IBKR staging review - December 31, 2026

**Disposition: keep Google primary. No new run is armed.** The proposed
January 4 checklist requires separate authorization and a future dated plan.

## Evidence and limits

The retained December 22 cloud report from VIXALE IBKR alerts and results
summarized Render receipts on [PR 469](https://github.com/ipotrader22-cloud/tv-telegram-bot/pull/469),
commit `70228a3f1803c38a0739e7e519f9fdeade243234`. A December 31 read-only
review could retrieve Render application logs from December 24 onward.
The earlier results below are report-level evidence. Raw December 22 payloads
and individual missing symbols were unavailable for this review.

All 54 slots and separate audit 54 ran. The eight native batches covered
December 21, took 44m55s processing time across 75m16s and recorded 2,148
requests with zero retries, rate limits or session resets. Alternative
history checks followed the native receipts. Do not use those transport
totals to claim a provider rate limit or total recovery cost.

| December 22 daily cohort | Securities |
| --- | ---: |
| Native pass | 325 |
| Close outside high-low range in separate audit | 185 |
| Contract identity blocked | 5 |
| Missing session | 1 |
| Shorter than 200 bars | 1 |
| Other error | 1 |
| Total | 518 |

Native shortfall was 193. The 185 OHLCV failures were eligible for an
independent alternative. Hourly reconstruction returned zero passes from
149 requests. Google validated 175 complete series. This left 10 eligible
failures plus 8 outside recovery, so combined coverage was 500/518. The
audit and batch counts agree in aggregate. Membership of each failure set
cannot be compared from counts alone.

The magnitude histogram recorded 119 over a cent and 67 up to a cent. Its
186 responses are not a mutually exclusive breakdown of the 185 first
close failures. It scans open and close against the range across the entire
response, even when another validation fails first. It cannot distinguish
adjustment conventions, source defects or which bar caused the difference.
The new close profile distinguishes repeated and one-sided anomalies and
surplus bars without rounding, clipping or dropping observations. Keep
provider volume semantics and corporate action treatment unverified.

The batch also reported 513 verified identities, 512 minute passes, 513
complete quotes and 73 fresh premarket quotes. During regular hours 40
basket checks produced 560 IBKR, 37 Google and 3 missing observations.
Slots 19, 21 and 49 recovered on their next checks. The close used 15
Google bars. Opening evidence was 10/10 and decision range matches were
13/13. The latter are not simultaneous trades. The AAPL gates passed and
ES was fresh. Only 1-6 of eight option LAST values were fresh despite
eight spreads, Greek sets and IV readings. No independent field timestamps
were established. A two-pass fallback miss and a slow restart overlap are
reproducible in mocks. Neither is proven as the cause of a December incident.

December 22 recorded 133 healthy auth pulses and renewals 73 through 151.
Render recorded an exchange HTTP 403 on December 24 at 13:32 ET. The
December 30 restart at 03:21 found an unfinished claim. A new grant was
saved at 06:02, a renewal timed out at 09:43 and authorization returned at
15:23. On December 31 the 11:57 pulse reported 170 renewals and a rotation
completed at 12:02 ET. These observations do not establish future uptime.
[Website PR 470](https://github.com/ipotrader22-cloud/tv-telegram-bot/pull/470)
restored Yahoo fallback for Google valuation. Neither the website nor the
financial writer uses this staging selector.

## Proposed Monday, January 4, 2027 checklist (ET)

- [ ] Before authorizing a run, check the maintained calendar, full close
  at 16:00, prior session December 31 and replay December 30. Confirm an
  approved dated plan, exact staging SHA, one instance, encrypted recovery,
  no writers/orders and observer Google policy. Do not replay old markers.
- [ ] 05:15 audit. Reconcile 518 outcomes. Sum closeFailures against
  CLOSE_OUTSIDE_RANGE. Separate the legacy magnitude histogram.
- [ ] 08:00-09:10 start eight unique pinned batches. Verify common commit,
  manifest and December 31 through/minuteThrough via aggregateBatchReceipts.
  Reconcile each dailyCoverage against dailyReasons, requests, recovery
  counts and budgets. Require 210 complete sessions for the history test.
  Document every unresolved name by reason count. No native credit for
  Google or hourly substitutes. Check AAPL 265598 independently.
- [ ] 09:30 and 09:31:10 verify held identities, fresh LAST, exact opening
  minute and positive volume. At 09:35, 09:50 and 10:15 verify current ES,
  two distinct daily expiries, spreads, Greeks, IV, entitlement and LAST age.
  Compare matching Google and Yahoo minutes. Mark unverified fields explicitly.
- [ ] 10:00 capture, 10:04 and 10:15 compare actual decision times and prices.
  Across 40 live selector checks through 15:57 require source counts to sum
  to requests. Report missingReasons and all exceptions. No stale LAST over
  60s, Google bars over five minutes, cross-session carries or halt substitution.
- [ ] 16:02 verify the final completed minute separately. After 16:10 account
  for slots 0-53 plus audit 54, all five-minute auth pulses, renewal gaps and
  failure codes. Retain sanitized aggregate receipts before log expiry.
  A missing slot, missing quote or incomplete derivative evidence remains
  an exception. Never activate a provider from this checklist.
