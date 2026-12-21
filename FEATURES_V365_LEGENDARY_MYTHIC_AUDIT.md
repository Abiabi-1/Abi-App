# R365 - Legendary / Mythic full audit

## Status
- DONE + TESTED (test `r365`, fake cloud only): all 26 staged Legendary/Mythic items are crate items; every stage paints in normal and reaction mode (lit pixels, no page errors); every item has a tier language in `hubR354`.
- DONE + CHECKED (one-off script): 4000 Mythic crate opens reached all 40 Legendary + Mythic items (none unreachable); equipping each item in its slot (asteroid, moonlet, rocket, portal, ability) with stages unlocked ran with 0 page errors.
- NOT DONE: tier overlays (T1-T8 parts) for moonlets, rockets and portals. The tier engine (`hubR354`, drawn from `drawTier` in script-115) only exists for asteroids, for ALL skins, not just Legendary/Mythic. The three R343 mythics (Pulsar, Seed moonlet, Mirror gate) are not staged.
- NOT DONE: brief items 35-200 art details not checked one by one.
- NOT TESTED on a real iPhone / PC mouse; sounds never heard; new rockets in real flight not watched.
