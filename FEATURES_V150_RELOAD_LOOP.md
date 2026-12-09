# R150 – page keeps refreshing and gets stuck

## Problem (live, 9 Dec 2026)
The app reloads again and again. In the cloud `hub_auto2_v1` (Smart rules) changes every ~12 s from another copy of the app. On this device that key is not a "live" key, so applying it means a FULL PAGE RELOAD (`maybeApply` → `cloudReload`), allowed 3 times a minute and, after the limit, only a 20 s wait – so the loop never ends and every reload re-runs the heavy start-up ("stuck").
It appeared after R148: before it, keys past the cloud's 1000-row cap (this one included) were never pulled, so nothing was applied.
Smart rules (`hub/script-56-auto2.js`) keep their state in memory and never re-read it when the key changes, so a plain in-place apply would let the old memory overwrite the new data.

## Changes (add only)
1. `script-56-auto2.js`: a `storage` listener re-reads the rules when their key changes (also fires from other tabs and from the cloud apply via `notifyHub`).
2. `script-10-cloud-sync.js`: `hub_auto2_v1` is added to `LIVE` (applied in place, no reload).
3. `cloudReload`: after the 3-per-minute limit the wait grows (20 s, 40 s, 80 s … max 5 min) instead of staying at 20 s; it resets after a quiet minute.

## Not changed
Which keys sync, merge rules, R148/R149 behaviour, every other key's way of applying.

## Status
- Done: the three changes (`script-56-auto2.js` storage listener, `hub_auto2_v1` in `LIVE`, growing wait in `cloudReload`).
- Tested (fake cloud, `tests/node/r150.test.cjs`): another copy changing the Smart rules every 3 s for 60 s. The previous build reloads the page again and again (3 reloads recorded in the minute); this build does not reload during the storm and has the newest rules afterwards. `r148`, `r149`, `fuzz`, `hourly` still pass.
- Not verified: that Smart rules were the ONLY key behind the live reload loop (a measured 12 s sample showed `hub_auto2_v1` and `smartText_v1` changing; `smartText_v1` is already applied in place). Any other key that keeps changing from another copy would still reload this copy, now at a growing wait (20 s up to 5 min) instead of 3 times a minute.
- Not fixed: why another copy keeps changing `hub_auto2_v1` / `smartText_v1`; old-build copies (stuck tabs, other devices) still storm until they load this version. Not tested on a real iPhone or against the real cloud.
