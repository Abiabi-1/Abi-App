# V312 - MASTER SPEC (everything confirmed, staged build)

Owner order (19 Dec 2026, 01:09): go stage by stage, do not stop, implement everything noted, check the live site for lag / freezes after each deploy and fix. All confirmed picks from V301-V311 are the scope. Unanswered items (D3, D15, D24a-f, ideas 53-55, 59, 61, 62, 64-68, 70, V301/V302 non-picks) are NOT built.

## Economy (stage 1)
- Points = existing R300 totals (`__r300.points().total`: old days 10 %, new days full, Elite x2, Legend x3, +50 / +150). Days off earn. Deleting entries lowers the total (computed from history, never a stored counter).
- Balance = max(0, total - spent). `spent` = sum of the price paid for owned items (recorded in the ledger). Computed on every open, so phone and PC agree.
- Skill points = floor(total / 300) + number of tiers (T1-T8) reached for the first time. Spent skill points are stored in the tree key. Separate from the shop balance.
- Keys (all synced, counts and ids only, no names / contact data): `hub_r312_shop` {own:{id:{p,t}}, eq:{slot:id}, wish:[id], lay:{id:{p,t}}, deal:{wk,id}, seen}, `hub_r312_tree` {id:layer}, `hub_r312_tiers` {n:dayKey}, `hub_r312_crates` {n:{r:count}, shards, pity, wk}.
- Price bands: Common 120-400, Rare 450-1,200, Epic 1,500-3,500, Legendary 5,000-9,000. Mythic = crate only. Earn-only items unlock by a milestone, cannot be bought.
- Purchase undo 10 min (refund full). Weekly deal -20 % on one item (id from week number). Seasonal items by calendar window. Wishlist star with progress ring. Layaway holds a price 3 days.
- Shop replaces the Dark mode button in the TOP BAR (button stays in DOM, hidden; Dark mode moves into the shop footer and the Tools menu) and is also in the side menu.

## Shop shell (stage 1)
Overlay `#r312Shop` (Observatory look: shelves around a telescope drawn in SVG), tabs Looks / Crates / Tree / Collection, balance + skill point pills, item cards (rarity glow, lore line, Buy / Equip / Preview 10 s / Wish). Slots: asteroid, rocket, trail, moon, sky, crash, sound (crate items use 2 -> 6 ability slots, stage 5).

## Skill tree (stages 2-4)
Constellation screen. Layers I / II / III cost 1 / 2 / 3 skill points; portal gun costs 8 / 12 / 16 per layer; free respec. Branches: Asteroid (1.1-1.7), Rocket (2.1-2.6), Moon (3.1-3.6), Portals (4.1-4.5 + P1-P9), Economy (E1-E6, capped), Collection (F1-F6).

## Crates (stages 5-6)
Rarities Common / Rare / Epic / Legendary / Mythic. Odds: Common crate 78/17/4/0.9/0.1; Rare crate 40/40/15/5; Epic crate Epic/Legendary/Mythic 40/45/15 (as picked R3); weekly reward 200 / 400 / 600 / 1,000 weekly entries = Rare / Epic / Legendary / Mythic crate; Common crate buyable (300), weekly free crate, pity timer, duplicates become shards, no trading. Item counts about 40 / 30 / 22 / 12 / 6.

## Themes, tiers, desktop app (stages 7-9)
Themes: Gothic, Art Deco, Cyber, Organic, Crystal, Observatory, Minimal (shapes only, never layout, black base stays, 10 s whole-app preview, 3 evolve levels, optional sounds). Tier specials TS1-TS6 (timeline in Reports / Analytics, not the Day End copy report). Electron Windows app last.

## Rules for everything
Nothing switched off by Reduce Motion in asteroid work; Fridays are days off but still earn; privacy: only counts and ids stored; every effect honours a body / chain budget and a safety stop; phone + PC; pitch-black base; every new box class gets `r118-box`.

## Staging and status
See each stage md (V313+). This file is the reference; update the table below as stages ship.
| Stage | Content | State |
|---|---|---|
| 1 | economy core + shop shell + first looks | in progress |
| 2-4 | tree, branches, portal gun | not started |
| 5-6 | crates + items | not started |
| 7-9 | themes, tier specials, desktop app | not started |
