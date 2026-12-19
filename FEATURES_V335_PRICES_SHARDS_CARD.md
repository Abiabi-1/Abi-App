# R335 - skill prices by place, goal shards 0.25, asteroid card fix, picks round 3

## Status
- DONE and tested (phone 390 px + PC 1366 px, test `r335`, plus `r312 r312skills2 r312batch2 r312portal r312pull r312rocket r312shopx` all OK):
  - Skill price rule: layer I = place in the branch + 1 (first skill of a branch 2, second 3, third 4 ...), layer II = 1, layer III = 2. Portal gun layer I = 10; the portal skills after it follow place + 1 (Carry-through 3, Cross-section 4 ...). Skills already learned are re-priced; if you now have fewer points than spent, free points show 0 until you respec (free).
  - Goal shards: every hour that reaches your goal gives 0.25 skill points (shown with decimals, e.g. 1.25 free). Counted from 19 Dec 2026, days off earn too, uses the goal that is set now (hours-with-entries goal; ticket-time goal hours are NOT counted yet).
  - Asteroid card: the deal-record page style made every row a column; rows are a line again: dot, name, number right beside the name.
- Lag check: with 900 days x 100 entries at 4x slower CPU, the new shard count costs ~50 ms once per 30 s (cached); long tasks while opening the shop tree and the card are the same size as on the previous build (0.4-0.9 s with this extreme data, not new). No new freeze found. Not checked on a real iPhone / PC mouse / real cloud.
- NOT BUILT: none of the new skills (Second rock, Cargo, Pilot, Day replay, Fusion, Raid defence, Expedition, Black hole, Warp travel, Gravity assist add-ons, Supernova, Singularity, Grand orrery, Rocket garage + rocket types, Portal window / portal gun in every section, Rarity market, Collection quests, Trait stones + mythic items, Orbit lanes, Tether, Gravity well, Flight plan, Home gate, 12-18, Hyperjump, Mining, Contract, Observatory, 27, 29, Zenith). Each needs its own physics + UI + tests; they are confirmed, to be built in stages.

## Correction
In round 2 her "2." answered pick 2 Second rock (merged rock separates after 3+ moon hits), not Tether. Tether stays a yes from round 1 without a detach rule.

## Confirmed in this round
- Prices and portal gun as above (portal gun layers IV and V at 3 and 4 points: content still to decide, see U1).
- 41: portal gun usable in every section; put one end in each of two sections, send a body in, the view switches to the other section and shows it coming out, play there.
- 42 Rarity market: yes. Shards 0.25 per goal reached: yes.

## Not confirmed (numbered)
U1 Portal gun layers IV and V: what should they do? (price 3 and 4 points assumed from "layers 1 2 3 4").
U2 11 Mirror (a portal that bounces bodies back instead of passing; II angled mirrors; III chain of 3): she asked "What" - needs yes/no after this explanation.
U3 Existing skills E1-E31 (V334): no answers yet.
U4 Rocket types for shop/crates: she wants as many as possible; the list (suggested 12 rockets, 6 asteroid mythics, 6 moonlet mythics) is not approved. Mythic traits per item not approved.
U5 Rarity market: how much prices move per day, sell-back percent, alert design.
U6 Flight plan (5): assumed "the path is kept for the next launch".
U7 Tether on phone: assumed hold asteroid, tap moon; swipe across the rope cuts.
U8 Raid defence (20a): how often, boss rule, reward not decided.
U9 Whether ticket-time goal hours also give 0.25 (now only entry-count goal hours do).
U10 Portal window (41 old version) is replaced by the portal-gun-in-every-section behaviour; confirm that is the same thing.
U11 Slingshot-opening effects, "rocket extra", deal drawer redesign, Analytics skeletons, "last updated" text, old picks D3, D24, 53-55, 59, 61, 62, 64-68, 70.
U12 Confirm each device loaded this version ("Update now").
