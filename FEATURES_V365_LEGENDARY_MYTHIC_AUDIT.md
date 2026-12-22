# R365 - Legendary / Mythic full audit

## Status
- DONE + TESTED (test `r365`, fake cloud only): all 26 staged Legendary/Mythic items are crate items; every stage paints in normal and reaction mode (lit pixels, no page errors); every item has a tier language in `hubR354`.
- DONE + CHECKED (one-off script): 4000 Mythic crate opens reached all 40 Legendary + Mythic items (none unreachable); equipping each item in its slot (asteroid, moonlet, rocket, portal, ability) with stages unlocked ran with 0 page errors.
- CORRECTION + DONE: moonlets already got tier accents (R354 `A.paint`); the new Legendary/Mythic rockets and portals skipped them because R356 wrapped flame/portal later. `hub/script-162-r365-tier-parts.js` (`hubR365`, id `hubR365t`) adds T3+ engine glow/pods/ring (rockets) and T1+ rim sparks/ring/glow/outline (portals) in each item's own colours. Checked: all 13 rocket/portal items draw more at T8 than T0, 0 errors; tests r365 r354 r356 r349 OK. Real in-app flight not watched.
- NOT DONE: the three R343 mythics (Pulsar, Seed moonlet, Mirror gate) are not staged.
- NOT DONE: brief items 35-200 art details not checked one by one.
- NOT TESTED on a real iPhone / PC mouse; sounds never heard; new rockets in real flight not watched.

## Round 2 (22 Dec, later)
- DONE + TESTED: Pulsar, Seed moonlet, Mirror gate now have 3 stages each (`hub/script-163-r365-mythic-stages.js`, `hubR365m`; stage runtime in `script-139`: Pulsar extra ring at stage 2, Seed branch longer). Unlock = entries while equipped like all L/M items. Tests r365 r356 r351l r349 r337 r343 OK. Mirror gate stage art checked by code only (stage 1 pixel count equal at stage 1 by design).
- STILL NOT BUILT: engine-level skill choices (routes, dock direction, storm focus, chain order); brief items 35-200 art detail; real-device checks.

## Round 3 - item detail layer (first batch)
- DONE + TESTED (draws, 0 errors; r365 r356 r351l r349 r354 OK): `hub/script-164-r365-item-details.js` (`hubR365d`, id `hubR365dt`) adds ONE extra detail to 26 looks, drawn over the existing painters (card, showroom, app): Solar rotating shutter shadows (99), Abyssal blue channels (100), World thin atmosphere (163), Void rim pulse + curving streaks (165/166), Sentinel drifting ice (156), Foundry sparks (105), Forge cooling rim (122, steady), Titan travelling light (176), Prism distinct colour fragments (125/178), Halo coloured light (160), Clockwork inner crater (154), Observatory windows (117), Garden orbiting crystal (184), Crown jewel (185), Harrier wing-tip lights (101), Starbreaker lit chamber (158), Phoenix tip sparks (159), Sovereign engine-ring lights (168), Weaver wing-tip points (180), Eclipse hull shadow (182), Ashen ash (161), Frost thick rim (162), Gilded inner rim (103), Infinite Observatory distant eclipse (171), Cosmos edge fragments (135), Timekeeper hands (137).
- These are simple overlays, not the full per-part animations the brief describes (articulated wings, sequenced impact waves, joints, etc.).
- STILL NOT BUILT: the remaining ~140 of the 200 brief items, mostly per-part animation sequences; engine-level skill choices; real-device checks.

## Round 4 - item motion layer (second batch)
- DONE + TESTED (draws, reactions change the picture where the painter passes react/rx, 0 errors; r365 r356 r351l r349 r343 OK): `hub/script-165-r365-item-motion.js` (`hubR365e`, id `hubR365et`), 24 looks: Solar lit shutter edge (35), Abyssal spire channels light in sequence from the contact side (38), Foundry plates at different speeds (45), World day/night band + moon trail (111/112), Void impact contraction ring (56), Titan breathing plates (66/123), Prism shards form/return with impact (68/114), Forge joint arms + cooling rim (63/121/122), Halo sequential crystals (48), Clockwork ring markings (102), Observatory turning lens + satellites (59/170), Garden branches open base to tip with light (73/132), Crown stable points + lit lines (75/133), Weaver points then lines (69/127), Harrier wing lights outward (39/101), Starbreaker fins light in sequence (106/158), Eclipse sphere with rim light (71/129), Sovereign floating parts (57), Gilded wave round the frame (43), Ashen seams from crossing (49), Frost sparkles (50), Infinite Observatory depth starfield + entry/exit light (61/62/172), Cosmos edge fragments by direction (136), Timekeeper markers (79/80).
- These are overlays, simplified: no true articulated joints, no exact exit-direction physics, sounds not retimed.
- STILL NOT BUILT: engine-level skill choices (routes, dock direction, storm focus, chain order); exact per-part animation of remaining items (e.g. Phoenix feather fins 47, Starbreaker nose layers 46, Titan curled-form silhouette 65, Broken Crown curved paths 76, Eclipse reverse closing 72); sound retiming 146; real-device checks.

## Round 5 (R366): exact per-part animations
`hub/script-166-r366-exact-parts.js` (`hubR366`, script id `hubR366t`), drawn on top of the existing painters, stage read from `hubR351l.cur`:
- Ember Phoenix: each feather is its own curved blade, opens in sequence from the root, glowing tip.
- Starbreaker: three nose plates slide apart one after another, then lock back (stage 2+).
- Eclipse Vessel: seams open nose to tail and close again in reverse order, tail first (stage 3+).
- Sleeping Titan: five to six plates curl as a spiral round the core; impact lifts and widens them.
- Broken Crown: five points travel curved figure-eight paths with trails; on impact they snap into a crown and light bottom to top.
Status: done; tests r365 r356 r351l r349 pass, all five draw with 0 page errors. Not done / not tested: watched live in the app, a real iPhone or PC mouse; the Eclipse and Starbreaker overlays only show at stage 3 / 2 and above (not visually checked per stage); sound retiming and engine-level skill choices still not built.
