# V337 – Shop layout, skill order, portal gun upgrades, daily shop prices

## Her answers (19 Dec 2026, 18:58) – recorded
- U1 yes: every third portal removes the first, like the portal game; shooting orange (or blue) again moves THAT colour. Switch allowed.
- 1a yes: 2 pairs by default, more for each new portal type. 1b yes. "1x" yes (unclear which, see D1). 1d yes (shoot a moon with its portal = big ring, higher level). 1e yes (same place 5 times).
- Skill tree: each upgrade unlocks the next, in order; later ones stronger and dearer (prices stay).
- U3 yes (E1-E31), U4 yes (shapes + colours, but fire effects unique per mythic), U8 yes, U10 yes (10a NO: Shift+1 = tool 1 on PC, Tool button in side menu on phone).
- Q1 tether: rope as long as the distance from where it was shot to the asteroid, snaps after 30 s; the asteroid also returns after 30 s normally; behaves like a bungee rope when moved.
- Q2 flight path: every launch, permanent. Q3: saved, then Add launches it. Q4: raid reward skill points + crates, 1 if won, nothing if lost. Q5: crate-only items NOT in the daily shop.
- Q6: common = 2 average days of points, rare 5, epic 7; legendary and mythic crate only (crates ~10k / 20k). Better icons with animations for legendary / mythic. "View" must work.
- Q7: expedition loot = 1-5 skill points by luck, sometimes an epic shop item, very rarely a legendary / mythic crate. Q8: replay all days, done in ~30 s. Q10: legendary / mythic things crate only, each crate special with own animation and unique features.

## Built (R337)
1. Shop layout: left rail (PC) / top tabs (phone); categories first (Asteroids, Rockets, Themes, Titles, Abilities), rarity filter inside, "Crate only" toggle (crate-only items hidden by default); small cards (148 px), wish star in the corner; title is "Shop", telescope art removed; soft 0.18-0.24 s eased entrances.
2. Legendary / mythic icons move (4 mythic and 3 legendary animation variants, picked per item, in the item colour).
3. View works: the shop closes for 10 s, the item is shown live (Day End for asteroids / rockets), bar "Back to shop".
4. Skill tree fills the whole section (PC: map takes the free space, panel on the right; phone: full width); bigger constellations.
5. Skill order: a skill can be learned only when the one before it in its branch is learned. Things bought earlier stay. Locked skills are dimmed and say what to learn first.
6. Portal gun: shooting a colour again moves that colour's oldest portal; Shift+1 equips / unequips; "Tool 1: Portal gun" button in the side menu; the small icon shows only while equipped and switches orange / blue.
7. New portal skills (portal branch, after Exit shower): Stable portals (2/3/4 pairs, kept all day), Portal chain, Mothership ring (big ring when shot on the moon or a moonlet; II meteor shower), Collapse (same place 5 times = mini black hole 8 s / 12 s, bursts at II). Each of chain / ring / collapse adds one pair.
8. Daily shop: only common / rare / epic, nothing crate-only, prices 2 / 5 / 7 x average day (last 30 days with points, floors 60 / 150 / 300; fixed fallback 180 / 650 / 1,900 with no history); Rare / Epic crates follow the average day; Legendary 10,000, Mythic 20,000.
Tests: `r337` (phone + PC), `r336` updated, `r312 r312portal r312crates r312shopx r312skills2 r312batch2 r312rocket r312theme r312tl r300 r335` all OK.

## Status
- Not tested on a real iPhone, a PC mouse, or the real cloud. Not tested: the big ring on the real moon, black hole feel (pull strength may need tuning).
- Mythic "fire effects unique per item" is NOT done: icons have 4 variants only.
- Tests run with `window.__r337off=1` (skill order off) in `_h.cjs`; `r337` turns it on.
- Not built yet (confirmed): Tether (bungee), Second rock, Cargo, Pilot, Day replay, Fusion, Raid defence + raid rewards, Expedition, Black hole skill (22), Warp travel, 19a-d, Supernova, Singularity, Orrery, Rocket garage + rocket types R1-R12, Portal gun in every section, Collection quests, Trait stones, Orbit lanes, Flight plan (hold Add + trace, saved path), Mirror, E1-E31, mythic asteroids / moonlets A1-A6, L1-L6, traits T1-T9, special crates.

## To discuss (numbered)
D1. "1x. Yes": which one did you mean, 1c Reverse flow or 1f Timed pairs?
D2. Day replay (Q8): replays a day's entries hour by hour as rockets / shooting stars over the moon, 30 s for any day, with a slider. Fine?
D3. Singularity (Q9): a one-day special. When a day reaches a very high mark (suggest 3x goal) the moon collapses into a black hole for that day; replay shows it. What mark?
D4. Raid details: how many ships per goal, how strong, what the asteroid upgrades do to them (U8 list).
D5. Mythic uniqueness: list per mythic what the fire / trail looks like and what new feature it gives. Want me to propose all 12 in one md?
D6. Special crates: what unique features should each legendary / mythic crate have (proposal needed).
D7. Expedition length and cost (30 min proposed).
D8. Parked items (U11) – still vague: slingshot-opening effects, "rocket extra", deal drawer redesign, Analytics skeletons, "last updated" text.
D9. 11 Mirror (you said Sure): built after the portal skills.
D10. Tether: where does the rope come from, can I shoot several, what does bungee pull strength depend on?
