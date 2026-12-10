# R196 - Less idle work on the phone (moon) + shared pool check

Owner (11 Dec 2026): make sure everything is in the shared pool and works; the mobile app is not loading / stuck in Analytics.

## Shared pool
Checked on the real account: `hubPool.sync()` ok, pool holds 3,196 names with links and stages, including the 98 new Waiting on Contact deals. Nothing to change.

## Phone freeze
Reproduced only as "busy while idle": a phone-size test with 3,200 deals and a 6x slowed CPU on Analytics kept the main thread busy about 80 % of the time. The moon redraw ran every second even where the moon is hidden (phone shell hides the hub moon; the Day End moon runs while that page is hidden).
Fix (only skips invisible work, nothing visible changes): `hub/script-29-moon.js` tick returns when the moon has no box; `fDay/script-12-moon.js` tick returns when its canvas has no box.

## Status
Done and tested (headless): r171, r191, r192, r194, r168: 0 fails. Idle moon cost gone in the profile.
NOT reproduced: an actual freeze or a stuck load; on the real account Analytics opens in 0.3 s and is quiet when idle on desktop. Other background timers (class-toggle observers) still use CPU on a slowed phone; not changed (rule: only add/fix, risk).
Possible other cause, not verifiable from here: the phone holding an older cached copy after the last deploy (each deploy changes the script file names). Fix on the phone: close the app completely and reopen; if the "Update now" bar shows, tap it. Data is in the cloud, nothing is lost by this.
Not tested on a real iPhone.
