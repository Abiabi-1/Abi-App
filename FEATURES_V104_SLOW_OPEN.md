# Round 104 – slow opening

## Cause found
- `sw.js` fetched the whole app (3.7 MB, grown every round) from the network on **every** open (`cache: 'no-store'`), only using the saved copy when offline. So the "open instantly" copy was never used while online; opening waited for the download.
- The in-app "new version" check (every 2 min) downloads it again, also through the service worker.
- Small extra: about 60 hidden "add" buttons ran a glow animation all the time (~25 % of the idle paint work in a test run).
- Measured here (fake cloud, big data): start-up scripts take ~1.8 s and did not get slower between R101 and R103, so the delay is the download, not the code.

## Fix
- `sw.js` (v6): the page opens from the saved copy at once and refreshes the saved copy in the background (stale-while-revalidate). The version check (`no-store`) bypasses the service worker, so "A new version is ready – Update now" still appears and Update now still loads the new one from the network.
- Hidden add buttons no longer animate.
- The clean-up of old app-written lines (R103) saves without redrawing the Deals board for every line.

## Status
- Done: service worker v6 (open from saved copy, refresh in background), version check bypass, hidden add buttons stop animating, quiet clean-up save. Built and deployed.
- Tested here: with the server answering the page 4 s late, a second open took 4.8 s with the old service worker and 0.45 s with the new one (own test, local server). `r103`, `r100` still pass; `appupdate.test` passes (update bar appears, Update now loads the new version).
- Trade-off: after a new version is deployed, the first open still shows the older saved copy; the "A new version is ready – Update now" bar then appears and loads the new one (or the next open has it).
- Not verified: real phone / real network / real cloud; the first open after this update still downloads once. The start-up scripts (~1.8 s in the fake-cloud test) were not made faster.
