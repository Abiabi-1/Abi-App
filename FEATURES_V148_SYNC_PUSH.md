# R148 – keys that never reach the cloud, idle retry, clearer Sync check

## Problem (live, 8 Dec 2026)
Sync check showed 3 keys "only on this device (not sent yet)": `hub_r88_ach`, `rules_v1`, `hub_msgauto_v1`. "Sync now" / "Fix now" did not send them, and the sync loop kept cycling every ~3 s.
Cause found in `pushKey` (`hub/script-10-cloud-sync.js`): when this device has a merge-base record for the key but the cloud row is gone, the update (`version=eq.N`) matches 0 rows, `fetchRow` finds nothing, and the function ends silently. The key stays dirty for ever and is retried every cycle.

## Changes (add / fix only)
1. `pushKey`: if the save returns nothing and the cloud has no row for the key, create the row (nothing is overwritten – no row existed). If the cloud has a row, it is merged as before. Errors on one key no longer stop the other keys (offline / sign-in errors still stop the cycle).
2. Idle retry: a key whose push failed is retried with a growing wait (5 s, 10 s … max 5 min). "Fix now", leaving the app and a changed value retry at once.
3. Sync check: a key that could not be sent says why, e.g. "only on this device (not sent yet) – the cloud did not accept the save", and the row gets a `fail` field.

4. (found after the first deploy) Missing-row detection: the first live check showed the 3 keys were NOT even counted as changed, because the saved "last synced" record matched the local data. `pullAll` now marks every sync key that has local data but no cloud row (`ST.recreate`); it is sent as an insert only, so a row that appeared meanwhile is merged, never overwritten.

5. (REAL cause, found on the live site) `fetchRows` read only the first 1000 cloud rows (the server caps every request at 1000) and this account has more. The 3 keys were stored in the cloud but sat past the cap, so Sync check said "only on this device" and changes made on another device to those keys were never pulled here. `fetchRows` now reads page after page (`limit=1000&offset=…`, sorted by key; stops at a short page, max 30 pages). A save to those keys answered "already exists" (409) and a lookup by key found them, which is how this was proven.
   - Why the cloud has over 1000 rows (all keys except the hourly backups): not investigated.
   - `missingRows` (change 4) stays; it is now accurate because the list is complete.

## Not changed
Merge rules, DEBOUNCE/PULL timing, base records, SYNC_KEYS.

## Status
- Done: the three changes above, in `source/src/hub/script-10-cloud-sync.js` only.
- Tested (fake cloud, `tests/node/r148.test.cjs`, 9 checks pass (incl. 1150 filler rows with the 1000-row cap switched on in the fake cloud)): a deleted cloud row is created again; Sync check shows "same" afterwards; a key the cloud will not take says why; 20 s of idle retries use few cloud calls. On the OLD build the same test fails 4 of 7 (85 cloud calls in 20 s, key stuck) – so it reproduces the bug.
- Other tests on the new build: `hourly` and `fuzz` pass. `check` and `sync2` fail on both the old and new build in this container (same lines, "both changed" on a fresh second device) – not caused by this round, not fixed.
- Not verified: that this is the exact cause of the 3 live keys (it matches what the live check showed: no cloud row, stale base record); the live result is checked after deploy. Not tested against the real cloud or on a real iPhone.
