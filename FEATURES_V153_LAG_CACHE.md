# R153 – less lag, use saved local data so the app does not re-load every time

## Request (9 Dec 2026)
"Fix the lagginess and allow the local storage to be used as well so that it won't have to load every time."

## Plan
1. Measure what still costs time (a) at every open, (b) while the app sits open (repeating work).
2. Use what is already saved on the device: skip the network "new version?" wait at open when it was checked a few minutes ago; keep everything else (data, scripts, sync memory) from local storage / cache.
3. Remove the repeating work found in 1(b) (add / fix only).

## Findings
- Scripts (24 hashed files), the page and all saved data are already kept on the device (service worker cache + local storage / IndexedDB); the sync asks the cloud only for version numbers at open, not the data. So these were NOT re-downloaded every time.
- What did wait on the network at EVERY open: the "is there a newer version?" check (a no-store fetch of the page, up to 1.5 s, longer on a weak connection). The moon screen could not lift until it answered.
- Idle test (test browser, 20 s after start, 1x CPU): 630 ms total work, one 183 ms stretch (the text-learning pass at 20 s). No repeating heavy work was found there. The real-phone lag the owner saw earlier came from the sync loops (R148-R150) and the start-up blocks (R152), already fixed.
- Not reproducible here: lag that depends on the real cloud, a real iPhone, or very large real data.

## Changes
- `tools/build.py` opening script: the time of the last successful version check is saved on the device (`r153_chk`, not synced). Within 10 minutes of it the open skips the wait and lifts as soon as the app has started. After 10 minutes it checks as before. The update bar (checks 8 s after open and every 10 min) still tells her about a new version, so nothing is missed.
- Test `r153.test`.

## Status
Done and tested (test browser, fake cloud): r153 (6 checks), r152, appupdate (3 checks) pass.
Not done: the single start block in `go()` (~1.2 s at 4x CPU) is unchanged; first open after a deploy still downloads the new scripts; the first open of a new version can still show the old copy until "Update now".
Not tested on a real iPhone or against the real cloud.
