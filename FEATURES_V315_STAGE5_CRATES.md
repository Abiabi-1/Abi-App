# V315 - Stage 5: crates (core)

## Built
- Shop tab "Crates": Common / Rare / Epic / Legendary / Mythic crates, opening card with rarity glow, shards for duplicates (5 / 15 / 40 / 100 / 250), pity (Legendary at least every 40 opens, Mythic every 150, not on Common crates), Common crate buyable for 300 points, free Common crate every week, weekly entry rewards (200 Rare, 400 Epic, 600 Legendary, 1,000 Mythic crate, once each per week, from the R300 week card).
- Odds (my reading of your list): Common crate 78/17/4/0.9/0.1; Rare crate 40/40/15/5 (Common/Rare/Epic/Legendary); Epic crate 30 Rare / 50 Epic / 17 Legendary / 3 Mythic; Legendary crate 55 Epic / 42 Legendary / 3 Mythic; Mythic crate 40 / 45 / 15 (Epic / Legendary / Mythic).
- 25 crate-only items that WORK today: asteroid looks (incl. a colour-cycling Mythic Prism rock) and titles. `hub/script-119-r312-crates.js`, key `hub_r312_pc2` (synced, LIVE).

## Status
- Tested in the harness (odds over 2,000 opens, pity, buy, open, weekly grant). Not tested on a real device.
- NOT done: the ~110 items target, ability items (stage 6), crate opening animation beyond a pop-in, sky marks, ascension, shard forge, crate luck skill.
