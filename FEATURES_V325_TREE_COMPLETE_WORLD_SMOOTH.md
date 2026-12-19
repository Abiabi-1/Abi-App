# V325 - Skill tree complete, collection, walls, tier specials, catalogue, smoothness

## What was built
- **Tree: all nodes now buyable** (m2 Link lines, m4 Moonlet fling, m5 Lasso, m6 Deflector, a5 Ricochet aim, a7 Twin, p3 Cross-section, p4 Portal storm, r1 Flight paths, r2 Boost, r3 Dock, f1 Equip slots, f3 Slot unlocks, f5 Set unlocks, f6 Showcase card). Level III leftovers: r4 missiles at moonlets, r6 flag opens a portal, a6 release-fling.
- Scripts 129-135 (`hub/`): shared helper, moon extras, asteroid extras, flow extras, collection extras, world (walls, tier specials, themes, catalogue, resonances, ascension, sky marks, crate animation), smoothness round 2.
- **Walls (D8-D10), desktop only:** Day End boxes crack in 3 steps on hits (needs Shatter or Boost III), repair after 10 s, max 30 cracked at once. Idle asteroid goes home after 15 s.
- **Tier specials:** signature effect on every tier-up (TS2), T8 Eclipse (TS3), first-time ritual card (TS6), Elite / Legend ladders I-V and moon shelf in the Tiers tab (D11/D12/D17), golden sparks on launch when today has an Elite hour (D13), replay today's rockets (D19), moonlet birth / wave / farewell (D16), comet tail by streak, Fridays excluded (D18), vibration by tier and phone tilt (D23).
- **Collection:** up to 6 ability slots (f1 + f3), 3 set-bonus looks (f5), Showcase card with shimmer and PNG export plus "View card" in Analytics / Reports / Dashboard (f6, D20/D21), Rocket livery slot with 5 liveries (D14), resonances (6 pairs), Mythic ascension to level V with shards, sky marks for Legendary / Mythic items, crate opening animation, bigger catalogue (c 40 / r 31 / e 23 / l 12 / m 7 now), earn-only themes Mist and Arc, Mythic crate theme Prism, evolving theme frame by today's top tier, optional theme sounds.
- **Smoothness:** staggered entrances (max 8 rows, 30 ms), skeleton after 150 ms, draw-on hour bars once, number nudge on Day End counts, popup open timing, darker stage markers, Next / previous deal arrows and J / K on the record page, side menu hover cannot open it.
- **Windows app:** hourly JSON copy of the app's own data (no tokens) into Documents\AbiApp next to the daily backup page.

## Status
- Done and tested in the fake-cloud harness: tests `r312batch2` (new), r312, r312crates, r312portal, r312skills2, r312shopx, r312abil, r312rocket, r312pull, r312theme, r312tl all pass.
- Not exercised by a test (no moonlets exist in the test data): Link lines, Moonlet fling, Lasso, Deflector were only syntax-checked and their canvases / buttons confirmed present.
- Not tested: real iPhone, Android, PC mouse (Lasso, Alt magnet, double-click portal storm), sounds (never heard), tilt, vibration, PNG export in a real download, Windows app (never built or run), real cloud.
- Not done: the full deal drawer redesign (tabs, tiles, sticky bar, stage pill button), skeletons on Analytics, per-view "last updated" text, token migration of old CSS (only added, nothing changed). Unanswered picks (D3, D24, ideas 53-55, 59, 61, 62, 64-68, 70) were skipped.
- The rocket extras are drawn on top of the real rocket flight, not inside the orbit engine.
