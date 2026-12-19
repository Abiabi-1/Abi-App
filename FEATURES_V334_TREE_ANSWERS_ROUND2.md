# R334 - Skill tree picks round 2 (NOTED ONLY, nothing built)

## Status
- Done: picks written down, existing-skill fixes numbered (E1-E31), skill points per level listed.
- Not built: no code changed, no tests run, nothing deployed this round.
- Not verified: skill point prices below read from `cost()` in `hub/script-117-r312-tree.js` and `dailyPts()` in `script-116`; not checked against live day history.

## Skill points per level (what the code does today)
- Normal skill: layer I = 4, layer II = 1, layer III = 2 (rule: layer n costs n-1, first layer 4). Total for one skill to III = 7.
- Portal gun (p1): layer I = 10, then 1, 2 (13 total).
- Layer IV would cost 3, V = 4 (only 3 layers exist today, `MAXL` = 3).
- Joint skills (planned): 6 / 2 / 3 = 11. Portal joints: 8 / 2 / 3 = 13. Capstones: 10 / 3 / 4 = 17.
- Earning: 1 point per 300 lifetime points, 1 per tier reached, plus daily: 50 entries or 5 tickets = +1; 100 entries or 8 tickets = +2 more (max +3 a day), counted from 19 Dec 2026, Fridays are days off.

## Her picks (17:47, 19 Dec 2026)
- 2 Second rock: yes, and the merged rock separates again after hitting the moon 3 or more times (CORRECTED in R335: this was first recorded wrongly as Tether).
- 4 Cargo: yes. Payloads: missile, meteor shower toward the moon, and a blast that launches all bodies away.
- 6 Pilot: yes. 7 Day replay: yes.
- 8 Fusion: yes. Launching the fused body splits it, with a different effect per layer.
- 9 Shadow zone: NO.
- 20: option (a) Raid defence. Hostile rocks AND hostile ships; destroy them with the asteroid.
- 21 Expedition: yes.
- 22 Black hole: yes. Without a white hole it collapses and bursts, bodies flying outward. With a white hole it pushes everything out and launches it everywhere.
- 24 Warp travel: yes. Place a portal, draw the rocket path any way you like.
- 19a Tether sling, 19b Well orbit, 19c Portal relay, 19d Moonlet assist: yes.
- 31 Supernova: yes. 32 Singularity: yes, lasts for that day only, you can go back to see it on that day (same as day-bound state now). 33 Grand orrery: yes.
- 39 Trick book: NO.
- 40 Rocket garage: yes. Different rocket TYPES must be in the shop and crates, also right now: make as many as possible.
- 41 Portal window: yes. She asked which sections (proposal below).
- 42 Rarity market: "?" (explained below, awaiting her answer).
- 43 Collection quests: yes. 45 Orbit lanes: yes.
- 44 Trait stones: yes. Traits for every legendary and mythical item (rockets, asteroids, moonlets, everything). Existing ones upgraded plus new features. Legendary = game changing; Mythical = own animations, own traits, whole new features.
- Still open: 11 Mirror (no answer), 2/20 variants closed, parked list in V333.

## Answers to her questions
- 41 Portal window, which sections? Proposal: Day End, Deals, Tasks, Tickets, Lost, Won Deals, Reports, Analytics, Dashboard, HR. The window shows a small live card (counts, next item) of the section behind the portal. She can limit it.
- 42 Rarity market = a market in the shop where item prices move a little each day, with a price history; II adds alerts, III lets you sell items back. Yes/no?

## Rockets and mythic items plan (pick 40 + 44)
- Today liveries only change rocket colours. Plan: rocket TYPES with different shape, flame, trail and launch/landing animation, in shop and crates.
- Mythic = unique animation + unique trait + new behaviour. Legendary = a new trait. Traits are slotted with 44.
- Awaiting her list; suggested first set: 12 rockets (3 per rarity from Rare up), 6 asteroid mythics, 6 moonlet mythics.

## Existing skills that do not fit "new feature" - numbered fixes
E1 Split II pieces keep tier fire/trail; E2 Split III swipe pieces together to merge.
E3 Multiply II copies ring the moon 5 s as a shield; E4 Multiply III a copy that hits a moonlet launches it.
E5 Shatter III shards leave craters for the day.
E6 Meteor call II draw the shower shape; E7 III chain showers along a drawn line.
E8 Ricochet aim II aim line shows each bounce target; E9 III record and replay a shot.
E10 Magnet II drop a marker that holds the asteroid; E11 III two markers = slingshot.
E12 Twin III independent second asteroid you swap to.
E13 Flight paths III replaced by pick 5 (hold Add and trace, scribble = loop).
E14 Boost III boost rings stay as gates.
E15 Wingmen II drag into your own formation; E16 III each goes to a different hour's moonlet.
E17 Missiles II choose target hours; E18 III carry a payload (links to Cargo).
E19 Pin orbit II drag to reorder pinned moonlets; E20 III save/restore layouts.
E21 Moonlet fling II boomerang that chains; Lasso overlap resolved by fling III triggering the link pulse.
E22 Portal gun II drag a portal to move it; E23 III stick a portal to a moving moonlet.
E24 Exit shower III fires toward your last tap.
E25 Crate luck II pick 1 of 3 closed crates; E26 III merge two crates into a higher rarity.
E27 Theme discount II live-preview a theme 30 s on all pages; E28 III a theme per weekday.
E29 Longer undo II also restores crate contents; E30 III undo any purchase from the week.
E31 Shard forge II choose rarity, III forge into a crate; Deal reroll II see two deals, III gift the weekly deal; Layaway II pay in parts, III held price drops 5% a day; Equip slots/Trophy shelf free-arrange rotating shelf; Loadouts II auto-switch by section, III by time of day.

## Not built / for later
Everything above. Parked: slingshot opening effects, "rocket extra", deal drawer redesign, Analytics skeletons, old unanswered picks.
