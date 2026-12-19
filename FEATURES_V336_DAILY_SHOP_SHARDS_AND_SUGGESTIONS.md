# R336 - Daily shop, ticket-hour shards, suggestions for U1 / U3 / U4 / U8 / U10, questions

## Status
- DONE and tested (phone 390 px + PC 1366 px; tests `r336`, `r335`, `r312`, `r312crates`, `r312batch2`, `r300` all OK; one `r312` run had a timing failure in "hard bounce spawns pieces" and passed on the immediate re-run, known flaky):
  - U9: an hour with a ticket (or 15+ min ticket time) is a goal hour and gives 0.25 skill points like an entry-goal hour (`gh` in `fDay/script-35`, `shardPts` in `hub/script-116`).
  - U5: new **Daily** tab in the shop (`hub/script-137-r336-daily.js`, `hubR336d`): 6 offers, same on every device for the whole shop day, new stock at 9:00 local time. Rarity per slot rolled by day: Common 38 %, Rare 30 %, Epic 20 %, Legendary 9 %, Mythic 3 %. Prices: 180 / 650 / 1,900 / 5,500 / 14,000 points. Crates for sale: Rare 900 and Epic 2,500 every day; Legendary 8,000 on about 35 % of days and Mythic 20,000 on about 10 % of days, only 1 each per day. Crates go into the normal crate inventory (`hubR312crates.give`).
- Built as I read it, please confirm (Q5): the daily offers can include crate-only items (they are bought here at a fixed price instead of opened from a crate).
- NOT built: rocket types (the shop only has rocket colours today, so "different rockets" daily means colours until rocket types exist), all new skills, U11 parked items (too vague to build: see below).
- Not tested on a real iPhone / PC / real cloud. Daily shop depends on the device clock for the 9:00 reset.

## Suggestions (numbered, for approval)

### U1 Portal gun layer IV (3 points) and V (4 points)
1a IV Stable portals: pairs never get replaced by a third placement and stay open all day; up to 3 pairs at once.
1b IV Portal chain: a body leaving pair A can be fed into pair B automatically (chain travel, up to 3 hops).
1c IV Reverse flow: bodies pushed back into the exit come out of the entrance again.
1d V Mothership portal: a big portal ring round the moon; for one lap every moonlet is pulled through and thrown out of another portal.
1e V Collapse: a portal used 5 times in a minute turns into a mini black hole (needs Black hole).
1f V Timed pairs: a pair survives the day change and comes back tomorrow.
My pick: 1a + 1b for IV, 1d + 1f for V.

### U3 Existing skills E1-E31 (V334)
Recommendation: build all E1-E31 as written, in 4 batches (asteroid E1-E12, rocket E13-E18, moon/portal E19-E24, economy/collection E25-E31). E13 is replaced by pick 5 (Flight plan). E21 overlaps Lasso: fling III triggers the link pulse instead.

### U4 Rocket types, mythic items and traits (for approval by number)
Rockets (shop, crates, daily shop; each has its own shape, flame, trail, launch and landing animation):
R1 Comet (Common, long soft tail), R2 Arrow (Common, fast straight flight), R3 Lantern (Common, warm glow, slow arc),
R4 Swallow (Rare, twin curved tails), R5 Ion (Rare, blue plasma trail), R6 Spire (Rare, gothic needle),
R7 Phoenix (Epic, feather trail, re-ignites on landing), R8 Prism (Epic, trail splits into colours), R9 Void runner (Epic, dark trail that dims stars behind it),
R10 Solar sail (Legendary, sail unfurls, auto boost ring), R11 Aurora (Legendary, curtain of light along the flight),
R12 Eclipse (Mythic, the moon dims, the rocket carries its own corona, landing = solar flare across the page).
Asteroid mythics (each changes behaviour):
A1 Singularity core (pulls moonlets inward on hit), A2 Living geode (grows crystals per hit, drops shards), A3 Comet heart (permanent fire trail that lights the section boxes it passes), A4 Twin star (two bodies orbit each other as one asteroid), A5 Chrono rock (leaves echoes that replay its path), A6 Gravity pearl (bends the path of every other body).
Moonlet mythics:
L1 Orbit crown (moonlets form a rotating crown), L2 Mirror moonlet (perfect reflection), L3 Seed moonlet (spawns a baby moonlet per goal), L4 Tide moonlet (pushes bodies in waves), L5 Lantern moonlet (lights its hour in the hour chart), L6 Echo moonlet (repeats the last hit).
Traits (slotted with Trait stones, one per Legendary item, several for Mythic): T1 Sticky, T2 Fiery, T3 Magnetic, T4 Heavy, T5 Ghost (passes through moonlets), T6 Bouncy, T7 Splitter, T8 Vampire (heals the asteroid), T9 Seeker (homes on hostile ships).
Rules proposed: Legendary = 1 new trait, Mythic = own animation + own trait + new behaviour. Rockets are cosmetic only plus their landing animation.

### U8 Raids: more interactions with asteroid upgrades
A raid comes per goal reached and gets harder each time. Hostile rocks and hostile ships attack the moon.
- Split: pieces hunt ships. Multiply: copies form a shield wall. Shatter: shards pierce ships.
- Magnet: pulls hostile rocks into a pile. Tether: swing the asteroid like a flail. Gravity well: sucks raiders to the centre.
- Black hole: eats a whole wave. Portal gun: send raiders to another section. Missiles / Wingmen: auto-target and intercept.
- Ships shoot moonlets off their orbit; rocks crack the moon glow for the day. Losing does not cost points (proposed).

### U10 Equipping the portal gun
10a A small "Tool" slot in Collection plus a small gun icon beside the Day End moon (phone + PC) that arms / disarms it.
10b Key P on PC.
10c Long-press on the moon header arms it on phone.
My pick: 10a + 10b. (The old idea was only the small icon in the moon box.)

## Questions to finalise the plan (answer by number)
Q1 Tether: rope length, does it snap by itself, and what is it for (swing / pull / flail)?
Q2 Flight plan: is the traced path used once, or for every launch that day?
Q3 Hold Add and trace: does lifting the finger launch the rocket, or only save the path?
Q4 Raids: what is the reward (shards, crate fragments, points)? Is there any penalty (I proposed none)?
Q5 Daily shop: OK that crate-only items can be sold there for a fixed price?
Q6 Daily shop prices (180 / 650 / 1,900 / 5,500 / 14,000) and crate prices (900 / 2,500 / 8,000 / 20,000): too high or low? Current points: tell me roughly your balance.
Q7 Expedition: what loot (points, shards, crates) and how long (30 min proposed)?
Q8 Day replay: which days can be replayed, and at what speed?
Q9 Singularity (one day only): is it automatic each day you meet a condition, or bought per day?
Q10 Mythic rockets: buyable in the daily shop too, or crates only?

## Still to discuss (repeat after next build)
U1 layers IV/V (pick from 1a-1f) · U3 confirm E1-E31 recommendation · U4 approve R1-R12, A1-A6, L1-L6, T1-T9 · U8 raid details (Q4) · U10 pick 10a/10b/10c · U11 the parked items are too vague to build: slingshot-opening effects, "rocket extra", deal drawer redesign, Analytics skeletons, "last updated" text, D3/D24/ideas 53-55, 59, 61, 62, 64-68, 70: tell me per item what you want · Q1-Q10 · 11 Mirror: yes (confirmed "Sure"), not built.
