# R149 – sync storm on one key made the whole app lag

## Problem (live, 9 Dec 2026)
`smartText_v1` (~330 KB) was saved to the cloud about 10 times in 30 s; its cloud version passed 2,700 and kept rising ~4 per 5 s. A fresh tab sent three saves in a row with IDENTICAL content (no item, field or top-level difference). Every open copy of the app then downloaded it again, merged it and wrote it back: large uploads + parsing on every device = lag. Two older app tabs were also unresponsive (cannot be inspected from outside).
Not reproduced with simple data in the test cloud (`r149.test` base case passes), so the exact trigger on the real data is unknown.

## Change (add only)
Storm guard in `hub/script-10-cloud-sync.js`: a key that has been pushed 4 times within 60 s is held back: the next push waits 60 s, then 2 min, up to 5 min while the storm continues; it resets after 5 quiet minutes. Nothing is dropped – the newest value is sent when the hold ends. "Fix now" and leaving the app (push now) ignore the hold. Sync check shows "– slowed down because it keeps changing".

## Not changed
Merge rules, which keys sync, DEBOUNCE / PULL, R148 backoff.

## Status
- Done: storm guard (`stormHold/stormNote`, `ST.storm`) in `source/src/hub/script-10-cloud-sync.js`.
- Tested (fake cloud, `tests/node/r149.test.cjs`, 6 checks pass): a key that changes every 1.5 s is held back and Sync check says "slowed down"; "Fix now" sends the newest value at once; the base two-device case settles. `r148`, `fuzz`, `hourly` still pass.
- Honest limits: (1) the root cause on the real data is NOT found – it was not reproducible in the test cloud; this round limits the damage, it does not remove the trigger. (2) The test's write count (about 16 without the guard) is also low on the old build because the app already waits 1 s after a change, so the numbers do not prove the live storm is cut; only the "slowed down" message and Fix now are proven. (3) Copies of the app that are still on an OLDER build (open tabs, other devices) do not have the guard until they load this version ("Update now" / reload); a stuck tab cannot update itself. (4) Not tested on a real iPhone or against the real cloud.
