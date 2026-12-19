# V321 – Skill tree: Shard forge, Deal reroll, Layaway, Trophy shelf, Loadouts, Pin orbit

Newly buyable nodes:
- e4 Shard forge: Collection tab, spend crate shards on a crate-only item you do not own (Common 60 / Rare 150 / Epic 400 / Legendary 1,000 / Mythic 2,500; level II -20 %, III -40 %).
- e5 Deal reroll: Looks tab, 1 / 2 / 3 rerolls of the weekly deal per week.
- e6 Layaway: "Hold price" button on unowned items; keeps today's price 3 / 7 / 14 days (max 3 holds at a time).
- f2 Trophy shelf: Collection tab shows your 3 / 6 / 9 rarest items.
- f4 Loadouts: 2 / 4 / 6 saved sets of what you wear; Save now / Wear.
- m1 Pin orbit: the first moonlet / first three / all cannot be knocked or dragged off their orbit (`script-115`, level read once a second).
Files: `hub/script-124-r312-shopx.js` (`hubR312x`), edits in script-115/116/117/119, style-67. Test `r312shopx`.

## Status
- Done and tested (fake cloud, 1366 px): reroll, hold, forge, loadout, panels; old asteroid test r273 passes unchanged (a slower first version of the pin hook broke it; fixed).
- Pin orbit: written, level 0 proven harmless by r273; NOT tested with the node bought and real moonlets, no visual marker on a pinned moonlet.
- Not tested on a real iPhone / PC mouse / the real cloud.
- Still planned: a5-a7, r1-r6, m2-m6, p3, p4, e-nodes none left, f1, f3, f5, f6.
