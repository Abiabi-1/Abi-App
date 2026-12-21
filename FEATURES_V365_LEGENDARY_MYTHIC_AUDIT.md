# R365 - Legendary / Mythic full audit

## Status
- DONE + TESTED (test `r365`, fake cloud only): all 26 staged Legendary/Mythic items are crate items; every stage paints in normal and reaction mode (lit pixels, no page errors); every item has a tier language in `hubR354`.
- DONE + CHECKED (one-off script): 4000 Mythic crate opens reached all 40 Legendary + Mythic items (none unreachable); equipping each item in its slot (asteroid, moonlet, rocket, portal, ability) with stages unlocked ran with 0 page errors.
- CORRECTION + DONE: moonlets already got tier accents (R354 `A.paint`); the new Legendary/Mythic rockets and portals skipped them because R356 wrapped flame/portal later. `hub/script-162-r365-tier-parts.js` (`hubR365`, id `hubR365t`) adds T3+ engine glow/pods/ring (rockets) and T1+ rim sparks/ring/glow/outline (portals) in each item's own colours. Checked: all 13 rocket/portal items draw more at T8 than T0, 0 errors; tests r365 r354 r356 r349 OK. Real in-app flight not watched.
- NOT DONE: the three R343 mythics (Pulsar, Seed moonlet, Mirror gate) are not staged.
- NOT DONE: brief items 35-200 art details not checked one by one.
- NOT TESTED on a real iPhone / PC mouse; sounds never heard; new rockets in real flight not watched.
