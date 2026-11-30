# Round 102 – no double quick-note bar, one Won number, tidier achievements

## 1. Quick note bar never doubles
- Day End (every task form + Quick Add): the chip bar is now looked up through the **whole form**, not only the notes box's parent. Adding a quick note replaces that one bar; if a second plain bar ever exists it is removed. (`fDay/script-17-copy-emails.js`)
- Won Deals + hub record note box: same rule for the `.q39-wrap` bar – one per notes box, wherever it sits. (`hub/script-64-qn39.js`, `fDeals/script-17-qn39.js`)
- Note: I could not reproduce the double bar with a scripted "+" click on the current build, so this is a defensive fix for the likely cause (a bar living outside the notes box's parent). Needs the owner's check on the real device.

## 2. Won number = Won Deals page, everywhere
- `hubLib.won()` now returns exactly the rows the Won Deals page lists (rows with a deal name; a row with no valid day takes the day of its saved time, like the page). Date ranges therefore no longer drop such rows.
- Lost/Dashboard "won" no longer falls back to Day End tasks when the Won Deals list is empty – always the page list.
- Analytics funnel, goals, patterns, weekly/recap, Today, rings, achievements all already read `hubLib.won`, so they follow.

## 3. Achievements organised
- Summary tiles (unlocked, times earned, groups complete), "Next up" (closest 3 locked), sections per group with `x / y unlocked` bar, collapsible; Earned/Locked and group filters kept; ×N counts kept.

## Status
- Done: all three parts above, built and deployed.
- Tested (fake cloud, PC + phone width): `r102.test` ALL OK (won list = page rule incl. rows without a day and with a date range; achievements grouped, collapsible, no overflow; one bar after adding a quick note in Day End Quick Add (also with the notes box wrapped) and in Won Deals Quick Add). `r100`, `r101`, `r88`, `r99`, `r83` still pass.
- Not done / not verified: the owner's double bar was **not reproduced** with a scripted click, so the fix is defensive; please tell me if it still appears. `sync.test` crashes at line 71 in this container on the previous build too (unchanged by this round; not investigated). Not tested on a real iPhone or against the real cloud.
