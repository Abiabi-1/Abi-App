# R439: entries reach the other device on time, "Synced" is true, and a page no longer erases newer data

## Problem
In a simulated two-device test the second device missed entries while the pill said "Synced".

## Cause (found by switching one part off at a time)
Round 149 added a guard against endless saving: a part of the data that is saved 4 times in a minute is held back for 1 to 4 minutes.
Adding or deleting a few entries quickly is also 4 saves in a minute, so normal work was held back. During the hold the pill said
"Synced". The entries were not lost: they stayed on the first device and arrived later by themselves. With the guard switched off in a
trial build, all failing runs passed.

## Second cause, found in the same test (this one could lose data)
The Day End page and the Won Deals page save their whole list from memory. If the stored list had changed meanwhile (an update from the
cloud, another section), the next save or redraw erased that change, and the erasure was then sent to the other devices. In the test one
save by a page with an older copy erased six entries. Normally the page is reloaded right after an update, so the gap is short.
Whether this ever happened with the real data is not known.

## Change (fix only)
1. Day End and Won Deals are held back only after 10 saves in a minute, and for 10 to 40 seconds. All other data keeps the old guard.
2. The pill says "Waiting to send" with the number of parts (yellow dot) while something is held back, waits for another try, or is
   unsent for 4 seconds. "Synced" means that everything was sent. Background records (run log, history) do not count.

3. Both pages check before saving whether the stored list changed since they last read it. If so, the two are combined with the same
   three-way merge that the cloud uses: additions and deletions of both sides count (`safeWrite` in both main scripts).

## Not changed
How two copies are combined, what syncs, the backups, "Fix now".

## Status
- Done: 1 and 2 in `hub/script-10-cloud-sync.js`, colours in `style-04` and `style-28`; 3 in `fDay/script-02` and `fDeals/script-02`.
- Tested with the simulated cloud: new test `r439` (10 checks, most of them fail on the previous version), `sync2`, `check`, `hourly`,
  `session`, and random two-device runs. In the finished runs no entry was missing on either device.
- 92 older tests that use the Day End or Won Deals data: 63 pass. The other 29 were compared with the previous version: 24 fail with the
  same checks there. `r161`, `r272` and `r273` come and go, `r285` passed three repeats, `r154` (leaving the shared pool) missed 2 of 12
  runs on this version and 0 of 12 on the previous one; its code was not changed.
- Tests repaired: `fuzz`, `sync2` and `check` missed the "Your cloud already has data" question when it opened late.
- Known limit, not fixed: after a browser clears its sync memory, deleted entries can come back (both versions). Nothing is lost.
- `sync` stops part way on the previous version too.
- Not tested on a real iPhone or PC, or against the real cloud.
