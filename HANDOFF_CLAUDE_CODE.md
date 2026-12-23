# Handoff note for Claude Code

Written 23 Dec 2026, 18:16 (Maldives). Read this first, then `CLAUDE.md` (full rules and round-by-round history). Appendices at the end hold the detailed text for the missing work.

**Trust order:** the current code, then the owner's latest words, then this note, then older notes. Several older "not built" lines are out of date, so check the code before building.

## 1. What the app is

- One web app for the owner's daily work: a hub plus two embedded pages, **Day End Report** (`fDay`) and **Won Deals** (`fDeals`), with Deals, Tasks, Tickets, Lost, Reports, Analytics, Dashboard and HR. It also has a moon / rocket / asteroid layer with a shop, crates, skill tree and portal gun.
- Cloud sync through Supabase (`kv` table). Installable on phone and PC. A Windows (Electron) shell is in `source/desktop/`.
- Live: `abi-app-nine.vercel.app` (Vercel project `abi-app`, publishes `main`, Root Directory empty).
- The owner is not a developer and works mostly from an iPhone, sometimes a Windows PC.

### Build, test, ship

- Real source is `source/`. The repository root holds the built files. Never edit root `index.html` by hand.
- Build: `cd source && python3 tools/build.py --deploy <dir>`. Then `rm -f app-*.js` in the root and copy `index.html`, `index.full.html`, `sw.js`, `manifest.webmanifest` and every `app-*.js`.
- Scripts live in `source/src/hub/` and are included from `source/src/index.template.html`. Next free number: 236.
- Tests: `node source/tests/node/<name>.test.cjs <build dir>`, one at a time. They use a fake Supabase (`_h.cjs`). Never point a test at the real project.
- Code map: `graphify-out/` (`graphify query "..."`).
- Script / style tag ids become window globals, so a tag id must differ from the API name (`hubR406tet` vs `hubR406te`). Canvas ids must be unique.

## 2. Rules and design preferences

### Working rules
1. Only add and fix. Never change or remove anything she has not named. Take designs from elsewhere, but do not alter what is there.
2. Write `FEATURES_V<N>_<TOPIC>.md` first, implement, fill `## Status` honestly, append `FEATURE_LIST.md`, send her the md.
3. Build through the whole list without stopping. **No progress reports or interim messages** until it is all done, unless her first message asks for a report. Pause only when she asks. Ask only when truly blocked.
4. Short, plain answers.
5. Standing permission to merge to `main` and deploy without asking. Develop on a `claude/...` branch. No pull request unless asked. No model names in repo files.
6. On 29 Nov 2026 she said the plugins' ways of working come before her older style and process preferences. Honesty, privacy, data safety and no unrequested removals still apply.
7. Do not go through HubSpot unless she tells you to.

### Hard limits
- **Privacy:** never store phone numbers, e-mails or other contact data (data, exports, templates, examples, tests). Keep only deal names, ticket names and the HubSpot deal link.
- Never mention the reference mobile app by name anywhere (see `CLAUDE.md` rule 7).
- Never destroy her data. Keep ids, ownership, balances, skill levels, saved portals and sync.
- Say what is deployed, what is tested and what is not.

### Design
- Pitch-black base. The nav-bar glow is the base for buttons and tabs. Soft neutral separators. Glow scroll bars in the secondary colour. No overflow. Popups and chips never cover the box being typed in.
- **Dark only.** Do not test or screenshot light mode. No automatic light / dark by time of day.
- Every feature on phone (<= 820 px) and PC, in every section where it applies. The newest version of a design is the baseline.
- Atomic design: tokens, atoms, molecules, organisms (`DESIGN_ATOMIC.md`). No per-section overrides.
- Boxes are either CONTAINER (soft cursor glow, none in Day End) or INTERACTIVE (only the writing lights on hover / press). New boxes get `r118-box` / `r173-box` / `r173-tile`.
- No pill or glow on a pressed button. No cursor glow in Day End.
- Nothing in the asteroid / moonlet work is switched off by Reduce Motion.
- Fridays are days off: streaks, schedules and reminders must ask `hubOff`.
- Sounds are realistic impacts, not bells.
- Skin and tier effects keep each item's own shape and material. UI themes may change shapes, never layout, and the black base stays.

## 3. Decisions already made

| Topic | Decision |
|---|---|
| Skill prices | Layer I = place in the branch + 1, II = 1, III = 2. Portal gun layer I = 10. Skills are learned in order within a branch. |
| Skill points | 1 per 300 lifetime points, 1 per tier first reached, daily +1 (50 entries or 5 tickets) and +2 more (100 or 8), 0.25 per goal hour. Counted from 19 Dec 2026. |
| Points | Task 1, WhatsApp 1, call 4, other 0, ticket 10 / 15 / 20 / 25 by time, Elite hour x2, Legend hour x3, +50 at 50 entries, +150 at 100. Before 19 Dec = 10 %. |
| Elite / Legend hour | 20 / 30 entries or 2 / 3 tickets. Fixed. |
| Legendary / Mythic stages | Entries made while equipped: 200, 400, 600, 800 for stages 2-5. No point fee. |
| Crates | One item per crate. Do not change odds or prices silently. |
| Declined | Adjustable rocket trail control; the declined T4 / T5 alternatives; skill picks 9 (Shadow zone) and 39 (Trick book); UI ideas 6-9, 11, 39-41, 46 (V298). |
| Defaults I chose on 23 Dec (she has not confirmed) | Bounty board 15 / 30 points per goal. Time capsule +10 % (7 days) or +25 % (14 days), 10 % early fee. Tether pull strength; a fourth rope replaces the oldest. |

## 4. What is done

- Day End, Won Deals, Deals, Tasks, Tickets, Lost, Reports, Analytics, Dashboard, HR, cloud sync, backups, shared name pool, phone layout.
- Shop, daily shop, crates, showroom, Legendary / Mythic items with stages, themes, default looks, skin tiers.
- Skill tree with its first set of skills, portal gun and portal physics.
- 23 Dec: false ring fix for the default meteorite; wingmen drawn as the equipped rocket; missile tap target, spread and arrive-together; second wingman formation; drag pinned moonlet; Link tap pulse; shop asteroid light direction; gun phone aiming and invalid-target line; Tether; Gravity well; Home gate; Echo; Bounty board; Time capsule.
- New since 23 Dec: tree nodes `a8 a9 p12 p13 e7 e8`, scripts 229-235, tests `r405*` and `r406*`.

**How far "done" goes:** automated checks against a fake cloud, plus a few still pictures. No motion watched by a person, no sound heard, nothing on a real iPhone, Android, Windows mouse, Electron app or the real cloud. The last deploy was pushed to `main`; the live site could not be opened to confirm it.

## 5. What is pending

"No code found" below means a name search found nothing; check before building.

### 5.1 Finish from the 23 Dec request
- [ ] Wingmen split into distinct target paths, then reform (brief 161). A pre-launch start-formation picker (111). The rocket's own trail on wingmen.
- [ ] Loadouts keep dragged pin positions (214); today only the pin choice is saved.
- [ ] Audit economy / Collection previews, items 31-42, 86-95, 131-142, 181-192, 231-242 (Appendix D).
- [ ] Verify all skill items 1-250 against code (Appendix D; old checklist in Appendix C).
- [ ] Shop brief items 17, 24, 54, 59, 147-149, 52 / 53, 60 / 157 / 158 and every existing look (Appendices E, F).
- [ ] Watch the default meteorite being flicked with portals off; her photo has not been reproduced.
- [ ] Confirm the live site shows the 23 Dec version.

### 5.2 Approved new skills not built

Prices from the proposal: single 4 / 1 / 2 (the tree now uses the branch-place rule), joint 6 / 2 / 3, portal joint 8 / 2 / 3, capstone 10 / 3 / 4. A joint needs layer I of one skill in each of two branches. Layers I / II / III are listed in that order.

| Pick | Skill | What it does |
|---|---|---|
| 2 | Second rock | A permanent second asteroid you control. II a third. III two that collide merge with a shockwave, and split again after 3 or more moon hits. |
| 4 | Cargo bay | Choose a rocket payload: missile, meteor shower at the moon, or a blast that launches all bodies. II two payloads. III fires on landing. |
| 5 | Flight plan | Hold Add and trace a path; a back-and-forth scribble over the moon = loop. Check against the existing drawn routes (R367) first. |
| 6 | Pilot | Steer a rocket by hand for 5 s. II tow the asteroid home or to a moonlet. III two rockets. |
| 7 | Day replay (tree skill) | A day as a fast moon film. II a week. III two days side by side. The Sky tab already has a replay overlay (R341). |
| 8 | Fusion | Drag one moonlet into another. II launch the heavy one. III it splits into two fast ones. |
| 15 | Market day | Swap the weekly deal once a week. II two swaps. III the new deal can be a crate item. |
| 16 | Album | A page per rarity with completion rewards. II page art. III shows what is missing. |
| 17 | Set bonus | 3 worn items of one kind give a small passive. II 5 items. III mixed sets. |
| 18 | Museum | A picture of the equipped set and rarest items. II saved pictures. III a yearly one. |
| 19 | Gravity assist (Asteroid + Rocket) | A passing rocket flings the asteroid. II picks the target hour. III chain of 3. |
| 19a-d | Add-ons | Tether sling (rocket slings the tethered rock), Well orbit (rocket speeds round a well), Portal relay (assist through a portal), Moonlet assist (rocket flings a moonlet). |
| 20a | Raid defence | Hostile rocks and ships; destroy them with the asteroid; skills should interact (Appendix K). A basic version exists in the Sky tab; boss rock and skill interactions are missing. |
| 21 | Expedition (tree skill) | Send a rocket away 30 min for loot. II two. III risky route. A basic 30 min / 50 point version exists in the Sky tab. |
| 22 | Black hole | Launchable; pulls bodies 6 s then bursts. II a white hole spits them out where aimed. III grows per body. |
| 23 | Hyperjump (Portals + Rocket) | Rocket teleports and continues its drawn path. |
| 24 | Warp travel | Place a portal and draw any path; fly to another section. II pinned destinations. III draw a loop to go back. |
| 25 | Mining (Economy + Asteroid) | Hits mine ore into shards, max 5 a day, no points; the asteroid heals back. |
| 26 | Contract (Economy + Rocket) | A target such as 5 tickets by 5 pm pays double, with a special rocket. II 3 a week. III failed ones refund half. |
| 27 | Wish pledge | Pledge points on a wishlist item with a deadline; 40 % cheaper. II 50 %. III two pledges. |
| 28 | Observatory (Collection + Moon) | Equipped items orbit as satellites, shown in Collection. |
| 29 | Display room (Collection + Portals) | A portal opens the trophy shelf as a room. |
| 30 | Zenith | Capstone, needs any 3 joints: one line through all constellations; a special crate weekly. II needs all 6 branches. III one rarity higher. |
| 31 | Supernova | A charge bar fills with entries; release: moonlets align and burst. |
| 32 | Singularity | Lasts that day only; viewable again for that day. Needs black hole, well, tether. A Sky-tab version exists (R341). |
| 33 | Grand orrery | Needs Observatory, Fusion, Expedition: a living model in Collection. |
| 40 | Rocket garage | A rocket per section with its own behaviour, and many rocket TYPES in shop and crates. |
| 41 | Portal gun in every section | One end in each of two sections; the view follows the body. Cross-section (`p3`) exists; verify this full behaviour. |
| 42 | Rarity market | Prices move daily with history. II alerts. III sell back. |
| 43 | Collection quests | Set goals that pay crate fragments. |
| 44 | Trait stones | Traits for every Legendary and Mythic item. Legendary = game changing; Mythic = own animation, trait and behaviour. |
| 45 | Orbit lanes | Choose lane order; same lane collides. |

Home gate, Echo, Tether, Gravity well, Bounty board and Time capsule from the same list are built.

**Suggested but not clearly approved** (the 23 Dec request says to choose sensible defaults, without reviving anything declined): existing-skill extras E1-E31 (Appendix J; largely overtaken by the 1-250 brief), rocket types R1-R12, mythic asteroids A1-A6, moonlets L1-L6, traits T1-T9, portal layers IV / V.

### 5.3 Rare items (R1-R16) and special crates

Her answers: R1 yes. R2 yes (aurora leaves an aurora trail). R3 yes, whole UI shapes change, rarer ones more. R4 / R5 / R6 must NOT reuse existing skills; suggest new ones (proposals in Appendix J). R7 yes. R8 no reuse; the asteroid turns into a comet. R9 yes (built). R10 one of the skins. R11 yes, a whole animated phoenix. R12 epic or legendary. R13 suggest better. R14, R15 yes (built). R16 "go all out". D6: crate items the shop does not sell.

- [ ] R1 Epic asteroids: one extra rule each.
- [ ] R2 Epic rockets: a shaped trail that stays 10 s.
- [ ] R3 Epic themes: one animated detail and shape changes.
- [ ] R4-R6 Legendary rules for asteroid, rocket, moonlet.
- [ ] R7 Legendary crates always hold one item with an ability.
- [ ] R8 Comet mythic.  [ ] R10 Shard skin.  [ ] R11 Phoenix burns at the moon and re-forms (a Phoenix look exists).
- [ ] R12 Origami rocket.  [ ] R13 Eclipse moonlet.  [ ] R16 a 10 s opening scene per mythic.

### 5.4 Other older items
- [ ] **Parked items** (her Q13 interpretations): slingshot arm effect reacts to the item; rockets have distinct launch and trail; deal drawer shows name, stage and next action first, rest expandable; Analytics skeletons match card and chart positions; "last updated" separates local changes from successful sync.
- [ ] **Q14:** a short motion recording per item and stage on phone and PC (idle, movement, main reaction, return), frame sheets for fast events, checked in the app and the showroom.
- [ ] **Collection / Wishlist progress** shown truthfully.
- [ ] **Elite / Legend ladders** (V298): E1 twin rocket with ribbon, ringed Elite moonlet, asteroid debris ring. E2 all-day aurora ribbon on the moon, orange core, ribbon trail. E3 moon halo pulse each minute, 3 satellites on Elite moonlets, white fire core. E4+ Elite constellation, companion rock. L1 Legend moonlet (crown, gold trail, own lane), corona, crystal skin. L2 faster shards, light arcs, all-day light veins. L3+ golden ring system, gold-white core, faint gold box sky.
- [ ] **Rocket livery per tier** (all rockets, rest of the day): T1 ember tail, T2 white core and flicker, T3 side jets, T4 glowing arches, T5 second-colour flame, T6 mirrored ghost, T7 crown shards, T8 gold and twin. Check against the later skin-tier brief (Appendix H) first.
- [ ] **Section travel:** the asteroid breaking into the next section.
- [ ] **Milestone / weekly cards:** placement in Reports / Analytics / Achievements, image export, "View card" button.
- [ ] **R295 1-12** and **R277 64-68, 71-75** (Appendix L). Check what R296 and later already did.
- [ ] **R292 ideas 47-71:** mostly built in R293. Left over: T2 hot core, T3 side jets and escort trails, T4 arches pulsing with the chime, T6 two ghost rockets, T7 crown shards on the rocket, T8 twin as a real hand-over; T2 / T4 / T7 / T8 break-through details.
- [ ] **R346:** check a real narrow Windows window after R369.
- [ ] **Flaky tests:** r285perf, r351, r341, r349, r312skills2, r363, r273. r273 also fails on older builds.
- [ ] **iPhone "A problem repeatedly occurred":** cause not found; only a crash net exists.
- [ ] **Speed:** idle overlay loops add about 3-4 points of script time; not optimised.

### 5.5 Open questions and owner actions
- Do the gold ring portals in her photo come from an equipped gate skin or restored pairs?
- Run Settings > Sync & devices > Sync check on phone and PC and compare the Account group code (never confirmed).
- `schema_pool.sql` has been changed since she first ran it (auto-join, admin); whether she re-ran it is unknown.

## 6. Status table for the 23 Dec request
See `STATUS_REMAINING_23DEC2026.md`.

---

## Appendix J: suggestion lists (V334, V336, R4-R13 proposals)

### Existing skills that do not fit "new feature" - numbered fixes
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

### Suggestions (numbered, for approval)

#### U1 Portal gun layer IV (3 points) and V (4 points)
1a IV Stable portals: pairs never get replaced by a third placement and stay open all day; up to 3 pairs at once.
1b IV Portal chain: a body leaving pair A can be fed into pair B automatically (chain travel, up to 3 hops).
1c IV Reverse flow: bodies pushed back into the exit come out of the entrance again.
1d V Mothership portal: a big portal ring round the moon; for one lap every moonlet is pulled through and thrown out of another portal.
1e V Collapse: a portal used 5 times in a minute turns into a mini black hole (needs Black hole).
1f V Timed pairs: a pair survives the day change and comes back tomorrow.
My pick: 1a + 1b for IV, 1d + 1f for V.

#### U3 Existing skills E1-E31 (V334)
Recommendation: build all E1-E31 as written, in 4 batches (asteroid E1-E12, rocket E13-E18, moon/portal E19-E24, economy/collection E25-E31). E13 is replaced by pick 5 (Flight plan). E21 overlaps Lasso: fling III triggers the link pulse instead.

#### U4 Rocket types, mythic items and traits (for approval by number)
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

#### U8 Raids: more interactions with asteroid upgrades
A raid comes per goal reached and gets harder each time. Hostile rocks and hostile ships attack the moon.
- Split: pieces hunt ships. Multiply: copies form a shield wall. Shatter: shards pierce ships.
- Magnet: pulls hostile rocks into a pile. Tether: swing the asteroid like a flail. Gravity well: sucks raiders to the centre.
- Black hole: eats a whole wave. Portal gun: send raiders to another section. Missiles / Wingmen: auto-target and intercept.
- Ships shoot moonlets off their orbit; rocks crack the moon glow for the day. Losing does not cost points (proposed).

#### U10 Equipping the portal gun
10a A small "Tool" slot in Collection plus a small gun icon beside the Day End moon (phone + PC) that arms / disarms it.
10b Key P on PC.
10c Long-press on the moon header arms it on phone.
My pick: 10a + 10b. (The old idea was only the small icon in the moon box.)

## Proposals (NOT selected, nothing built from these except the Phoenix rocket which is built as a look)
Rules must not duplicate existing skills (Split / Multiply / Shatter, Meteor call, Exit shower, Pin orbit, Gravity touch, Magnet, Portal gun nodes).
- **R4 Legendary asteroid, "Echo hit":** the second hit within 2 s on the same spot replays the first hit's size as a ring that pushes nearby moonlets outward (they return on their own). Cosmetic force only, no points.
- **R4 alt "Tidal lock":** after 3 hits the asteroid keeps one face toward the moon for 10 s, so its best face (the material's effect) is always the visible one.
- **R5 Legendary rocket, "Wingman":** a smaller copy of the equipped rocket follows one lap behind and lights the hour bar it passes (looks only, one per flight).
- **R5 alt "Afterburn":** after a goal-hour entry the trail stays lit on screen for 20 s and fades star by star.
- **R6 Legendary moonlet, "Lantern":** the moonlet of the current goal hour lights the Day End hour box it belongs to when touched.
- **R6 alt "Binary":** two moonlets of the same hour orbit each other once per minute.
- **R8 Mythic comet:** the asteroid becomes a comet while it flies (long ion tail turned away from the moon, coma that grows with speed) and returns to its normal shape when it settles.
- **R13 Mythic Eclipse moonlet, better proposal:** the moonlet slowly crosses in front of the header moon once a minute and dims it for 3 s (a real eclipse with a corona ring); it never blocks text or controls (drawn under the page content).
- **Phoenix rocket:** built as the Legendary crate-only look `sr_phoenix` (wings beat, feather tail, ember trail). Rules (e.g. "rises again after a hard bounce") wait for your pick.

## Appendix K: raid interactions

See "U8 Raids" in Appendix J.

## Appendix L: V295 and V277 lists

### Not fixed yet – suggestions (pick by number)
**Scroll**
1. After the asteroid breaks through the top, keep it visible: it rides along the top edge of the Day End area (sticks there) until you scroll back to the box, then it flies home. Recommended.
2. After the break-through, send it home automatically after 2.5 s if the box is out of view (it flies a short loop to the moon, then orbits again).
3. No break-through while scrolling at all: the asteroid just bounces on the edge, no debris. Break-through only when you throw it at the edge.
4. A small arrow marker at the top of the area that shows "asteroid above" and sends it home on tap.

**Interactions between moonlets and asteroid (so more can be added later)**
5. One small rule table (who can knock whom, who can crash, how many times per second) in one place, so new effects only add a row. Today the rules are spread over `collide`, `moonHit`, `hitMl`, `shock`.
6. "Origin" on every motion: you (thrown / flicked), the system (shock, star sweep, milestone), or the body itself (return, orbit). Only "you" can start a crash chain; system motion is decoration.
7. Chain budget: one user throw may cause at most 3 knocks and 1 crash; the extra knocks only play the sound and light, without moving anything.
8. A calm period of 2 s after any crash where nothing new can be knocked, so the show can finish.
9. A short "Chain!" counter (x2, x3 …) for the allowed chain, so higher tiers feel rewarding without running away.
10. A safety stop: if any body has been loose (not in orbit) for more than 12 s, everything goes home at once with the existing return flight.

**Rocket**
11. A thin rim light on the hull edge (instead of only the glow).
12. Rocket brighter at high tiers only.

### Owner picks noted, NOT built yet (build when she says so)
- 64 Hard hit: the moon pulses in brightness. NO bell: a realistic crash / impact sound (low thud, rock crack, debris rattle) instead.
- 65 Hit streak: three hard hits in a row make the asteroid white-hot / gold for a few seconds.
- 66 Ricochet: hitting a moonlet right after the moon gives the asteroid a small speed boost.
- 67 Each moonlet has its own tone; knocking several plays a small chord (a note per hour).
- 68 Knocked moonlets wobble back into orbit with a springy overshoot.
- 71 The asteroid leaves a faint trail of tiny sparks along its orbit.
- 72 Idle behaviour: after about 20 s of nothing it wobbles / spins a little.
- 73 It heats up with the day: cool and dim at the start, glowing nearer the goal.
- 74 A rare golden or ice meteor now and then, with its own colour effect when flicked.
- 75 Very light screen shake on a hard hit.
Not picked: 59-63, 69, 70, 76-78.


---

# The 23 Dec request and its appendices A-I, verbatim

The owner's own handoff document, unchanged. Its appendix letters (A-I) are the ones referred to above. Status text inside it is a historical snapshot.

## Complete remaining work and default meteorite effect

### Owner request and working instructions

Abi asks for the remaining work in `MISSING_EVERYTHING_23DEC2026.md` to be addressed in a detailed, actionable handoff, including the default meteorite issue. She asks to complete the requested work without stopping for routine design confirmation. Read this document and the current repository's `AGENTS.md`, `CLAUDE.md`, feature notes and source first. The checklists in this document are historical snapshots; compare with the latest code and owner decisions, verify existing implementations and complete what is genuinely missing. Keep a traceable item-by-item checklist instead of repeating work already implemented.

Use sensible, reversible defaults where details are unspecified and record each decision in the feature status. Follow the owner's prior explicit approvals and refusals. In particular, do not add the declined adjustable rocket trail control or the declined T4/T5 alternatives from the tier decisions, or invent a shop-point fee for entry-based item upgrades. Where old notes say proposals were awaiting picks, audit the owner's later instructions and explicit refusals before building. Complete independent approved work without stopping for routine confirmation. If two explicit owner instructions genuinely conflict or required external access is unavailable, report the precise blocker rather than guessing or claiming completion.

Preserve stable IDs, item ownership, balances, learned skill levels, stored data, existing sync and gameplay rules except where an approved feature explicitly changes them. Do not use real customer cloud data in automated tests. Respect the owner's source/build, branch, privacy, sound, dark theme, phone and PC and lightweight-mode rules. Choose unique canvas/overlay IDs after checking the current tree. Do not reset user state or silently change prices, crate odds, portal pair settings or unlocks.

### Default meteorite: rings on movement

Abi confirmed the screenshot uses the **default meteorite**, portals are off, and the ring-like effects appear when she moves or flicks it. The exact appearance in that photograph has not been reproduced on her real device. Earlier diagnosis incorrectly proposed wingmen; the following concrete defects were identified in the latest code at base commit `bfd683c`.

1. `source/src/hub/script-200-r403-orbit-polish.js` previously treated a greater-than-150-pixel position change between updates as a portal exit, without verifying a traversal. A fast flick or delayed frame could therefore create a false portal exit ring and streak even when no portals existed. An isolated test reproduced the false ring after a 180-pixel move in 16 ms with no portal created.
2. `source/src/hub/script-146-r349-runtime.js` could clear only the moonlet's small dirty rectangle when drawing default moonlets and no shop asteroid was equipped. Later `A.post` overlays can draw outside that rectangle; their pixels can remain on the shared canvas. This is a plausible cause of accumulating rings or marks, but a real-device reproduction is still needed to confirm whether it explains all marks in the photo.

#### Fix prepared on the Codex branch

The fix is committed as `622e668` and pushed to `codex/meteor-trail-fix` for review. The build, `r403`, `r312portal` and `r343` passed in headless Chromium. `r285perf` reported failures on both baseline and changed builds under heavy load. No real-device or live-motion review has confirmed the photographed effect. Review the branch before integrating it under the existing collaboration workflow.

- The R403 exit streak is requested by the portal engine only when an asteroid actually completes a same-section traversal, including the legacy and swept traversal paths. It uses the real exit position and velocity. Large movement alone no longer requests an exit effect. Non-asteroid objects do not trigger the asteroid-specific mark.
- The shared runtime overlay clears the whole canvas if post-draw effects can extend outside the moonlet dirty rectangle, eliminating stale pixels outside the previous moonlet bounds. This may have a performance cost and needs comparison and device review.
- `r403.test.cjs` covers fast ordinary movement without an exit, a real swept portal crossing, legacy crossings and the default moonlet overlay clearing a drawn mark outside its small bounds. `r312portal.test.cjs` verifies portal behaviour at PC and phone-sized viewports. Refer to the feature status/branch for final observed results and actual commit.
- Keep the real portal exit effect, other intentional skin/tier trails and normal portal behaviour. Do not remove skill features, saved portals, real crossings or all effects as a shortcut. Check the exact photographed default look in motion with portals off, then check a real crossing with them on. If additional rings remain, identify their actual rendering source, fix unintended accumulation without removing an intended owner-approved effect, and report what was actually reproduced.

### A. Remaining skill-tree work

Inspect current versions of `TODO_SKILL_TREE_REMAINING.md`, `SKILL_TREE_CHECKLIST_1_250.md`, `FEATURES_V404_SKILL_MARKS.md` and the approved skill-tree brief in the appendices. Later R404 sub-rounds already completed some entries that older checklist rows call missing. Verify code and actual behaviour before deciding what to implement.

1. **Wingmen use the equipped rocket.** Replace the generic arrowhead representation with scaled, readable renderings of the actual equipped rocket hull, material, selected stage, applicable tier, engine flame and attached trail. Both the in-app moving rocket and its wingmen should remain aligned during turns, launch, travel, exit and ending. Keep the existing skill, counts and performance limits.
2. **Missiles III target on the moon (112).** Allow the user to tap or point to a valid location on the actual moon to set the target; show the selected location and predicted paths, respect cancel and default behaviour, and do not consume normal UI gestures. Implement the approved convergence/spread choices and coordinated arrival where still missing.
3. **Wingmen III formations (111, 161, 211).** Give a pre-launch start-formation picker and a separate second in-flight formation choice. Preserve existing R364 settings and defaults. Wingmen split into distinct target paths and then reform as approved. Distinguish skill wingmen from tier companions.
4. **Pin orbit (164, 214).** Allow a pinned moonlet to be dragged along its existing orbit while staying pinned; do not disturb unrelated moonlets or scrolling. Verify the existing loadout persistence of the selected pins and positions, and complete missing portions.
5. **Link lines I/II.** Enable tap pulse at levels I and II with the correct open/closed line geometry and actual moonlet positions. Preserve III's direction and cage behaviour.
6. **Economy and Collection previews.** Audit original approved items 31–42 and 86–95, 131–142, 181–192 and 231–242 against R358/R360/R404 and current code. Complete the missing useful per-item previews and state, including accurate crate odds/pity, forge item/result/cost, reroll history where data actually exists, shelf arrangement, loadout before/after comparison and set map. No mock success, invented historical data or purchase from a preview.
7. **Other skill checklist rows.** Verify all approved items 1–250 against the current implementation rather than assuming historical checkbox states are accurate. Complete partial mechanics, normal entry points, skin/tier/stage-specific effects, practice and combinations. The full approved skill brief and original checklist are included below for traceability.

### B. Shop effects, default looks and visual checks

- **Assembly entrance 17.** Identify the three named looks in the relevant shop-effects brief, inspect actual entrance animation in the app and complete/repair missing parts. A nonempty canvas test does not verify motion.
- **Two-colour themes 24.** Capture and inspect actual pictures/motion for representative light/dark and two-colour themes, including the red/purple case. Verify readable skin details and adjust defects, rather than treating no exception as proof.
- **Depth order 54.** Watch asteroid, trail and moonlets passing in front of and behind the moon at actual movement positions. Correct the real render order, not merely a z-index assertion.
- **Halo/Orrery 59.** Verify the surviving art is drawn once, is centred on its real moving moonlet and scales/rotates correctly; do not restore duplicate overlays.
- **Shop asteroid light direction 124.** Render equipped shop asteroid lighting toward the actual moon as the normal asteroid does. Check the correct coordinate spaces through motion, scrolling and viewport changes.
- **Touch alignment 147–149.** Check trails across screen edges, alignment while scrolling, and touch/held feedback matching the real asteroid and applicable large fragments. Fix displacement in real entry points.
- **Default asteroid 52/53.** Complete natural shape, shading, texture, edge light and correctly attached/oriented fire and tier effects. Preserve existing meteorite behaviour, tier logic, controls and appearance where the owner has not asked for a change.
- **Orbit-engine work.** Audit items 60, 157 and 158, plus other relevant orbit-engine items in the included original 1–170 brief and rounds R399–R403. Verify actual flight, engine start/finish, material effects and existing skin-specific tier rendering; complete outstanding behaviour without duplicating the effects already built.
- **All existing looks.** Apply the same design quality to default, legacy, generated, shop, earned and crate-only items, retaining their own shape/material/effects and their selected rarity/stage. Inventory the actual registered IDs and all applicable variants. Approved item and tier requirements are included below.

### C. Historical missing items — recheck and implement requested work

The owner requests the missing work be included and carried forward. Review actual code, later feature status and her explicit approvals/refusals before treating any historical note as unfinished. Use previously supplied details and reasonable defaults where only presentation is open. Do not revive something the owner explicitly declined. Maintain a table for every item below showing its source, current status, whether it was already fulfilled, implementation and verification.

- R341 rare-item work R1–R16, special crate items, multiple tether ropes and parked items. Check R340–R344 and later decisions. Preserve one item per crate, item-specific rarity/behaviour and the owner's previously approved meanings; distinguish confirmed work from old proposals. Complete the earlier approved slingshot, rocket, deal-drawer, analytics-loading and last-updated details.
- Portal gun G2 phone aiming, G7 invalid-target guidance and G10 gun skins, checking later decisions and code. Use a clear, cancellable phone aiming interaction that does not steal ordinary scrolling or inputs, a truthful invalid-target indicator and skin-specific gun artwork; respect any explicit later owner decision. Preserve existing approved gun controls, portal physics and saved state.
- Confirmed skills from R335, and selected nodes, joints and Zenith from R331/R333: trace exact owner picks and later implementations. Implement requested selections with descriptions and their actual mechanics, not just a placeholder. For older unselected suggestions, the owner now asks the missing work to be incorporated without routine follow-up; choose sensible defaults only where doing so does not contradict a later explicit refusal, and record what was chosen.
- R352 Q13/Q14, Collection/Wishlist progress: reconcile with later work and the full approved shop/skill briefs. Complete missing parked-item details and motion-review workflow and show actual progress truthfully.
- R300 rocket livery, section travel, Elite/Legend ladders: identify existing implementation first, then finish missing functionality and approved UI.
- R295 suggestions 1–12, including sticky asteroid at top edge, rule table, chain budget and safety stop; R292 rocket-per-tier and break-through ideas 47–71; R277 owner picks 64–68 and 71–75; R336 new skills and rocket types: read original notes for exact descriptions and owner choices, reconcile with subsequent changes, and implement missing approved behaviours. Keep effects skin-aware and respect performance/interaction limits.
- R346 narrow PC bottom bar: R369 may have hidden the row. Verify actual narrow PC window (including functionality/accessibility), not merely the style rule, and resolve remaining overlap while preserving all actions.

### D. Verification and honest limitations

Review moving effects in the running app, with short recordings and frame checks where available, especially the default meteorite flick, wingmen/missiles, pinned moonlets, portal traversal and tier/skin combinations. A still picture or an assertion that a canvas contains pixels is not equivalent to watching the motion. Check default and equipped skins, stage and tier, phone and PC viewport sizes, landscape/resize/scroll and lean mode. Verify optional sound triggers and setting; state whether sounds were actually heard. Use a real iPhone, real Android, real PC mouse/Windows window and Electron app only when actually available, and report each separately. Do not test against the real cloud without appropriate authorization and genuine need. Record Safari crash diagnostics and distinguish hypothesis from verified cause.

### E. Existing test/performance issues

Record base commit, commands, baseline and changed-build outcomes. Investigate r337's two rocket-category rarity failures against current baseline; do not dismiss a new regression as flaky. Compare r285perf under similar load before and after, report busy percentage, script time and long tasks, and investigate repeated loops/canvas work. The test has historically failed even before the fix. Investigate intermittent r351, r341, r349, r312skills2 and r363 errors, including negative arc radius at 390px; preserve reproducible logs and diagnose before changing assertions. Run repository tests sequentially. Check overlay IDs for collisions. Do not assert real-device performance from headless numbers.

### F. Delivery and full scope

Finish the owner-approved missing work with sensible documented defaults, without pausing for routine visual preferences. Keep a unified item-level table with current status, code location, test, visual-review evidence and real-device status. Report incomplete work and genuine blockers honestly. Follow repository branch/review/deployment instructions; do not state a fix is live until deployment is actually verified. The portal-like marks may have more than one cause; do not assert the photograph is fixed until the actual default meteorite movement is reviewed.

The next appendices preserve the owner's missing-work attachment and the relevant historical checklist/approved briefs. Names such as R404 or item 17 are meaningful only within their original series. Cross-check them against the latest implementation and the decisions above; historical status text is not proof of the current status.

---

## Appendix A — owner's missing-work attachment, verbatim

## Everything that is still missing (23 Dec 2026)

Sources: `TODO_SKILL_TREE_REMAINING.md`, `SKILL_TREE_CHECKLIST_1_250.md`, `FEATURES_V404_SKILL_MARKS.md`, and the "NOT built" notes in `CLAUDE.md` State. Items from older rounds (part C) are copied from those notes and some may have been finished in a later round, so check them before building.

### A. Skill tree brief 1-250: not built
1. Wingmen drawn as scaled copies of the equipped rocket look (now a generic arrowhead glyph plus flame and ring).
2. Missiles III: tap the moon to choose the target (112).
3. Wingmen III: choose a second in-flight formation (211); choosing the start formation before launch is only the R364 settings choice, not a pre-launch picker (111).
4. Drag a pinned moonlet along its orbit by hand (164). Pinned moonlets already keep orbiting.
5. Link lines I and II tap pulse (only III has it).
6. Wingmen formation splitting into distinct target paths and reforming (161); coordinated missile arrival after the path preview (162).
7. Per-item previews in Economy / Collection beyond R358 / R360 / R404aa (crate odds table over time, shelf arrange preview, loadout compare are partly there; check the checklist rows 31-42 etc.).

### B. Shop effects / item quality brief: not built or not verified
- 17 assembly entrances: the three named looks never viewed.
- 24 two-colour themes: only "paints without error" was checked, no picture.
- 54 depth order: only z-index values checked.
- 59 Halo / Orrery: overlays were removed (existing art already draws them); centring not verified.
- 124 light direction of shop asteroids toward the moon (only the default asteroid does it).
- 147-149 touch-feedback alignment.
- 52 / 53 default asteroid shading and fire: partly.
- 60, 157, 158 and any other orbit-engine brief items not listed in rounds R399-R403 (check the brief).

### C. Older notes that said NOT built (re-check first)
- R341: rare items R1-R16, special crate items, several tether ropes, parked items.
- R342 / R344: portal gun G2 (phone aiming), G7, G10 not approved or not built.
- R335: new confirmed skills; R333 / R331 new nodes, joints and capstone Zenith proposals (waited for picks).
- R352: Q13, Q14; Collection / Wishlist progress.
- R300: rocket livery, section travel, Elite / Legend ladders.
- R295: suggestions 1-12 (sticky asteroid at the top edge, rule table, chain budget, safety stop).
- R292: rocket per tier, break-through per tier ideas 47-71.
- R277: owner picks 64-68, 71-75 noted, not built.
- R346: narrow PC window bottom-bar labels overlap (R369 hid the row; check).
- R336: new skills and rocket types.

### D. Never verified (applies to almost everything built since R349)
- No animation watched live, no recording reviewed, only still pictures for a few rounds and automated assertions for most.
- No sound heard (item sounds, crash sounds, limiter).
- Nothing tested on a real iPhone, real Android phone, real PC mouse or touch, real Windows window, or the Electron app.
- Nothing tested against the real cloud (fake cloud only).
- iPhone crash "A problem repeatedly occurred": cause not found (R348 / R350 crash net only).
- Phone screen: the three-item checks (R351 / R397) were stills at 390 px only.

### E. Known test and performance issues
- `r337` fails 2 checks (rarity filter on the rocket category), same on old and new builds, not touched.
- `r285perf` fails in some runs on both old and new builds (long task above 400 ms; container is 90-98 % busy). Script time with the asteroid off is about 3-4 points higher than before this series, probably the ~14 extra overlay loops each doing a cheap check every frame. Not optimised.
- `r351`, `r341`, `r349`, `r312skills2`, `r363`/`r341` negative arc radius at 390 px: intermittent on any build, cause not found.
- Overlay canvas ids must be unique: grep before choosing one (two collided in R404ab and were fixed).

### F. Open questions for the owner
- Gate skin equipped: do the gold ring portals in the photo come from an equipped gate skin or from restored pairs? (If unwanted, say so.)
- Which of part C do you still want, by number?

---

## Appendix B — original remaining skill-tree list

## TODO for me (Claude): everything not yet built from the skill tree brief

**Instruction from the owner (23 Dec 2026): build ALL of this in one go. Do NOT stop, do NOT report, do NOT ask questions until every item below is implemented, tested and deployed. Only report once completely done, or if truly blocked (then say exactly what blocks).**

Per round: small hook, new script after `hubR404t2t` in `index.template.html` (next free number 222), `off` flag, test `r404<x>.test.cjs` (1366 + 390 px), run `r379` + the regression for the touched script, update `FEATURES_V404_SKILL_MARKS.md`, `FEATURE_LIST.md`, `CLAUDE.md` R404 line and `SKILL_TREE_CHECKLIST_1_250.md`, commit, deploy to `main`. Rules: only add / fix, never change what is not named; privacy; phone + PC; honest status (automated checks only unless viewed on a real device); fake cloud only.

### Open items (tick when deployed)
- [x] Meteor call: chained second landing and saved landing pattern (154, 204)
- [x] Flight-path preview (62, 108, 158) and route library screen (63, 208)
- [x] Boost engine-origin ring (64) and boost passing glow (209)
- [ ] Wingmen / missile visuals attached to the rocket hull (PARTLY R404y: flame, ring, pad, path previews; copy-of-rocket look, tap target, second formation not done)
- [x] Formation and pattern choices (152, 201, 202) (rocket formations = R364; asteroid patterns = R404o)
- [ ] Pin orbit: save choice in a loadout (214), move pinned moonlets along their orbit (164) (214 DONE R404z; 164 not built, see md)
- [x] Gravity / Magnet field shape choice (216) (Gravity only)
- [x] Lasso direction by drag (118, 218)
- [x] Deflector path prediction (119, 169, 219) (flying asteroid only)
- [x] Portal gun pair selector (120, 170, 220)
- [x] Storm focus boundary (123, 173, 223)
- [ ] Exit shower formation and angle (124, 174, 224)
- [ ] Stable pair labels (125, 175, 225) (DONE R404v)
- [ ] Chain order editing (176, 226) (DONE R404w)
- [ ] Collapse burst-direction preview (228) (DONE R404x)
- [ ] Economy / collection per-item previews beyond R358 / R360 (DONE R404aa: f5 set preview)
- [ ] Practice window: combinations, reset, Level-III moment demos (CHECKED: already built in R355, no change)
- [ ] Shop items still partly done or unchecked: 17, 24, 54, 59, 124, 147-149 (audit in `FEATURES_V404_SKILL_MARKS.md`) (AUDITED by assertion R404ab: 24, 54 pass the no-throw / z-order checks; 17, 59, 124, 147-149 still not verified or built)
- [ ] Rerun flaky tests (r351, r285perf, r341, r349, r337) and compare with a baseline; record result (DONE R404ab, see md)

### End
When all boxes are ticked: final honest report separating automated checks / stills / watched / real device.

---

## Appendix C — original skill-tree status checklist

## Skill-tree brief 1-250: honest item checklist (state at R404f)

Legend: BUILT = code exists; AUTO = automated assertion test exists; PIC = a picture or recording was viewed (none so far, for any item); DEV = tested on a real device (none). Items listed by group; "not done" means no code for that part.

| Items | Topic | State |
|---|---|---|
| 1-3, 53-57, 101-103, 151-153, 201-203 | Split / Multiply / Shatter skin-aware pieces, patterns, chains | Earlier rounds (R355 pieces wear the equipped look, R312 skills). Pattern choices (201, 202), chain marking (203), re-form / direction choice (101, 151, 152): NOT built |
| 4, 58, 104, 154, 204 | Meteor call | R404: hold ring + landing mark (AUTO). Ordered multi-landing preview and saved pattern: NOT built |
| 5, 59, 105, 155, 205, 230 | Ricochet | R404: origin, bounce 1/2/3 markers, endpoint (AUTO). Range is cut by the engine's 900 px estimate on wide windows. Moonlet / portal continuation: NOT built |
| 6, 60, 106, 156, 206 | Magnet | R404c: reach ring, swirl, release arrow (AUTO). Orbit adjust, path preview: NOT built |
| 7, 61, 107, 157, 207 | Twin | existing twins (R312). Connection line / previews: NOT built |
| 8, 62, 63, 108, 158, 208 | Flight paths | existing routes (R367). Preview before launch, saved-route library UI, route edit: NOT built |
| 9, 64, 109, 159, 209 | Boost | wake (R355, item 159) exists; R404f: timing arc round the moon while the tap window is open (AUTO, visual only, no reward). Engine-origin ring, passing-object glow (209): NOT built |
| 10, 65, 110, 160, 210 | Dock | NOT built (marks) |
| 11, 66, 111, 161, 211 | Wingmen | formation choice exists (R364); previews NOT built |
| 12, 67, 112, 162, 212 | Missiles | target / side choice exists (R364); previews NOT built |
| 13, 68, 113, 163, 213 | Landing flag | NOT built (marks) |
| 14, 69, 114, 164, 214 | Pin orbit | R404: brackets round pinned moonlets (AUTO). Choose which moonlets: NOT built |
| 15, 70, 71, 115, 165, 215 | Link lines | R404b: direction chevrons + sweeping light round the cage (AUTO). Tap pulse, direction choice: NOT built |
| 16, 72, 116, 166, 216 | Gravity touch | R404c: reach ring, line, push arrow (AUTO). Movable field, shape choice: NOT built |
| 17, 73, 117, 167, 217 | Moonlet fling | existing. Path previews / formation choice NOT built |
| 18, 74, 118, 168, 218 | Lasso | existing. Selection highlight beyond the fading outline, direction drag, remove one: NOT built |
| 19, 75, 119, 169, 219 | Deflector | R404d: contact flash + outgoing line (AUTO). Prediction before contact: NOT built |
| 20, 120, 170, 220 | Portal gun | existing gun + pair manager (R363). Pair selector with frame sample: NOT built |
| 21, 76, 121, 171, 221 | Carry-through | existing (R312 / R344). Trail restart: R403 exit streak (AUTO). Rest NOT built |
| 22, 77, 122, 172, 222 | Cross-section | pair manager + map (R363). Labels / inspection: NOT built |
| 23, 78, 123, 173, 223 | Portal storm | existing + focus choice (R367). Boundary / remaining time / early end: NOT built |
| 24, 79, 124, 174, 224 | Exit shower | existing. Formation / angle direction: NOT built |
| 25, 80, 125, 175, 225 | Stable portals | pair dots exist. Labels / saved arrangements: NOT built |
| 26, 81, 126, 176, 226 | Portal chain | R404e: numerals 1..n on both ends (AUTO). Order editing, route preview: NOT built |
| 27, 82, 127, 177, 227 | Mothership ring | NOT built (marks) |
| 28, 83, 128, 178, 228 | Collapse | R404e: countdown ring + dashed reach (AUTO). Burst direction preview: NOT built |
| 29, 84, 129, 179, 229 | Reverse flow | NOT built (marks) |
| 30, 85, 130, 180 | Mirror | NOT built (marks) |
| 31-42, 86-95, 131-142, 181-192, 231-242 | Economy / collection | R358 previews, R360 collection blocks, R124 shop extras. Per-item previews (crate odds table, forge preview, reroll history, shelf arrange, loadout compare, set map) mostly NOT built beyond R358 / R360 |
| 43-52, 96-100, 143-150, 193-200, 243-250 | Shared tree | R355 (per-skill off switch, guide, overview, history, safe practice), R361 (layer choice), R403b (I / II / III ladder with cost left). Combination practice, reset, Level-III moment demos: partly (R355 practice) / NOT built |

Totals are not given as a count because most rows mix built and not-built parts. Not verified anywhere: live motion (no recording watched), real iPhone, real PC mouse, Windows app, real cloud, sound.

### Update after R404g-R404k
Now also built (automated checks only): cross-section labels, Mirror bar, Reverse flow lines, Mothership ring, Lasso rings, Twin links, Dock arc, flag ring, missile crosshairs, wingmen lines, piece rings + chain hint, Pin orbit choice (114/164/214 partly), Link III tap pulse + direction (115/165/215).
Still NOT built: Meteor chained second landing / saved pattern (154/204); flight-path preview and route library UI (62/63/108/158/208); Boost engine-origin ring (64) and passing glow (209); hull-attached wingmen / missile visuals; formation and pattern choices (201/202/152); Gravity field shape choice (216); Lasso direction drag (118/218); Deflector prediction (119/169/219); portal gun pair selector (120/170/220); Storm focus boundary (123/173/223); Exit shower formation / angle (124/174/224); Stable pair labels (125/175/225); chain order editing (176/226); Collapse burst preview (228); economy / collection per-item previews beyond R358 / R360; practice combinations, reset, Level-III demos.

### Update after R404l-R404ab (final of the TODO round)
Now also built (automated checks only, no recording watched, no real device): Meteor call III chained landing choice (154/204), flight route preview + route library (62/63/108/158/208), Boost origin ring (64) + passing glow (209), Split / Multiply III patterns (152/201/202), Gravity III field shape (216), Lasso III aim (group rings, remove one, fling direction), Deflector prediction (flying asteroid), Portal gun III pair selector, Storm III view (focus outline, time bar, End storm), Exit shower III formation along the exit (124/174/224), stable pair labels + saved arrangements (125/175/225), chain order editing with numbered route (176/226), Collapse burst-direction preview (228), wingmen flame / ring / path previews and missile launch pads / path previews (66/67/111/161/162/211, preview and attach parts only), Pin choice saved in a loadout (214), Set unlocks preview (f5).
Still NOT built or NOT verified: wingmen as scaled copies of the equipped rocket look, tap-the-moon missile target (112), second in-flight wingmen formation (211), dragging a pinned moonlet along its orbit (164), light direction of shop asteroids (124 shop), assembly entrance pictures (17), Halo / Orrery centring (59), touch-feedback alignment (147-149), Tap pulse for Link I/II, any picture or recording review, real iPhone / PC mouse / Windows app / real cloud / sound.

---

## Appendix D — approved skill-tree brief

## Skill-tree features, effects and skins — approved items 1–250

### Owner request and current status

Abi approved every numbered proposal 1–250 recorded below. Remodel the skill-tree experience and the actual effects of all six branches, with the deeper higher-level feature changes explicitly described in this document. All skills and all of their existing levels must work with the equipped default or shop skins, applicable T0–T8 appearance and selected unlocked Legendary/Mythic cosmetic upgrade stage. This is an implementation brief, not a statement that work has been implemented, tested or deployed.

Read the current `AGENTS.md`, `CLAUDE.md`, skill-tree implementation, actual runtime skill modules, feature notes and existing tests first. Also consult the previously approved shop remodel, tier-effects and Legendary/Mythic stage documents and current owner decisions. Verify the latest repository rather than assuming an earlier snapshot is still current. Preserve learned levels, unlocked nodes, skill-point calculations, prerequisites, purchases, storage/sync, saved equipment and existing user data, except for the explicitly approved feature modifications in this brief. Follow repo branch, privacy, test and deployment requirements. Never use real customer data or the real cloud in tests.

**Skill level I/II/III, the app's T0–T8 tier, item rarity and Legendary/Mythic cosmetic stage are distinct concepts.** The skill's learned level governs its mechanics. A user's current tier, chosen skin and legitimately equipped cosmetic stage determine that object's appearance. Previewing an unowned skin, unlearned skill, different level, tier or stage must never buy, unlock, spend points or alter actual equipment, earned progress or saved settings. Retain default looks and support old saves. Each learned skill can be individually disabled and re-enabled without deleting its purchased level (148, 243).

This brief includes both visual changes and **approved new mechanics** such as patterns, saved routes and target selection. They are not merely cosmetic. Keep existing behaviours and level limits except where the owner explicitly approved a replacement, especially Boost III in item 159. Additional controls should have a sensible default so the original quick action remains possible (246). Make phone and desktop interactions discoverable, cancellable and accessible. Do not interfere with forms, scrolling, the asteroid slingshot or other app controls. Respect existing sound settings and preserve main visual identity/effect in the existing lighter mode.

### Catalogue and control conflicts

At an earlier snapshot, `source/src/hub/script-117-r312-tree.js` defined the following branches and three-level skills. Re-inventory the current code and include any subsequently added skills rather than assuming this historical list is exhaustive.

- Asteroid — a1 Split, a2 Multiply, a3 Shatter, a4 Meteor call, a5 Ricochet aim, a6 Magnet (PC), a7 Twin.
- Rocket — r1 Flight paths, r2 Boost, r3 Dock, r4 Wingmen, r5 Missiles, r6 Landing flag.
- Moon — m1 Pin orbit, m2 Link lines, m3 Gravity touch, m4 Moonlet fling, m5 Lasso, m6 Deflector.
- Portals — p1 Portal gun, p2 Carry-through, p3 Cross-section, p4 Portal storm, p5 Exit shower, p6 Stable portals, p7 Portal chain, p8 Mothership ring, p9 Collapse, p10 Reverse flow, p11 Mirror.
- Economy — e1 Crate luck, e2 Theme discount, e3 Longer undo, e4 Shard forge, e5 Deal reroll, e6 Layaway.
- Collection — f1 Equip slots, f2 Trophy shelf, f3 Slot unlocks, f4 Loadouts, f5 Set unlocks, f6 Showcase card.

At that snapshot Magnet used Alt and an approved PC portal-gun proposal used Alt plus left-click. Resolve conflicts with clearly distinct, rebindable controls and maintain normal clicking (50, 197–198, 247). The earlier phone gun G2 aiming redesign was a proposal awaiting approval, and G5/G7 answers were ambiguous. Do not treat those separate gun decisions as newly approved solely by this skill-tree brief. Existing portal controls must remain usable. Boost III's displayed cracked-box effect conflicts with repository notes that disabled section cracks; the owner explicitly approved the Boost wake replacement in 159 and its interaction in 209. Preserve the rest of Boost's functionality and do not restore disabled cracks.

Design timing, limits, default selections, saved route counts, optional control positions and other unspecified details should be resolved by examining actual application behaviour and using maintainable, reversible choices. Document choices in the feature status. Avoid silent gameplay rule changes, uncapped recursive chains, repeated charges or ambiguous state. When an approved feature cannot be implemented exactly, report what remains and why, rather than substituting a visual-only placeholder or claiming completion.

### Approved remodel of each skill and shared tree — 1–52

1. Split — separate along the equipped material; ice, metal and crystal split appropriately. Every piece keeps a smaller coherent version of the skin and its relevant effects.
2. Multiply — copies form from the original material, retaining recognizable core, markings, colour and clear entry/fade.
3. Shatter — copies hitting moon break into material-specific shards; higher-level fire lines and further breaks match the skin.
4. Meteor call — showers reflect equipped asteroid design and land at the chosen location; larger and chained showers visibly differ.
5. Ricochet aim — guide originates at real asteroid centre, marks predicted bounces, has a clear endpoint and stays legible.
6. Magnet — show skin-compatible pull field/line, swirl and release fling attached to actual asteroid.
7. Twin — twins retain equipped skin and effects; show a short connection when swapping.
8. Flight paths — equipped rocket hull/engine/trail follows recognizable loop, figure-eight, comet arc and drawn route.
9. Boost — engine-origin boost ring matches rocket design.
10. Dock — docked mini rocket retains equipped look; slingshot originates at actual docked rocket; launched rocket and carried asteroid stay aligned.
11. Wingmen — smaller versions of equipped rocket, engines and trails; clear formation and missiles.
12. Missiles — rocket-themed visuals with clear launch points, paths and impact at all counts.
13. Landing flag — rocket-themed pole/fabric/light; meteor pulse and later portal originate at the actual flag.
14. Pin orbit — subtle skin-matched marker shows affected pinned moonlets.
15. Link lines — attach to actual moonlet centres, reflect equipped looks; show pulses and smooth cage formation.
16. Gravity touch — show field at finger/cursor and connection to affected asteroid, using its material/colour.
17. Moonlet fling — preserve each moonlet's surface, rings and trail; keep individual paths clear.
18. Lasso — loop follows gesture, closes around selected moonlets and preserves visible selection.
19. Deflector — show true asteroid/moonlet contact and outgoing skin-specific reflection and sparks.
20. Portal gun — approved Crescent cannon, actual muzzle, colour indicators and equipped gun skin; keep shot and preview aligned. Respect separately unresolved gun decisions.
21. Carry-through — asteroid, rocket or moonlet retains exact skin, tier and attached effects across entry/exit; trails terminate/restart at portals.
22. Cross-section — preserve paired portal appearance/colours and clearly indicate each portal's section.
23. Portal storm — temporary exits use lighter equipped-portal design with readable creation/removal.
24. Exit shower — sparks, rocks, meteors emerge from actual exit and direction, reflecting portal and travelling object.
25. Stable portals — subtle stable-state frame detail and identifiable pairs.
26. Portal chain — brief connecting flow shows travel while preserving portal and object skins.
27. Mothership ring — equipped portal frame expands around actual moon/moonlet; pull, shower and outgoing effect share its design.
28. Collapse — portal frame draws inward to skin-specific black hole; higher-level burst and meteors originate at real collapse point.
29. Reverse flow — short internal flow clarifies exit direction; high-level sparks match portal.
30. Mirror — unpaired portal retains frame with reflective interior and angle-correct contact flash.
31. Crate luck — show learned bonus against relevant actual odds and crate-themed tree visual.
32. Theme discount — show actual original/discounted prices and selected-theme visual.
33. Longer undo — show real eligible purchase undo time and learned duration.
34. Shard forge — dark celestial forge, real selected-item art, accurate cost and result before forging.
35. Deal reroll — show old/new deal, remaining uses and actual item artwork.
36. Layaway — identifiable held item, held price and remaining time.
37. Equip slots — clearly show unlocked/locked ability slots and their contents.
38. Trophy shelf — actual owned item art; level controls capacity.
39. Slot unlocks — owned-item progress and existing six-slot cap.
40. Loadouts — previews of asteroid, rocket, moonlet and portal looks; show resulting selection on apply.
41. Set unlocks — required items, missing/completed markers and actual reward preview.
42. Showcase card — actual equipped looks, colour-matched learned shimmer and image export matching viewed card.
43. Constellation tree — retain constellation layout; distinct celestial branch identities and recognizable skill symbols.
44. Levels I/II/III — visual progression and previews of additions before spending skill points.
45. Skin-aware demonstrations — replay skills with equipped/default looks and chosen cosmetic stage.
46. T0–T8 integration — skill effects align with current skin, companion, crown, counter and badge.
47. Combined skills — e.g. Split, portals and deflection preserve individual skins and comprehensible effects.
48. Readability — use shape, motion and position as well as colour against bright/dark backgrounds.
49. Safe preview — demonstrations do not buy, spend points or mutate equipment.
50. Phone/PC controls — protect gestures, buttons and fields and resolve Alt conflict.
51. Accurate descriptions — reconcile visible text with actual skill behaviour; Boost III replacement is explicitly approved in 159.
52. Performance/lean mode — preserve main skill motion and skin identity with fewer secondary particles.

### Approved deeper effects and UI — 53–100

53. Split follows visible surface; pieces carry coherent portions of surface pattern and become complete smaller objects.
54. Split progression clearly separates two, three or four visible pieces.
55. Multiply copies emerge from equipped material, follow real paths and fade without detached trails.
56. Mark the original subtly while copies retain the same skin, tier and stage.
57. Shatter originates at actual moon contact; shard shapes/trails match material.
58. Meteor call shows chosen target, incoming meteors and ordered chained landings.
59. Ricochet aim distinguishes first, second and third bounce and endpoint.
60. Magnet shows range/pull, actual asteroid swirl and release.
61. Twin swap uses a brief connecting line and pulses at new positions.
62. Flight paths preview loop/figure-eight/comet route around actual moon before launch; guide fades during flight.
63. Drawn path follows the gesture, identifies start and fades after flight.
64. Boost ring expands from actual equipped engine; existing trail continues through it.
65. Dock stays attached to the moon rim through movement/scale, maintaining rocket identity.
66. Wingmen remain individually readable and transition along smooth paths.
67. Missiles originate at real visible rocket launch points and turn without passing through hull.
68. Landing flag reflects rocket and remains attached to actual moon surface.
69. Pin marker follows each pinned moonlet and updates when the pinned set changes.
70. Link pulses travel directionally between actual moonlet positions.
71. Link cage draws sequentially and gently lights its complete shape.
72. Gravity touch shows field and when the asteroid enters reach.
73. Fling shows each moonlet's path and skin-specific contact.
74. Lasso highlights selected moonlets and makes the current-level selection clear.
75. Deflector flash is placed at true contact, outgoing trail follows reflection.
76. Carry-through shows approach, entry and partner exit with object/effects intact.
77. Cross-section shows matching pair markers and portal colours/skin.
78. Portal storm temporary exits appear clearly and fade cleanly.
79. Exit shower fans from the real exit and orientation with portal styling.
80. Stable state shows quiet detail and pair number.
81. Chain illuminates each pair in travel order and final exit.
82. Mothership ring tracks moving/scaling moon or moonlet host.
83. Collapse shows build-up, pull, black-hole state and final burst separately.
84. Reverse flow indicates actual outgoing direction.
85. Mirror surface follows angle and bounce flash is at contact.
86. Crate luck compares current actual odds and next-level odds.
87. Theme discount shows original/current prices and next-level discount.
88. Longer undo shows actual eligible-purchase expiry and reflects learned level.
89. Forge previews item/result and real cost before action.
90. Reroll/layaway show remaining uses, held price/expiry while maintaining selection.
91. Ability slot progression shows current slots, equipped abilities and next requirement.
92. Trophy shelf allows choosing which owned items occupy unlocked spaces.
93. Loadouts show compact item previews before application.
94. Set progress shows completed/missing pieces and real reward.
95. Showcase card previews complete card including equipped looks/shimmer before saving image.
96. Each skill shows current level, next addition and actual skill-point cost.
97. Safely demonstrate learned skill combinations with chosen skins/tiers.
98. Every path, ring, trail and flash stays attached to its actual source.
99. Phone tree has clear branch labels, selectable nodes and usable detail panel.
100. Cover all skills at levels I–III with default and equipped looks, phone/PC and lean mode.

### Approved higher-level mechanics — 101–150

101. Split III pieces return and re-form original, carrying their individual skin details.
102. Multiply III copies briefly form around original then continue individual paths; original identifiable.
103. Shatter III shard reaching another copy can trigger its shatter; show the chain. Preserve valid copy limits and avoid unbounded retriggering.
104. Meteor call III marks several locations in order; chained showers hit them sequentially with asteroid material.
105. Ricochet III shows full three-bounce destination, adjustable by aim.
106. Magnet III shows directional release from magnetic swirl.
107. Twin III two twins briefly orbit original before mirrored paths; collision/swap stays visible.
108. Flight paths III saves a small number of drawn routes for later selection; choose and document capacity without silently discarding saved routes.
109. Boost III shows a launch timing marker; a well-timed tap has stronger visual response and more elaborate boost effect. Do not infer an unapproved numeric reward.
110. Dock III lets user select direction when launching rocket carrying asteroid.
111. Wingmen III offers close triangle, wide arc or line before launch with equipped rocket look.
112. Missiles III lets user tap moon target for convergence.
113. Landing flag III previews equipped portal skin and intended partner before placement.
114. Pin orbit III selects which moonlets are pinned, up to the learned-level allowance.
115. Link lines III tap on linked moonlet sends visible pulse around cage in sequence.
116. Gravity touch III shows reach, moves with input, and pushes nearby asteroid on release.
117. Moonlet fling III offers line or widening-fan formation for all eligible moonlets.
118. Lasso III lets a user drag after loop to choose selected group's fling direction.
119. Deflector III shows predicted reflection when aiming near an orbiting moonlet.
120. Portal gun III offers selector for available pairs and which pair to place/replace.
121. Carry-through III object trail resumes from real exit in outgoing direction.
122. Cross-section III shows map of sections holding each saved pair, with colours and skin.
123. Portal storm III lets user choose a focus region for random exits.
124. Exit shower III directs meteor shower outward from actual exit angle.
125. Stable portals III allows short labels for persistent pairs.
126. Portal chain III previews order of pairs including closed-loop ending.
127. Mothership ring III shows reach and partner exit when aiming/inspecting.
128. Collapse III shows time remaining and reach before final burst.
129. Reverse flow III previews outgoing direction and level speed change.
130. Mirror III previews bounce from actual portal angle.
131. Crate luck III compares base/current bonus/result odds for selected crate.
132. Theme discount III shows actual shop-point savings per theme.
133. Longer undo III lists eligible purchases and remaining time.
134. Shard forge III filters forgeable items by rarity and shows actual discounted shard cost.
135. Deal reroll III shows deals received this week and uses remaining; retain truthful local/synced history if existing data permits.
136. Layaway III has shelf of held items, locked prices and expiry.
137. Equip slots III manages unlocked slots, equip, replace and remove.
138. Trophy shelf III allows arranging nine displayed items and choosing a celestial background.
139. Slot unlocks III shows progress to next slot and six-slot cap.
140. Loadouts III names six loadouts and previews skins/abilities before apply.
141. Set unlocks III shows all set pieces, missing ones and actual reward preview.
142. Showcase card III arranges asteroid/rocket/moonlet before exporting the image.
143. Each skill's level-III unlock has a brief distinctive demonstration.
144. Play equivalent action at I/II/III for comparison before upgrading.
145. Preview two learned skills together using equipped skins safely.
146. Skill history shows learned skills/levels and explanation of current skill-point total. Do not fabricate historical dates where unavailable.
147. Branch overview shows skills, learned levels, next available skill and cost.
148. Individually disable/enable an already learned skill without losing the purchased level.
149. Safe practice area for aim, lasso, portal routes and rocket paths, isolated from real points, equipment and app progress.
150. Every higher skill uses equipped skin, chosen stage and applicable tier, readable on phone.

### Approved level-III improvements — 151–200

151. Split III re-formed asteroid continues along user-chosen direction after approved coordinated return.
152. Multiply III user chooses copies spreading or converging to a selected point; original identifiable.
153. Shatter III chain visibly travels through nearby copies using skin material. Do not create unbounded chains.
154. Meteor III shows planned order of landing points before chained showers.
155. Ricochet III shows full three-bounce route and endpoint with existing slow-motion aim.
156. Magnet III previews projected path before directional release.
157. Twin III previews twins' mirrored routes and swap points.
158. Flight paths III has visible saved-route library with preview around current moon.
159. Replace obsolete Boost III cracked-box effect with boost wake following rocket and briefly lighting nearby celestial objects. Keep earlier levels and current approved timed-boost behaviour.
160. Dock III shows visible connection between rocket and carried asteroid and release point on selected route.
161. Wingmen III chosen formation splits into distinct target paths then reforms.
162. Missiles III briefly previews selected target/eight paths, followed by coordinated arrival.
163. Landing flag III allows intended partner selection and shows outgoing portal direction.
164. Pin orbit III chooses pinned moonlets and adjusts their positions along existing orbits for stable arrangement.
165. Link lines III sends a pulse through every linked moonlet and back to starting point.
166. Gravity touch III movable field shows reach and predicted push direction before release.
167. Fling III previews line/fan paths before group launch.
168. Lasso III highlights selected group and individual outgoing paths while choosing fling direction.
169. Deflector III shows the first path segment after predicted reflection, with equipped effects at contact.
170. Portal gun III compact pair manager shows both ends and identifies which placement will be replaced.
171. Carry-through III preserves skin/stage/tier/attached pieces through actual traversal of all supported object types.
172. Cross-section III saved route map inspects pairs without moving portals.
173. Storm III shows boundary of selected focus region as exits appear within it.
174. Exit shower III launches meteors in a formation suited to portal skin and angle.
175. Stable portals III pair library shows labels and locates each end in its section.
176. Chain III lets user arrange available pair order and preview full route.
177. Mothership III previews reach, pull path and partner exit.
178. Collapse III shows countdown/reach and distinct pull, final burst and meteor shower.
179. Reverse III previews actual direction/speed and uses skin-specific exit sparks.
180. Mirror III combined with aiming shows predicted portal reflection and next path segment.
181. Crate luck III shows final odds after active luck/pity rules, with applicable guarantee explanation.
182. Theme discount III shows actual current price and, where data exists, points saved on prior themes. Do not invent history.
183. Undo III central list shows all eligible purchases, remaining time and returned amount.
184. Forge III shows item/effect preview, final shard cost and resulting balance before committing.
185. Reroll III shows current deal before, actual new deal after and remaining uses.
186. Layaway III manages held items and shows locked prices/expiry.
187. Ability slot overview shows unlocked slots, item and triggered effect.
188. Shelf III arrange nine items and open details from shelf.
189. Slot unlock III shows owned count, next requirement and six-slot cap.
190. Loadouts III previews selected asteroid, rocket, moonlets, portal and abilities before applying.
191. Sets III shows collection map, missing items and real in-app reward.
192. Showcase III allows composition, motion preview and selection of frame saved as image.
193. Every level III has a recognizable named visual moment in actual use that reflects equipped skins.
194. Review every highest level whose only change is count/duration and prepare a specific additional feature for owner approval. Items whose mechanics are already explicitly approved here should be implemented; do not invent new unapproved gameplay rules for others.
195. Show current vs next level, actual behaviour, cost and equipped-skin effects before purchase.
196. Combination practice explains each skill's contribution and expected object route.
197. Per-skill details show current phone/PC controls and cancellation.
198. Resolve conflicting controls, make them clearly distinct and rebindable, preserve normal UI controls.
199. Preserve learned levels and existing effects unless the owner approved a specific replacement such as 159.
200. Review every skill at highest level and its skin-specific effects on phone and PC, recording gaps.

### Approved further improvements — 201–250

201. Split III offers fan, cross or same-path/different-angle pattern for four pieces before release.
202. Multiply III retains chosen formation while travelling, separates at selected point.
203. Shatter III briefly marks next copy in a chain.
204. Meteor III saves an ordered landing pattern and replays it adapted to screen size.
205. Ricochet III continues predicted guide through moonlet reflection or portal where the actual mechanics support it.
206. Magnet III adjusts orbit around cursor/finger before chosen release direction.
207. Twin III shows expected meeting/swap point and post-swap paths.
208. Flight paths III edits part of a saved route without redrawing entire route.
209. Boost wake briefly illuminates passing moonlets/portal rims in equipped rocket colours.
210. Dock III lets user choose a release point along carrying route.
211. Wingmen III chooses starting and second in-flight formations.
212. Missiles III chooses convergence on one point or spread around selected point.
213. Flag portal preview shows both portal ends and outgoing direction before placement.
214. Pin III saves chosen moonlets and positions as part of an existing loadout where applicable.
215. Link III chooses clockwise/anticlockwise pulse direction.
216. Gravity III offers round or longer narrower field with visible reach.
217. Fling III offers simultaneous or short staggered group launch.
218. Lasso III can remove a moonlet from selected group before choosing direction.
219. Deflector III previews multiple moonlet reflections when actual positions/mechanics allow.
220. Portal pair selector shows equipped frame sample for each pair.
221. If current mechanics permit an asteroid companion to travel through a portal, keep its relative position coherent at both ends. Do not silently add companion traversal where unsupported.
222. Cross-section map labels the section names for each pair.
223. Storm III shows remaining duration and provides early end.
224. Exit shower III offers narrow/wide meteor formation aligned to exit.
225. Stable III saves a labelled portal-pair arrangement and restores it later without silently overwriting an existing arrangement.
226. Chain III numbers pairs in chosen order and highlights current step.
227. Mothership III identifies moon or specific moonlet host and keeps marker attached.
228. Collapse III previews the expected outward burst direction for nearby objects.
229. Reverse III uses visibly distinct incoming and outgoing path lines.
230. Mirror III + Ricochet aim shows unified screen-edge and portal reflection guide where learned and supported.
231. Crate luck III shows eligible openings remaining until applicable pity guarantee using real current rules.
232. Theme discount III compares two actual theme previews/prices.
233. Undo III sorts eligible items by soonest expiry.
234. Forge III previews selected item's real effect before forging.
235. Reroll III keeps current deal/remaining uses visible while browsing.
236. Layaway III shows small in-app notice when held price nears expiry.
237. Ability slot manager summarizes trigger per equipped ability.
238. Shelf III selecting an item shows name, rarity and equipped stage.
239. Slot unlock III shows owned items still needed for next available slot.
240. Loadout III shows which currently equipped items/abilities would change before apply.
241. Set III locates relevant shop/crate info for missing item where available.
242. Showcase III allows a dark celestial background/lighting suitable for displayed items.
243. Individually enable/disable each learned skill without losing purchased levels; safe defaults preserve previous behaviour for old saves.
244. Practice reset restores practice-only state without mutating actual equipment, points or progress.
245. Explain which learned skills are needed for a combined action.
246. Higher-level pattern/formation controls have sensible defaults and remain optional for quick actions.
247. Per-skill guide shows actual phone/PC controls including cancellation.
248. Effects on copies, wingmen, moonlets and portals follow equipped skin, applicable stage and tier.
249. Remember saved routes, formations and labelled pairs using existing storage/sync as appropriate; document device-specific vs synced choices and preserve previous data.
250. Verify each level-III skill on its own and relevant combinations with default/equipped skins on phone and PC.

### Implementation and acceptance requirements

1. Build a current inventory of every branch, node ID, I/II/III behaviour, unlock, controls, implementation files, test entry points and approved items that apply. Preserve existing node IDs, level purchases, skill-point costs/prerequisites, historical state and existing non-conflicting behaviour. Map each approved item 1–250 to implementation and verifiable acceptance; explicitly inventory any newly registered skills and document whether their remodel is covered.
2. Separate real app state from practice/preview. Skill previews, comparisons and practice must never buy/respec, spend currency, grant rewards, alter real progression, saved equipment, portal arrangements or user entries. Saving actual user-chosen routes/formations/loadouts must be explicit, persist reliably, survive reload and sync according to existing rules, and not erase unrelated state. If existing data lacks history, explain the limitation rather than fabricating it.
3. Implement the approved mechanics with actual events and controls, not only animations or descriptions. Keep new optional menus/defaults accessible, cancel-safe and usable with touch, pointer and keyboard. Handle rapid input, out-of-bounds gestures, repeated activation, resize/scroll/orientation, missing partners/targets and disabled skills; clean up timers, overlays and temporary objects. Preserve currently configured limits and prevent runaway chain reactions.
4. For each real effect, verify the moving actual object's skin, material, stage and tier follow its correct centre, shape, orientation, contact, depth and portal entry/exit. Check default, old, generated, Common, Rare, Epic, Legendary and Mythic looks when available. Preserve count/labels, fire/trail, companions and effects even during combinations, rapid transitions and lean mode. Show honest unavailable/unfinished state when an item or stage is not yet implemented.
5. Exercise each branch and each level, especially all level-III new controls, actual interactions and relevant two-skill combinations, on PC and phone-sized viewports. Test valid/invalid targets, cancellation and conflicts, safe defaults, enable/disable and reload, old saves, saved routes, loadout apply/preview, portal persistence, sound preference, skill purchase and respec invariants, currency/undo/forge/crate odds and duplicate protection. Ensure previews cannot change points, ownership, sync data or real customer records.
6. Use the repository's fake-cloud harness; never run tests against real customer cloud data. Run relevant existing tests sequentially and add targeted regressions where needed. Visually inspect motion sequences with real recordings/frame sheets, not solely nonempty canvas checks. Report simulated viewports separately from real iPhone/Windows tests and distinguish actual test results from proposed checks.
7. Provide an honest status for each item 1–250 and each skill/level: built, automated test, visually reviewed, incomplete and not tested. Note the specific reason for missing work. Item 194 requests further owner-approved proposals where no new rule was specified; report these separately. Preserve the separately unresolved G2/G5/G7 portal-gun and upgrade-economy decisions from earlier owner notes. Never claim full completion merely because a skill was labelled built or its visual preview exists.

---

## Appendix E — approved shop-effects brief

## Shop and existing rarity improvements — implementation brief

### Request and status

Implement all 170 numbered improvements below. Abi approved items 1–146 explicitly and requested that the final group 147–170 also be included. These are requested changes, not a claim that they are already built or tested. Preserve each requirement even when several overlap. Combine related work in implementation, but verify each numbered item and record any incomplete item honestly.

The normal/default asteroid must receive every applicable alignment, rotation, movement, trail, impact, fire, layer, counter, tier badge, visibility and performance improvement alongside equipped looks. Keep its recognizable appearance and its existing tier behaviours. Common, Rare and Epic item designs must retain their distinct identity. New Legendary and Mythic designs will be discussed separately. Item 107 asks that the existing shop accommodate those future designs.

Start by reading the current repository `AGENTS.md` and `CLAUDE.md`, the latest shop implementation and its feature notes. Earlier inspection of R349 located artwork and item definitions in `source/src/hub/script-144-r349-art.js`, the showroom in `script-145-r349-showroom.js`, runtime overlays in `script-146-r349-runtime.js`, style in `style-73-r349-showroom.css`, and integration with the existing asteroid, rocket and portal systems. Verify these paths and current behaviour against the latest main before editing, as the repository may have changed.

Abi supplied a phone screenshot in which the Stormheart preview showed a bright effect apparently separated above the asteroid and its fragments, with a trail ending nearby. A single still does not establish which layer is incorrectly positioned. Reproduce the actual moving scene and diagnose the source before correcting it. Include orbit, held, launch, impact, return, scrolling and portal transitions in the investigation. Fix the underlying position, scale, coordinate-space, timing or layering cause and apply the same checks to other skins and the default asteroid. Preserve the existing physics, saved data, controls and preview safety.

Keep the dark celestial look, chosen palette and readable text. Support phone and PC, including touch, keyboard and existing reduced/lean mode. Use the existing fake-cloud test setup and repository rules. Do not change purchase prices, balances, ownership, equipment, rarity, existing items, portal physics, skill behaviour or daily-shop rules unless necessary to implement an explicitly approved UI behaviour. Consult the user if a required product decision cannot be derived from the existing app.

### Alignment, preview and visual quality

1. Keep Stormheart's bright core, fragments and energy arcs anchored to the moving asteroid centre throughout orbit, flight and impact.
2. Attach the trail to the correct edge of the moving object with no visible gap, following its actual path.
3. Keep the asteroid number and tier marker consistently positioned relative to the rock as it moves, rotates and changes size.
4. At moon impact, brighten Stormheart's core and send energy through its fragments at the contact point, then settle naturally.
5. Check alignment of every Common, Rare and Epic asteroid and moonlet in orbit, held, flight and return states, including artwork, rings, particles and counters.
6. Scale fragments, rings, trails and glow with their object on different phone sizes and PC.
7. Anchor rocket exhaust to actual engines, including each of Twinflare's two separate engines.
8. Keep Tidal ripples and Shattered Horizon fragments centred on and rotated with their portal, on entry and exit from either direction.
9. Establish readable, consistent layering of core, fragments, trails, glow and number.
10. Make the mobile live-preview bar slimmer and place it so it does not cover the item or Add button.
11. Allow the existing timed live preview to be paused or extended, with a clear Back to shop action.
12. Show a concise context-specific prompt where useful, such as Watch the impact or Drag to launch.
13. Show older existing items' actual appearance in cards and large previews, including their original effects where applicable.
14. In comparison, use the same display scale, angle and lighting for the selected and equipped items.
15. Returning from a live preview restores selected item, category, rarity filter and list position.
16. Make Common, Rare and Epic filter selection clearly distinct using silver, blue and purple respectively while retaining each item's own colours.
17. Complete distinct assembly entrances for Night Cathedral, Phantom Orbit and Shattered Horizon.
18. Improve Common Basalt cracks, Froststone mineral patches and Ironstone metallic flecks so they read while turning, with restrained effects.
19. Make Glacier Core's cold light, Emberforge's embers and Verdant's branching veins distinct and visible in motion against the starfield.
20. Make Eclipse Citadel's arches, Stormheart's fragments and Astral Bloom's blades clearly separated and readable around their cores.
21. Make Halo's broken ring and Orrery's moving rings recognizable at their actual small in-app size.
22. Give the small Add-flight rocket the correct skin-specific trail in addition to its hull and flame.
23. Make trails react naturally to speed and direction while fragments and rings remain attached to their core.
24. Check all effects against two-colour themes, including a red-and-purple background, preserving the look's own colours and readability.

### Motion, materials and showroom

25. Turn the item naturally with its movement, keeping markings and attached details in object space. Include the normal asteroid and its relevant improvements.
26. Fade trails progressively: new particles begin close to the item and become smaller and dimmer as they fall behind, preserving each look's identity.
27. Keep overlapping glows, core, fragments and particles distinguishable instead of washing into a single bright mass.
28. Give moon impacts a brief visible compression or jolt and a smooth settle, with the counter readable.
29. Let Stormheart's fragments lag slightly on acceleration and return to position around the core.
30. Give Eclipse Citadel's arches thickness and core-lit inner edges so they read as solid structures.
31. Open Astral Bloom's blades in sequence on impact, close gently and emit particles from between blades.
32. Render Glacier Core ice as layered blue-white seams with dark rock underneath and light travelling through them.
33. Vary Emberforge's molten crack brightness individually and let embers emerge from hotter areas.
34. Let light travel through Verdant's branching veins from centre outward, with small orbiting fragments.
35. Give rockets distinct launches: Dust Trail leaves a soft cloud, Comet Lance accelerates into a narrow streak, Twinflare ignites its two engines in quick succession.
36. Briefly brighten the portal crossing point, oriented to each portal's angle.
37. Provide a replayable, item-specific action demonstration, such as impact, launch or portal crossing, in inspection.
38. Provide showroom zoom to examine details and a reset to the normal view.
39. When scrolling a phone item list, offer a compact selected-item strip that returns to the large display when tapped.
40. Update the selected-card glow immediately and transition the large view to the chosen item responsively.
41. Show a short accurate description of each item's defining visual feature beside its large view.
42. Clearly identify both selected and equipped item names and rarities during comparison while keeping displays aligned.
43. Allow inspection and comparison of Daily Shop offers without losing place or refresh information.
44. Use consistent, distinct owned and equipped labels across the shop, Daily and Collection.
45. On return from live preview, gently restore the shop around the same selected item.
46. Allow an owned item's equip presentation to be replayed without changing equipment repeatedly.
47. Balance each look's glow against readable surface detail and silhouette.
48. Retain each look's recognizable shape and signature effect in existing crash-recovery/lean mode using a simpler effect when needed.

### Normal asteroid, flight and shop usability

49. Make asteroid surface rotation match travel, then ease into a natural resting/orbit pace.
50. Curve trails along the actual travelled path through fast turns.
51. Place moon-impact flash and debris at the real point of contact, including a partly off-screen moon.
52. Refine the normal asteroid's shading, texture and edge lighting as a solid rock consistent with the celestial scene.
53. Attach the normal asteroid's existing fire and tier effects to its surface and orient them with movement.
54. Render asteroids, moonlets, glows and trails convincingly in front of and behind the moon, in the correct depth order.
55. Smoothly settle the visible object and all effects together as it enters, leaves or returns to orbit.
56. Maintain asteroid readability over bright and dark moon areas with suitable outline or edge light, preserving item colours.
57. Keep the tier badge positioned and readable through movement, scaling and effects, including for the normal asteroid.
58. Centre and maintain contrast for the asteroid counter without obscuring its skin.
59. Keep Halo and Orrery rings centred and smoothly animated through movement, direction changes and depth passes.
60. Grow rocket flame from the engine at launch and fade it naturally at the end of flight.
61. Give Tidal a slow idle ripple and stronger traversal wave; Shattered Horizon fragments drift slowly, spread on traversal and settle.
62. Preserve equipped shape, position and effects wherever a look is meant to appear across app sections.
63. Turning an item in the showroom rotates its attached features as a coherent object.
64. Provide inspection pause, turning while paused and resume.
65. Compare selected and equipped items performing equivalent motion in sequence.
66. Explain locked, unaffordable, crate-only and already-equipped states next to the relevant actions.
67. Give empty category/filter results a concise message and a way to clear the filter.
68. Fit long names elegantly in cards and preview controls on small screens without covering artwork.
69. Mark owned and equipped items distinctly and consistently on cards, including Daily.
70. Remember category, rarity and selection when the shop is reopened in the same session.
71. Add a live countdown alongside the Daily Shop refresh time without disturbing the viewed item.
72. Add a faint item-coloured light behind the showroom object, keeping the dark starfield continuous.
73. Choose display scales suited to each category so details are visible without implying equal physical size.
74. Adapt phone layout so the item is large enough to inspect and name, price and actions remain reachable without overlap.
75. Provide a clear exit from close inspection and restore selection and scroll position.

### Further visual and interaction polish

76. Rotate surface markings with the asteroid while independently orbiting fragments retain their own motion.
77. Ease changes in rotation and trail response as asteroid speed changes.
78. Give foreground fragments such as Stormheart's a subtle shadow or darkening on the core.
79. Scatter skin-appropriate impact debris from the actual contact area.
80. Give the normal asteroid its own rock-dust impact burst, scaled by its existing tier.
81. Shorten the trail and settle effects smoothly as the asteroid returns to orbit.
82. Keep counter and attached details stable while dragging, and preserve aim-path visibility around effects.
83. Keep decorative particles and trails from making form controls or clock difficult to read or use.
84. Resume equipped-object motion smoothly after opening/closing the shop or switching sections.
85. Keep multiple moonlets and their rings/effects visually distinguishable while orbiting.
86. Allow a subtle brief mutual glow as an asteroid passes a moonlet, without changing physics.
87. Curve the incoming trail slightly toward a portal and start an exit trail at the other opening in the outgoing direction.
88. Maintain portal rim visibility against bright glows and dark backgrounds.
89. Allow separate replay of applicable idle, flight, impact, launch and traversal effects in inspection.
90. Offer a live-size view alongside the large showroom display.
91. Allow comparison against black starfield and the current Day End moon background.
92. Make drag rotation smooth with brief momentum after release and a reset control.
93. Suit the selection transition to the item: asteroid enters orbit, portal opens, rocket glides into position.
94. If shop sounds are enabled, use distinct short rarity sounds and appropriate item-specific sounds. Respect existing sound settings.
95. Provide a readable detail panel with category, rarity, ownership, price/acquisition method and visual-effect description.
96. On successful purchase, briefly reveal the item and clearly offer Equip and Keep browsing.
97. Show the remaining undo time alongside an eligible purchase and make the existing undo action accessible.
98. Offer a way to locate an owned item in Collection when opening it from Daily or search where supported.
99. Provide sorting by rarity, name, price and owned status while preserving category and rarity filtering.
100. Show wishlist item price, ownership and whether it appears in today's Daily Shop.
101. Animate card rearrangement gently when filters change and move the selected rarity accent through the controls.
102. Keep the selected card clearly connected to the large display even while scrolling.
103. Finish or shorten a running entrance when selecting another item so rapid browsing responds immediately.
104. Make the preview countdown compact as a progress ring or line, retaining labelled pause and return actions.
105. Preserve inspection angle and zoom on return from live preview during the same shop visit.
106. Keep descriptions accurate and specific to the effects actually implemented.
107. Ensure the shop can accommodate larger artwork and unique future Legendary and Mythic animations; do not invent those designs in this task.
108. Keep shape and signature effect recognizable in busy scenes while limiting excess particles and repeated drawing.

### Effects, item details and state

109. End the incoming trail at a portal and start a fresh trail at the exit; never draw a line between the two portals.
110. Preserve asteroid rotation, counter, fragments and skin together through teleportation, with effects following the outgoing direction.
111. Give each impact reaction a clear start, brief peak and smooth fade.
112. Blend or restart closely repeated impacts cleanly without accumulating flashes into a large glow.
113. Emit particles from appropriate materials: Glacier Core ice seams, Emberforge molten cracks and Astral Bloom blades.
114. Give Ironstone flecks individual changing reflections as it turns.
115. Let Froststone's cool dust follow movement and disperse as it slows.
116. Warm Basalt's cracks briefly on impact and return them to the faint-red idle state.
117. Improve Quiet Orbit with varied crater sizes and soft readable lighting at actual size.
118. Light the distinct ends of Halo's broken ring so its gap remains visible.
119. Give Orrery rings individual angles and speeds with clear fragment paths.
120. Add slow layered depth beneath Tidal's idle portal surface.
121. Give Shattered Horizon fragments recognizable stable shapes and orbital places; spread and settle them on traversal.
122. Make Phantom Orbit's translucent echo follow its recent path and dissolve into its star trail.
123. Open Night Cathedral's engine rings in sequence on launch and close smoothly at flight end.
124. Use a consistent lighting direction relative to the moon or nearby glow.
125. Shape the faint showroom backdrop light to suit the selected item's silhouette.
126. Offer full-screen phone inspection with accessible turn, zoom and effect controls.
127. Offer slow-motion effect playback and return to normal speed.
128. Explain which object each look changes and which interaction reveals its effect.
129. Identify a temporary live preview clearly and preserve the saved equipped item.
130. On preview interruption or app exit, restore saved equipment when the user returns.
131. After purchase, update card and detail ownership in place without resetting list position.
132. Compare the same action for selected and equipped items, e.g. flight against flight.
133. Offer comparison with the normal/default look where the category supports it.
134. When no item is equipped, show and label the normal appearance in comparison.
135. Reflect wishlist additions/removals immediately in the card and Wishlist without losing selection.
136. Mark Daily offers owned, available, unaffordable or expired with refresh countdown nearby.
137. Keep buttons and art stable as price, countdown or ownership labels update.
138. Keep long item lists smooth and responsive, retaining filters and selected item.
139. Support phone landscape with a suitable showroom/list layout and accessible actions.
140. If a shop control uses text input, keep the focused field and relevant actions visible above the keyboard.
141. Carry current orientation into and out of close-up inspection.
142. Ensure Epic silhouettes remain distinctive even when glows are dimmed.
143. Differentiate Common, Rare and Epic cards through material, framing and motion as well as readable labels and colours.
144. Maintain rarity-label contrast against any selected palette and starfield.
145. Explain unsuccessful actions near the relevant control and preserve selection.
146. Start purchase, equip, launch and impact feedback only when the corresponding action actually succeeds.

### Final approved additions

147. Keep trails smooth when an object moves partly off-screen and returns, following the visible path.
148. Keep asteroid artwork, counter, badge and effects aligned while the surrounding page scrolls.
149. Align held/launch touch feedback with the visible rock and any larger Epic fragments.
150. Vary Stormheart's arc destinations and paths while keeping them anchored to core and fragments.
151. Give Eclipse Citadel arches recognizable differences in size and orientation as parts of a coherent structure.
152. Illuminate Astral Bloom blade edges in sequence as they open and close.
153. Give Rare asteroids distinctive motion: Glacier crystal dust, Emberforge rising embers and Verdant fragments near its veins.
154. Keep Twinflare's engines and twisting trails visibly separate in showroom and in-app views.
155. Start Comet Lance's trail narrowly at its engine, widen behind it and fade outer particles.
156. Show portal reactions on the crossing side from either direction and aligned to the opening.
157. Offer a showroom view using the user's currently selected app palette.
158. Provide replay of an Epic assembly entrance without leaving item details.
159. Keep the selected/equipped comparison switch close to the phone item display and clearly labelled.
160. When equipping, show which look is being replaced and make the resulting equipped state clear.
161. Remember the last selected item separately per category during a shop visit.
162. Offer owned items the same inspection and effect demonstrations in Collection as in the shop.
163. Update large view, card and Collection markers together after successful purchase/equip.
164. Refresh Daily offers in place, identify new offers and preserve item details if the item is still available.
165. Provide one reset for standard inspection angle, zoom and normal playback speed.
166. While item artwork prepares, show a quiet starfield and a clear loading indicator inside the display.
167. Keep labels and buttons readable above animated art with stable dark surfaces where needed.
168. Smoothly return impact flashes, portal ripples and launch bursts to each item's idle appearance.
169. Clearly distinguish Preview, Buy and Equip and give immediate truthful feedback for each.
170. Review Common, Rare and Epic looks side by side at phone size to ensure their difference in detail, shape and motion is visible.

### Implementation and acceptance

Treat this as one coordinated scope. Related items are intentionally repeated to make specific acceptance expectations visible. Do not consider a feature complete just because an icon, colour or shop-only mockup exists: verify actual equipped and temporary-preview appearances and interactions in the app. Preserve stable IDs, old saves, existing item availability, inventory, purchase/undo and sync behaviour. Any effects that modify motion must be visual only unless explicitly required, and must not change gameplay or cause data loss. Manage animation and preview timers safely through close, interruption, navigation, reload and repeated actions.

Build on the latest main in the appropriate branch and follow repository instructions. Test individual and combined looks at phone and PC widths, with multiple sizes and palettes, including lean mode; verify scroll, orientation, resize, pointer/touch, keyboard, off-screen movement, all flight phases, repeated impacts, moon depth, multiple moonlets and both portal directions. Check every shop tab, filters, sorting, collection, wishlist, Daily refresh, purchase failure/success/undo, equipment, comparison and preview lifecycle. Use fake-cloud test harnesses, never the real cloud. Run relevant existing tests one at a time and add targeted regression coverage where needed. Inspect real animation visually in addition to automated checks, and report real-device status honestly.

The supplied screenshot is the motivating evidence; do not assume its apparent alignment issue has a specific root cause until reproduced. Record a checklist of items 1–170 as done, tested, incomplete or unverified, with exact limitations. Report any pricing/acquisition or UI decisions made in implementation. A real iPhone and real cloud test have not been performed as part of writing this brief.

---

## Appendix F — approved item-quality brief

## Shop, item effects and icon quality — approved items 201–280

### Purpose and status

Abi approved every item numbered 201–280 below. She also explicitly requested that all normal item icons and default looks receive the same quality of finish as the other items. Implement these requests in full and keep a numbered completion and verification record. This document specifies requested work. It does not claim the work is complete, tested or deployed.

This brief supplements, rather than replaces, the previously approved shop/effects improvements 1–170 and the Legendary and Mythic designs and improvements 1–200. Consult the current repository feature documents and current implementation for their complete requirements. All approved items retain their individual designs and distinct rarity levels. Simpler Common or default looks should be just as carefully drawn, aligned, animated and verified as complex looks.

At the repository revision inspected when items 201–225 were suggested, R351 reported that the Legendary/Mythic work was partly built: Solar Reliquary, Abyssal Crown and The World Within had initial stage artwork; the other 23 concepts and many shared features remained unbuilt. The same snapshot reported that 120 of the earlier 170 shop/effects improvements were unbuilt. These are historical observations, not a statement of the current repository. Read the latest `AGENTS.md`, `CLAUDE.md`, feature notes and code, and verify what has since been built before making changes. Do not redo completed work merely because this snapshot says it was unfinished.

The screenshot that motivated the previous alignment work showed a Stormheart preview where a bright effect appeared displaced above its asteroid. Diagnose actual animation and coordinate alignment rather than inferring a root cause from the still image. Verify the previously requested fix and repair any remaining mismatch.

### Guardrails and open decision

- Support phone and PC, including touch, keyboard and existing lean/crash-recovery mode. Keep the app's pitch-black design, chosen palette, readability and normal navigation. Prevent horizontal overflow or controls overlapping important content.
- Preserve existing item IDs, prices, saved ownership and equipment, shop/crate probabilities, balances, undo, skill behaviour, sync and game/portal physics. Apply visual improvements to the normal/default asteroid too, including its movement, alignment, surface, fire, trails, impact, number and tier badge wherever relevant.
- Previewing an item or stage must not purchase, spend currency or change saved equipment. Cleanup must work after closing, changing section, interruption or reload. Respect existing audio preferences.
- Legendary and Mythic upgrade currency, requirements and prices are undecided. Current documentation at the earlier snapshot described stages 2+ as locked and previewable. Verify current state and follow any newer owner decision. Keep independent stage art, previews and other approved work usable without inventing charges, currency or requirements. Explain the status truthfully.
- Follow repository privacy, build, branch and test rules. Use fake-cloud tests, never the real service. Follow the existing feature-document and feature-list workflow. Do not claim real-device, real-cloud, live animation or deployment verification without evidence.

### Completing the three items initially started

201. **Solar Reliquary shutters.** Shape shutters around the curved sun. As they open and the asteroid turns, each shutter follows the core, exposing the sun evenly. Preserve independent rings, fragments, counter and stage-specific design.
202. **Solar Reliquary trail.** Emit embers from heated shell gaps, connecting the newest particles to the moving asteroid. Follow its real path and speed, with the trail growing as it accelerates and settling as it slows.
203. **Solar Reliquary stages.** At normal phone size, show distinguishable rings, fragments and the stage-three release. Make the stage differences legible through shape and motion as well as glow.
204. **Abyssal Crown impact direction.** Begin the impact response at the spire nearest the moon and carry the light through remaining spires in sequence, then return to idle.
205. **Abyssal Crown silhouette.** Keep individual spires visibly separated from the core while they rise and lower, including on blue/purple backgrounds.
206. **Abyssal Crown trail.** Emit blue particles and small dark fragments around the moving crown. Keep the newest particles joined to the asteroid and preserve the true trajectory.
207. **The World Within readability.** Distinguish the miniature world, moon and surrounding shell at actual asteroid size, preserving the counter and depth order.
208. **The World Within opening.** Present an understandable ordered flight/impact movement and return every shell piece to its own position afterwards.
209. **The World Within cutaway.** In the showroom let the user open the shell, pause and rotate the item to examine the world and moon. Restore an appropriate normal presentation when leaving.
210. **Actual motion review.** Observe these three items in orbit, held, flight, contact and return. Compare the live object to the selected showroom stage and correct detached, mis-scaled, mistimed or wrongly layered elements.

### Completing the remaining concepts

211. **Whole-item completion.** For each of the remaining Legendary/Mythic concepts, implement its previously approved stages, actual in-app appearance, trail, interaction response, showroom entrance and item-specific sound as a coherent item. Verify what is already complete before adding work. The full designs are in the prior approved Legendary/Mythic brief and current repository notes.
212. **Distinct stages.** Compare each Legendary's three and each Mythic's five stages at phone size. Newly added parts and reactions must be identifiable during normal use. Preserve their common design identity.
213. **Recognizable moving silhouettes.** Review every asteroid, rocket, moonlet and portal during its main animation, especially when fragments or wings open. Keep the actual item's position legible.
214. **Individual reactions.** Implement and verify each approved item-specific impact, launch, alignment or portal-crossing sequence, returning smoothly to its own idle state.
215. **Actual setting.** Verify asteroids at the moon, rockets during actual flight, moonlets in orbit, portals on both entry and exit, and relevant other existing item types in their real app context.
216. **Small item legibility.** Make moonlets and their rings identifiable at actual phone size. Preserve the fine details in enlarged inspection without letting those details become an unreadable glow in normal use.
217. **Portal attachment.** Check each portal frame and crossing effect at different positions and angles, both entry directions and corresponding exits. Keep artwork and reaction centred and rotated with the actual opening without modifying physics.
218. **Rocket attachment.** Keep each hull, wing, engine, ring and trail aligned through launch, direction changes, flight and the end of flight.

### Shop and upgrade quality

219. **Complete stage gallery.** Every item presents actual stage designs and clear locked, unlocked, selected and equipped states. All stages can be inspected without buying or mutating state.
220. **Saved stage selection.** Verify each owned item retains its selected unlocked stage after reload and through the existing cross-device sync model. Old saved data must remain compatible.
221. **Showcases.** Complete each approved themed showroom, entrance and replayable idle, travel and interaction sequence. Controls remain usable during animations.
222. **Sounds.** Add each item's approved sounds timed to moving parts and actual successful actions. Respect existing app/shop sound preferences. Provide approved replay and lean/performance behaviour.
223. **Safe previews.** Previewing an unowned item or locked stage spends nothing and never changes saved equipment. Restore the previous look after return or interruption and clear temporary effects/timers safely.
224. **Lean mode.** Check every item in the existing lighter mode. Keep its defining shape and main reaction recognizable while reducing secondary effects as necessary.
225. **Honest development status.** Track every item and stage as complete, partial or unbuilt and record which motions and devices have actually been observed and tested.

### Motion and quality review

226. Verify every stage on the actual equipped object and in the showroom.
227. Watch asteroid and moonlet looks against bright and dark moon areas and surrounding sky. Adjust visibility without losing their characteristic colours.
228. Give every item a recognizable, balanced resting pose even when secondary particles are quiet.
229. Make direction readable through trails, exhaust and displaced fragments without hiding object shape.
230. Keep reactions proportional and controlled, allowing final Mythic stages a more elaborate but readable sequence.
231. Keep the core and actual position identifiable at the peak of large impact or portal effects.
232. Give every upgrade entrance a recognizable intermediate transformation before its final shape.
233. When switching stages, move shared parts to new positions and introduce added parts in a way suited to the item.
234. Review front, side and tilted views for gaps, misplaced layers and detached parts.
235. Keep the far side of a turning item readable under showroom lighting while preserving depth and shadow.
236. Show correct front-to-back ordering as rings, fragments and moonlets orbit their core.
237. Keep each item's dark material, primary light and accent colours consistent across card, showroom and equipped view.
238. Clearly distinguish an asteroid's existing gameplay tier badge from its cosmetic upgrade stage wherever both are displayed.
239. Show a compact item name and stage in close inspection without covering important artwork.
240. Return from stage or effect viewing to the same item and stage in the upgrade screen.
241. While requirements are undecided, keep stage previews available and label the unlock action as awaiting its requirements. Apply any later explicit owner decision instead.
242. Comparison/previewing must preserve the owned item's saved selected stage and equipped state.
243. Review asteroid, rocket, moonlet and portal looks active together; make their simultaneous effects distinguishable.
244. Balance simultaneous sounds to prevent harsh accumulated volume while retaining recognizable cues.
245. Verify recovery after opening the shop, pausing preview, switching sections and reloading, with the correct item and stage active.
246. Compare the same stage and reaction in normal and lean modes to verify recognizable shape and response.
247. Review entrance, idle, reaction and return timing as a complete responsive sequence.
248. Ensure each description matches what its stage actually displays and report any unfinished effect honestly.
249. Compare representative Epic, Legendary and Mythic items side by side at actual app size and showroom size to verify the intended rarity progression.
250. Record which stages/interactions were visually reviewed on phone and PC, alongside automated test results and exact device type.

### All normal, original and upgraded icons and default looks

Apply a consistent quality standard to every existing item and default look, across all rarities and categories. Match each icon to the actual item, keeping an appropriate visual rarity gap. Common/default items should receive clean detail, accurate material, lighting, motion and alignment even though they use simpler effects than Legendary/Mythic.

251. Show each actual item's recognizable shape, materials and colours on its icon.
252. Review original and all rarity icons together for clean edges, readable detail and consistent lighting.
253. Preserve rarity differences in shape/effect while ensuring even the simplest icon is polished.
254. The normal asteroid icon and large view show its actual rock shape, texture and lighting.
255. The normal rocket icon shows its actual hull, fins and engine.
256. Default moonlet and portal icons clearly represent their actual in-app appearances and motion.
257. Make defining shapes legible at phone-card size without relying on microscopic details.
258. Use comparable scale and viewing angle within each category while preserving each silhouette.
259. Keep animated icon rings, fragments and exhaust aligned to their actual card object.
260. Place owned/equipped markers so they do not obscure distinctive artwork.
261. Show the displayed/selected upgrade stage in the card icon, including visible new parts.
262. Locked-stage icons remain clearly locked while showing the design.
263. Keep colours consistent across icon, large showroom, live preview and equipped object, allowing lighting differences without changing identity.
264. When animation is paused/unavailable, show a natural pose with its defining shape visible.
265. During artwork loading, retain visible name and rarity, then reveal art without moving the card layout.
266. Default looks have the same large view, rotation and comparison controls where the category supports them.
267. Default asteroid, rocket and moonlet receive smooth aligned motion and lighting appropriate to their simpler designs.
268. Default portal inspection clearly shows opening, frame and traversal effect.
269. Compare old and new items side by side for accurate art and equivalent polish.
270. Use consistent recognizable item art across Shop, Daily Shop, Wishlist, Collection and upgrade screens.
271. Keep materials, cracks and moving details visible through lighting and contrast, avoiding excessive glow.
272. Compose each category's card to show the full asteroid, rocket, moonlet, portal or other relevant object.
273. Check item outlines against the selected app palette, including low-contrast colour combinations.
274. Keep card animation calm while browsing; full action remains available in inspection.
275. Lean-mode icons retain defining shapes and colours if secondary motion/particles are reduced.
276. After equipment or stage changes, update card, selected-stage marker and large view consistently once the action succeeds.
277. Clearly label the normal/default appearance when no item is equipped and in relevant comparisons.
278. Keep full item names accessible where card text is shortened, including on touch and keyboard.
279. Locked, unavailable or unaffordable items remain visually identifiable, with states readable.
280. Review every icon on phone and PC for clarity, alignment, motion and correspondence to the real item.

### Acceptance and evidence

- Make an inventory of all existing and approved item types, rarity levels, defaults and stages. Map them to their actual renderer and shop icon. Use this inventory to ensure older items, default looks and each app/shop surface are covered rather than checking only newer skins.
- For each relevant item and stage, verify idle, selection, inspection, preview, equip, interactions, scroll, resize, orientation, interruption and reload. Exercise asteroids through orbit, held state, launch, impact, return and portal traversal. Exercise rockets through launch, direction changes and landing/end. Exercise moonlet orbits and portal crossings at both directions and angles. Check multiple simultaneous equipped looks and rapid repeated interactions.
- Check card and detail artwork in Shop, Daily, Wishlist, Collection, stage gallery, preview and normal app use on phone-sized and desktop viewports, including light/dark areas of the existing dark palette and lean mode. Confirm readable controls, stable layouts, no unwanted overflow, correct layering and the same object identity across surfaces.
- Check buying, undo, equipment, locked/unlocked stage handling, safe preview, saves, reloads and existing sync paths without real-cloud tests. Cover older saves, empty slots and unavailable items. Avoid unintended changes to balances, prices or item effects beyond the approved visual scope.
- Run relevant repository tests sequentially with the fake-cloud harness. Add targeted regression coverage where needed for actual alignment, data safety and stage persistence. Supplement automated assertions with observed motion, not just nonempty canvas checks or still screenshots. Report whether visual review used real hardware or simulated viewport and which interactions were actually watched.
- Provide a numbered 201–280 status checklist as done/tested, partial or not done, with a reason for every incomplete or unverified item. Separately report coverage of the prior approved briefs, unresolved unlock economy, assumptions and any regressions. Do not claim an item complete based solely on a name, static icon or generic renderer.

---

## Appendix G — approved Legendary and Mythic item brief

## Legendary and Mythic items — complete approved design brief

### Instructions and status

Abi approved all 26 concepts numbered 1–10 and 19–34, the shared upgrade and presentation ideas 11–17, and all improvements 35–200. The items and improvements below are the requested design, not a claim of completed implementation. Implement the approved concepts in full, including their effects in the actual app and their showroom presentations. Each listed improvement is part of the scope. Keep a numbered implementation and verification checklist, and report any item that is incomplete or unverified honestly.

Read the current repository `AGENTS.md`, `CLAUDE.md`, shop/rarity implementation and feature notes before working. Reuse the current shop, collection, equipment, previews, sync and item renderers where appropriate. Maintain existing saves, ownership, purchases, equipment, balance, rarity, effects, game mechanics and portal physics. Keep source/build boundaries, privacy rules and testing instructions. Existing Common, Rare and Epic skins must continue to work.

The intended rarity gap is substantial. Legendary items have three increasingly elaborate visual stages. Mythics have five, with significantly greater visual transformation, richer moving structures and interaction sequences. Each item must have its own recognizable shape, motion, trail/reaction, showroom entrance and appropriate sounds. The descriptions below are visual and presentation upgrades. Gameplay benefits were not specified or approved. Keep these effects cosmetic unless Abi gives separate instructions.

#### Open decision — item 18

Abi has not chosen stage-unlock currency, requirements, or prices. Options previously discussed were existing points, a dedicated upgrade material, achievements, or a combination. Do not assert that an option or amount has been approved. Implement the independent visuals, stage selection and previews that do not depend on the economic choice. Do not introduce a new currency or irreversible charges without a decision. If a stage cannot be earned until the choice is made, make that status clear and report it honestly; ensure preview of all stages and all other independent work remain usable. Acquisition of the base items should follow the existing shop/crate conventions where applicable, with any necessary assumptions disclosed.

All stages of an owned item must be previewable. Allow selection of any unlocked stage; remember the selected unlocked stage independently per item and preserve it across reload and the existing sync model. Clearly distinguish a previewed locked stage, an unlocked stage and the currently equipped stage. Preview and comparison must never spend points or mutate saved equipment. Use stable IDs and backward-compatible state. Respect existing sound settings and provide a recognizable lean-mode version of each design without requiring extra particles.

### Legendary concepts — three stages each

#### 1. Solar Reliquary — asteroid

A dark spherical core containing a small sun seen through moving shutters, surrounded by broken golden rings and floating fragments.

1. Dormant sun — warm core shines through cracks; two broken rings turn slowly.
2. Awakening — fine markings illuminate in sequence on the rings; small fragments orbit; the core brightens as speed increases.
3. Solar release — on moon impact shutters open briefly, a circular wave travels from the contact point, rings separate slightly and return.

Trail: dark gold fading into embers. Showroom entrance: components assemble around the sun.

#### 2. Abyssal Crown — asteroid

A deep-blue stone core surrounded by floating, crown-like spires with light moving between them.

1. Crowned stone — dark spires float close with thin blue light between them.
2. Rising tide — spires rise and lower independently, while fluid-looking light circulates under the surface.
3. Crownfall — impact draws spires inward, pushes them outward with a blue wave, then restores their positions.

Trail: blue particles and small dark fragments following the true path.

#### 3. Celestial Harrier — rocket

A sleek black-and-gold rocket with articulated swept wings and a bright central engine.

1. Flight ready — wings folded, gold lines along their edges.
2. Wings deployed — wings open during launch, with lights running from hull to tips.
3. Crowned flight — luminous arcs open behind the engine; central flame and two curved wing streams form the trail. Arcs close and wings fold after flight.

Show the full launch sequence in the shop.

#### 4. Clockwork Eclipse — moonlet

A cratered moonlet in a detailed, partly broken mechanism. Keep the silhouette readable at actual in-app size.

1. Moon and ring — dark moonlet inside one broken gold ring.
2. Moving mechanism — second ring rotates on another angle; small illuminated markers travel around it.
3. Eclipse alignment — rings briefly align into a glowing eclipse on interaction, then resume separate paths.

Show engraved details in the larger showroom view and simplify cleanly at normal size.

#### 5. The Gilded Threshold — portal

Dark star-filled opening surrounded by separated black-and-gold frame segments.

1. Segmented gate — pieces float in a circle.
2. Living frame — fine light travels between segments; stars move slowly toward the centre.
3. Passage — nearby segments turn toward the crossing point, a wave passes through the opening and the frame settles. Entry and exit each respond at the correct portal orientation.

### Mythic concepts — five stages each

#### 6. The World Within — asteroid

A fractured celestial body containing a miniature moving world and moon.

1. Sealed world — detailed dark shell with glowing seams.
2. Fractured shell — sections hover around the core; a miniature moon starts orbiting.
3. Living world — coloured cloud light moves across the core; shell pieces turn independently and fine particles circulate.
4. World in motion — in flight, shell opens wider, moon follows an extended orbit and a layered trail forms; all pieces remain attached to the actual moving object.
5. World awakening — on impact shell contracts, opens in a controlled burst to reveal the world, then a contact-point wave and light fragments spread before reassembly.

Keep the asteroid counter centred and readable. Allow the shell to be opened, paused and turned in the showroom.

#### 7. Heart of the Void — asteroid

Black irregular core, suspended shards and curved bands of distorted starlight, with light drawn inward.

1. Dark heart — black core, thin luminous rim, a few shards.
2. Gathering — more shards form an uneven orbit; small stars curve inward.
3. Distortion — broken light bands rotate on different planes; nearby background subtly bends toward core.
4. Event trail — in flight shards stretch into formation and the trail curves around a dark centre.
5. Void pulse — impact contracts light inward, then releases a controlled outward pulse and re-forms the shards.

The number, position and direction must stay clear.

#### 8. The Sovereign — rocket

Sculpted black rocket unfolding into a larger celestial craft.

1. Silent craft — sharp hull, narrow engine, folded side structures.
2. Wings of light — layered wings unfold to reveal illuminated patterns.
3. Orbiting engine — separate engine rings rotate; fragments follow in formation.
4. Ascendant flight — wings extend, rings open and light, stars and geometric fragments trail behind.
5. Sovereign form — a second set of floating structures assembles during flight, closes around the hull at flight end and produces a distinct arrival effect.

Allow each stage of the transformation to be paused and inspected from different angles.

#### 9. The Wandering Observatory — moonlet

Miniature moon with a ringed observatory, moving structures and lights. Make the silhouette, ring and main light clear at phone size.

1. Observatory moon — detailed moonlet with illuminated surface structure.
2. First orbit — broken ring and lights circle it.
3. Moving observatory — arched structure turns, narrow beam crosses the ring.
4. Constellation — satellites join orbit and briefly connect with fine lines.
5. Grand alignment — on interaction, rings, satellites and observatory form a distinctive illuminated alignment, then return to their motion.

#### 10. The Infinite Observatory — portal

Astronomical instruments surround a gateway with a deep starfield, moving rings and distant illuminated centre.

1. Star window — dark frame and deep moving stars.
2. Instrument rings — broken rings rotate at different angles.
3. Looking inward — a distant luminous structure appears inside, stars at multiple depths.
4. Passage mechanism — frame pieces turn toward crossings, rings align briefly, exit responds in coordination.
5. Infinite passage — wave travels into entry starfield, matching wave emerges at exit, instruments reassemble after passage.

Keep opening and object's path readable.

### Shared upgrade concepts 11–18

11. Upgrade page for each item shows current and next stage and demonstrates the changes.
12. Preview every stage before unlock and replay idle, movement and interaction effects.
13. Allow selection of any unlocked stage, including a quieter earlier one.
14. Distinct upgrade presentations: Legendary reveals new pieces around the item; Mythic transforms the showroom in its theme.
15. Unique short selection, upgrade and primary-interaction sounds for each item, respecting settings.
16. Collection shows current upgrade stage and enables inspection of unlocked stages.
17. Lean-mode versions preserve defining shape and main effect with fewer secondary particles.
18. Currency, requirements and prices remain undecided; see open decision above.

### Additional Legendary concepts — three stages each

#### 19. Frozen Sentinel — asteroid

1. Dark stone encased in layered sharp ice, pale-blue core visible through cracks.
2. Detached crystals orbit and leave a fine frost trail.
3. On impact ice plates spread and a ring of crystal fragments radiates from the contact point.

#### 20. Crimson Foundry — asteroid

1. Heavy dark iron plates surround a dim molten-red core.
2. Plates shift apart with acceleration, exposing brighter channels.
3. Impact pulses through metal, briefly opening plates and releasing sparks and molten fragments.

#### 21. Starbreaker — rocket

1. Broad angular metallic hull, reinforced nose and focused blue engine flame.
2. Engine fins rotate; a segmented trail follows.
3. Fins spread in flight into a bright engine ring, which breaks into fading light shards on arrival.

#### 22. Ember Phoenix — rocket

1. Folded copper fins on a black hull.
2. Fins open at launch with a warm feather-shaped flame trail.
3. Wings flare wider in flight; glowing fragments separate and fade into embers.

#### 23. Crystal Halo — moonlet

1. Individual small crystals orbit a dark moonlet.
2. Thin light connects the orbiting crystals.
3. On interaction the crystals expand into a halo, catch light in sequence and return.

#### 24. Ashen Door — portal

1. Cracked black stone frame with molten seams and a faintly glowing opening.
2. Embers drift at the rim as stone sections slowly turn.
3. Crossing flares the nearest seams, followed by a ring of sparks.

#### 25. Frost Mirror — portal

1. Irregular ice-shard frame and still, dimly reflective centre.
2. Frost patterns spread and recede across the frame.
3. Crossing creates a sharp surface ripple and briefly lights the crystals.

### Additional Mythic concepts — five stages each

#### 26. The Celestial Forge — asteroid

1. Dark core enclosed by heavy segments with orange gaps.
2. Segments separate and rotate with embers.
3. Mechanical arms unfold and briefly connect segments with light streams.
4. In flight arms reposition, core brightens and structures make an extended moving silhouette.
5. Impact closes segments around core, then reopens them in sequence while a circular forge pattern lights the contact point.

#### 27. The Sleeping Titan — asteroid

1. Overlapping dark stone plates form a compact curled body around a faint core.
2. Plates shift slowly as though breathing.
3. Glowing lines form between plates and stone fragments orbit.
4. In flight plates lift into a larger silhouette with a deep-coloured trail.
5. Impact draws plates in, then opens them with a wide ring of light and stone fragments.

#### 28. Prism of Creation — asteroid

1. Faceted black crystal with one coloured inner light.
2. Outer facets separate to reveal several inner shards.
3. Beams pass between shards and change colour as the formation turns.
4. In flight facets extend into a rotating formation with a layered spectrum trail.
5. On impact shards align into a geometric burst, then return to their orbits.

Colours may adapt to the user's palette while preserving the crystal silhouette.

#### 29. The Star Weaver — rocket

1. Streamlined dark craft with bright central engine.
2. Two curved structures unfold, carrying points of light.
3. Points connect into changing constellations around the craft.
4. In flight new stars form and connect in a long fading trail.
5. Structures open into a larger formation, drawing a unique constellation before folding back at flight end.

#### 30. The Eclipse Vessel — rocket

1. Black-and-silver compact hull around a small dark sphere.
2. Thin illuminated ring rotates around the sphere.
3. Hull opens into floating sections to expose the sphere.
4. In flight sections extend backward and ring tilts into an eclipse-shaped trail.
5. Sphere sits inside a larger rotating formation; on arrival ring closes and hull reassembles.

#### 31. The Garden Moon — moonlet

1. Dark moonlet with a few glowing crystal shoots.
2. Branches grow into a recognizable crown.
3. Petals/crystal fragments orbit it.
4. Branches slowly open and close during travel.
5. On interaction garden blooms outward in sequence, releases particles and folds back.

#### 32. The Broken Crown — moonlet

1. Dark crown points float close to the moonlet.
2. Points separate into two rotating layers.
3. Fine light connects layers and small fragments orbit between them.
4. Crown tilts and changes formation during travel.
5. On interaction pieces assemble into a full crown, illuminate bottom to top and gently break apart into their usual orbit.

#### 33. The Fractured Cosmos — portal

1. Dark opening with a few floating fragments.
2. Irregular circular frame forms with light through the gaps.
3. Layers of stars move at different depths.
4. Crossing moves nearby fragments toward the crossing point and ripples the inner starfield.
5. Both portals briefly form matching fragment patterns; light travels into entry and emerges from exit in the outgoing direction.

#### 34. The Timekeeper — portal

1. Dark opening with one broken ring.
2. Small markers move around the ring at different speeds.
3. Two additional rings rotate at different angles.
4. On entry rings align with the path and illuminate in sequence.
5. Entry and exit form matching clock arrangements; markers sweep inward on entry and outward on exit, then resume idle.

### Approved refinements 35–80

35. Solar Reliquary shutters follow the core's curvature; inner edges catch sunlight.
36. Solar Reliquary core warms gradually with acceleration, then cools on return.
37. Abyssal Crown spires have different shapes and heights and stable positions as they rise/lower.
38. Abyssal Crown impact wave moves through spires from the contact side in sequence.
39. Celestial Harrier wings unfold in two articulated stages, lights travelling outward.
40. Celestial Harrier central flame and both wing trails remain distinct and follow its path.
41. Clockwork Eclipse has moving joints at ring connections.
42. Clockwork Eclipse pauses its complete eclipse alignment briefly before separating.
43. Gilded Threshold nearest segments turn first, then a wave travels around the frame.
44. Frozen Sentinel has overlapping translucent ice with darker stone underneath and lit edges.
45. Crimson Foundry's heavy plates move at different speeds to reveal the core in stages.
46. Starbreaker has layered nose armour and fine lit seams.
47. Ember Phoenix has separate overlapping metal feather fins, glowing tips and short ember trails in flight.
48. Crystal Halo has varied crystal shapes/sizes, balanced stable positions and sequential highlights.
49. Ashen Door seams brighten around the frame from the crossing point and cool unevenly.
50. Frost Mirror has a soft starfield reflection without obscuring opening or object.
51. World Within has land-like inner details, moving clouds, lit edge and a miniature moon passing in front/behind.
52. World Within shell pieces have recognizable shapes and stable reassembly positions.
53. World Within showroom permits open-shell paused rotatable cutaway.
54. Heart of the Void subtly bends nearby stars without hiding actual location/motion.
55. Void shards pass in front and behind core with lit edges.
56. Void impact contracts light, holds briefly, releases outward pulse and settles shards.
57. Sovereign wings, engine rings and floating structures unfold in a clearly visible sequence.
58. Sovereign illuminated connections stay attached between moving hull and floating structures.
59. Wandering Observatory has a recognizable independently turning lens/telescope.
60. Observatory rings and satellites progressively form, briefly hold, then leave grand alignment.
61. Infinite Observatory portal has foreground, middle and distant starfield depths at different speeds.
62. Infinite Observatory entry and exit light are coordinated.
63. Celestial Forge arms visibly connect, rotate or position its metal segments.
64. Forge has molten core, dark metal segments and warm joint reflections.
65. Sleeping Titan's curled form is recognizable from several angles at actual size.
66. Titan plates rise and settle in a slow breathing sequence, fragments responding subtly.
67. Prism beams refract/change colour through shards; outer facets reflect those colours.
68. Prism shards form a precise temporary impact pattern, then take distinct paths back to orbit.
69. Star Weaver forms a recognizable constellation around the rocket, then into its trail.
70. Star Weaver older stars and lines fade gradually along the actual path.
71. Eclipse Vessel keeps its dark sphere as focal point throughout transformation.
72. Eclipse Vessel closes the formation in reverse order at flight end.
73. Garden Moon branches open from base outward with tips lighting last.
74. Garden Moon particles partly return as branches fold.
75. Broken Crown points have stable positions in the assembled crown despite separate layer rotation.
76. Broken Crown pieces travel curved paths without passing through the moonlet.
77. Fractured Cosmos has an uneven but legible opening with varied fragment shapes.
78. Fractured Cosmos entry and exit effects share colours/direction while staying separate.
79. Timekeeper rings have distinct marker patterns and speeds.
80. Timekeeper markers sweep inward at entry, outward at exit and settle to idle.

### Approved shared improvements 81–98

81. Explain exactly what the next upgrade adds in parts, motion, trail and reactions.
82. Compare two upgrade stages in equivalent motion, e.g. the same impact.
83. Mark the equipped unlocked stage clearly and retain it after reopening.
84. Give each item a complete themed showroom scene with clear controls.
85. Replay entrance/stage transformations without buying or changing equipment.
86. Each Mythic stage adds an identifiable shape, movement or reaction visible in normal use.
87. Each Legendary stage adds a recognizable feature, leaving a clear step up for Mythic.
88. Coordinate item-specific sounds with actual moving parts and existing sound settings.
89. Keep all cores, fragments, rings, trails and counters aligned through motion, impact, portals, scrolling and resize.
90. In lean mode retain signature silhouette/core animation/reaction while reducing secondary particles.
91. Include actual-size preview beside enlarged art, particularly for moonlets.
92. Pause, turn and zoom at any stage, including locked preview stages.
93. Replay full idle-to-action-to-reaction-to-idle sequence.
94. Blend repeated reactions cleanly without stacking flashes or sounds.
95. Keep characteristic colours legible against the selected app palette.
96. Collection summarizes owned item, unlocked stages and currently equipped stage.
97. Compare against the default asteroid, rocket, moonlet or portal when supported.
98. After successful upgrade show unlocked stage with Equip stage and Keep current stage actions.

### Approved refinements 99–150

99. Solar Reliquary shutters cast rotating shadows across inner rings/fragments.
100. Abyssal Crown spire channels fill with blue light during impact.
101. Celestial Harrier wing tips tilt slightly with direction while attached.
102. Clockwork Eclipse rings have distinct markings showing independent rotation.
103. Gilded Threshold has a faint inner rim for depth with a clear opening.
104. Frozen Sentinel core light refracts through ice, highlighting edges.
105. Crimson Foundry seams release small warm sparks following the moving asteroid.
106. Starbreaker engine fins accelerate one after another at launch.
107. Ember Phoenix wing tips cool gradually before folding at flight end.
108. Crystal Halo crystals brighten individually as they pass the moonlet's light.
109. Ashen Door stone pieces have visible sides and irregular thick edges.
110. Frost Mirror's frost slowly reforms after traversal ripple.
111. World Within has a slow moving day/night light band across its inner world.
112. World Within miniature moon leaves a fine curved trail that fades before obscuring the shell.
113. Void light bands have different curvatures/speeds and pass before and behind core.
114. Void shards return to their individual orbits in sequence after impact.
115. Sovereign visible central engine builds light through the rings before launch.
116. Sovereign floating structures streamline during motion, then return as it slows.
117. Observatory has tiny illuminated windows, larger details in close-up.
118. Observatory beam briefly illuminates satellites it passes.
119. Infinite Observatory distant interior structure rotates independently.
120. Infinite Observatory instrument nearest a crossing reacts first, light travelling around remaining rings.
121. Forge arms pivot from visible individual joints.
122. Forge outer metal cools from orange edges to dark idle after impact.
123. Titan core reveals different plate areas as breathing opens/closes them.
124. Titan plates lift in sequence before the impact ring.
125. Prism inner shards follow distinct stable orbits when not in impact formation.
126. Prism trail has narrow luminous centre and separate fading colour fragments following the path.
127. Star Weaver forms constellation points first, then draws connecting lines.
128. Star Weaver remaining constellation lines fade in sequence before wings fold at flight end.
129. Eclipse Vessel dark sphere has orientation-dependent thin rim light.
130. Eclipse Vessel rings align briefly around sphere before final closing.
131. Garden Moon branches have varied height/shape while retaining its outline.
132. Garden Moon branch light travels from base to tip as each opens.
133. Broken Crown inner faces carry illuminated markings visible as points turn.
134. Broken Crown aligns lower layer first, then upper points and connecting light.
135. Fractured Cosmos frame has illuminated inner fragment edges revealing depth.
136. Fractured Cosmos exit fragments respond in outgoing direction and settle to original positions.
137. Timekeeper has slender independent hands sweeping together during traversal.
138. Timekeeper hands and markers return gradually to individual idle speeds.
139. Upgrade screen marks the parts newly added at each stage.
140. Preserve showroom angle/zoom when moving between stages of the same item.
141. Live preview displays the item name and stage.
142. Replay individual launch, impact, traversal, alignment or return moments.
143. Switching unlocked stages animates added/removed parts into their new places.
144. When unlock method is decided, show progress and remaining requirement per stage.
145. Keep normal-use sounds subtle and offer full item sound in the showroom.
146. Time the main sound to the defining visual moment.
147. Let user compare themed showroom lighting against normal app lighting.
148. Preserve readable asteroid counter through shell, shutter and fragment transformations.
149. Remember equipped stage independently for each item.
150. Every upgrade retains a recognizable shared item identity.

### Approved refinements 151–200

151. Solar Reliquary shutters have fine engravings visible in core light.
152. Abyssal Crown has dark outer stone and a luminous layer visible through fractures.
153. Celestial Harrier wings have dark upper surfaces and softly lit undersides.
154. Clockwork Eclipse cratered moonlet rotates independently inside mechanism.
155. Gilded Threshold segments have distinct attached engravings.
156. Frozen Sentinel carries a few close ice particles that drift into its trail.
157. Crimson Foundry plate joints glow as they move.
158. Starbreaker has a small lit chamber visible inside spread engine fins.
159. Ember Phoenix wing tips emit a few sparks only while extended in flight.
160. Crystal Halo moonlet casts soft coloured light through orbiting crystals.
161. Ashen Door idle frame sheds a little ash that follows the portal's position.
162. Frost Mirror has thick frost near frame and thinner patterns toward a clear centre.
163. World Within has a thin atmosphere visible between shell pieces.
164. World Within shell interiors have a distinct texture revealed when opened.
165. Void idle has a few streaks curving toward the core and disappearing at its edge.
166. Void core rim has a slow uneven idle pulse separate from impact.
167. Sovereign upgrades reveal smaller structures beneath its main wings.
168. Sovereign engine-ring markings illuminate sequentially during launch buildup.
169. Observatory dome turns with the telescope.
170. Observatory satellites have distinguishable silhouettes in the enlarged showroom.
171. Infinite Observatory has a slow distant eclipse inside its starfield.
172. Infinite Observatory outer instruments sit at different depths, nearest passing in front of rim.
173. Forge arms light a joint and release a few sparks when touching a segment.
174. Forge has smaller rotating inner rings visible when outer pieces open.
175. Titan plates have varied thickness and worn edges defining the curled body.
176. Titan light travels slowly through fractures before the larger impact response.
177. Prism outer crystal inner faces reflect nearby shard colours.
178. Prism trail centre and coloured fragments remain distinct as they fade.
179. Star Weaver constellation shifts among a few recognizable idle arrangements.
180. Star Weaver has a bright point at each wing tip while constellation forms.
181. Eclipse Vessel sphere has faint texture visible in close-up.
182. Eclipse Vessel rings cast soft moving shadows on the hull.
183. Garden Moon branches have small leaf-like facets that catch light.
184. Garden Moon has one luminous orbiting crystal that joins its bloom.
185. Broken Crown has a distinct jewel on one point as assembled focal point.
186. Broken Crown small fragments rotate individually while retaining formation positions.
187. Fractured Cosmos faint cracks extend into frame and illuminate during traversal.
188. Fractured Cosmos frame fragments float at varied depths.
189. Timekeeper markers have varied lengths/shapes, each ring recognizable.
190. Timekeeper has a small rotating centrepiece deep inside the opening.
191. Provide a selectable gallery of all stages with unlocked/current states.
192. Preview transformation directly between any two selected stages.
193. Provide named detail spotlights, such as wing, ring or core, that move the view closer.
194. Give every item a short themed idle presentation while retaining free rotation/inspection.
195. List each item's available reaction replays in a gallery.
196. Describe the actual parts/effects of the currently viewed stage.
197. Consistently label locked previews, unlocked stages and equipped stage.
198. Show visual progression from first to final stage.
199. When shop sounds are enabled, provide individual sound previews in item details.
200. Provide a complete replayable showcase: entrance, idle, main interaction and return to rest.

### Verification and handoff

Build each item and every stage as a working actual equipped look, not merely a showroom image. Verify each individual motion, interaction and distinctive stage at phone and PC viewport sizes, plus real device when available. Test idle, launch/flight, dragging, orbit, moon impact, return, portal entry/exit in both directions, counter alignment, layering, scrolling, resizing and interruption where relevant. Verify showroom/actual appearance consistency, stage gallery, locked preview, stage comparison, stage selection, per-item persistence and sync, sound settings, lean mode and existing store/collection flows. Verify repeated actions, close/reopen and preview cleanup, plus existing items and old saves. Use fake cloud only in automated tests and obey repository test instructions. Record tests run and results, untested aspects and per-number completion for 1–200. The unlock economy remains pending until Abi chooses it. Do not claim testing, deployment or real-device verification without evidence.

---

## Appendix H — approved complete tier brief

## Complete skin and rocket tier remodel — one update

### Owner instruction and status

Abi asks for the complete approved tier remodel to be implemented in one update. This single brief contains both the earlier approved tier requirements 1–190 and the latest tier and rocket proposals, with the owner's subsequent yes/no choices. The two series reuse numbers independently, so refer to them as **earlier tier series** and **latest tier series**. This is a specification, not a claim that the work has been implemented, tested or deployed.

Implement the entire approved scope together as one coherent update. Work in safe internal batches as needed, but maintain one integrated checklist, verify their interactions, and report any unfinished or unverified parts honestly. Do not present a partial batch as the completed update. Read current `AGENTS.md`, `CLAUDE.md`, the latest code and existing feature checklists first, preserving prior work. Follow the owner's branch, build and deployment workflow and all existing privacy and fake-cloud testing rules.

Keep gameplay tier calculations and existing reset/achievement rules unless a specific new interaction below was approved. T0–T8 tier, rarity, skill level and Legendary/Mythic cosmetic upgrade stage are different concepts. Existing and generated items retain their own stable IDs, ownership, acquisition, selected stage, saved state and identity. Apply the full visual standard to the normal/default asteroid and rocket as well as all existing skins. Real and preview state must remain separate; previewing or toggling a visual must not spend points, change actual tiers, unlock items or mutate saved equipment.

The previous decision brief authorizes sensible visual defaults when a detail is unspecified, with choices and trade-offs recorded in the feature Markdown. Check current implementation first and reuse it when appropriate. When supporting new approved controls or interactions, keep normal app controls and scrolling usable, make interactions optional where specified and choose sensible defaults. Explicitly report unresolved conflicts rather than silently removing an approved feature. Existing sounds respect the app's sound setting. Lighter mode retains each skin's recognizable appearance and main response.

### Latest decisions and scope

- Latest series 1–62 and 64–100 are approved. **63, the adjustable short/long trail-length choice, is declined.** Maintain the skin-specific trail and its natural speed response, without adding the declined user setting.
- Latest series 101, 102 and 106 are declined. These were the proposed redesign of T4 as a partner with its own movement, the proposed replacement of T5 with a connection-focused role, and the proposed T5 distance-reactive connection. They are not additional requirements. Preserve the earlier separately approved T4 companion and T5 resonance details as written in items 1–100 and the earlier tier series. The declined alternatives must not be used to override those already approved behaviours.
- Latest series 103–105 and 107–115 are approved. For 107, apply the approved directional T6 moon-impact wave; do not interpret it as re-approving the declined T5 item 106.
- A T4 companion, a T7 rotating crown, and the tier-interaction controls in latest items 5–8 and 11 were expressly approved. Implement them as actual usable interactions; preserve existing mechanics and make them optional where requested. The declined latest item 101 does not revoke the earlier approved companion.
- The latest series contains both visual work and approved new interactions. Implement the full interaction, not only a card description, static image or placeholder. Make overlapping descriptions complementary. Keep all approved earlier tier and shop/skill work unless explicitly declined here.

### Latest tier series — approved asteroid and general items

1. T0 Rock — a complete equipped skin with its surface, idle motion, centred counter and responsive held state.
2. T1 Ember — speed-responsive material-specific trail: embers, frost crystals, mechanical sparks, or warm stone dust for default.
3. T2 Dust — small skin-specific fragments orbit the asteroid; at moon impact spread briefly from contact and return to their own paths.
4. T3 Swell — own core/structure responds progressively to speed and settles as it slows: volcanic cracks, Astral Bloom blades, Stormheart arcs, or mechanical shutters/rings.
5. T4 Companion — smaller skin-specific companion with recognizable surface and orbit; while the asteroid is held, tapping companion changes which side it orbits and the selected side persists as the asteroid moves.
6. T5 Hum/Resonance — coordinated pulse between asteroid and companion, travelling there and back after a moon hit, with skin-specific visuals and soft sound governed by sound setting.
7. T6 Shock — actual moon-contact wave using the equipped material; wave briefly lights nearby moonlets as it reaches them.
8. T7 Crown — skin-specific crown; while holding asteroid user can rotate crown and on release it retains selected orientation and resumes motion.
9. T8 Signature — complete skin-specific asteroid, companion, crown, trail and interaction. Stormheart connects core/fragments/companion with arcs; Astral Bloom opens blades and releases crystal petals; Solar Reliquary opens shutters and aligns rings; The World Within opens and reassembles its shell; default asteroid gathers rocky crown then releases stone-dust ring.
10. Tier-up visibly forms the new portion around the equipped skin, is short and does not block normal use.
11. Allow user to enable/disable each unlocked tier's extra interaction while retaining visual appearance; persist choices safely and keep previous default behaviour for existing users.
12. Gallery shows T0–T8 for every applicable skin, including real trail, companion, crown and impact.
13. Legendary/Mythic gallery selects cosmetic stage and T0–T8 tier independently without changing real state.
14. Equipped rocket launch/trail develops with applicable tier in its own hull/engine/material style.
15. Equipped moonlets respond to tier effects in their own appearance, e.g. ice receives frost wave; mechanical rings light.
16. During portal travel the asteroid's trail, companion and crown remain aligned under actual supported mechanics; entry/exit use equipped portal skin. Preserve gameplay physics.
17. Safe preview shows interactions with learned skills such as Split, Twin and Carry-through without changing saved state.
18. Provide a unique, concrete T0–T8 design sheet for each existing, generated, crate-only and newly approved applicable skin, preserving individual shape/arrangement.
19. Display current tier separately from rarity and cosmetic stage.
20. Keep counter, badge, skin silhouette and moon readable, including lighter mode.
21. T1 particles originate from actual skin material: heated cracks, icy edges or metal joints.
22. Trail grows with speed, shortens/fades as asteroid slows or returns.
23. T2 fragments follow varied orbit paths, including front/behind depth.
24. After T2 contact, each fragment returns to its own orbit.
25. T3 core/structure gradually wakes with acceleration, then settles.
26. T3 motion matches skin: plates open, blades unfold or veins brighten.
27. T4 companion forms from a small piece of equipped skin then orbits.
28. Show a subtle position marker when choosing the T4 companion's side.
29. Companion has a smaller recognizable version of main skin's surface/movement and remains distinguishable.
30. T5 pulse travels along the real positions between asteroid and companion and back; preserve the earlier approved pulse without implementing declined latest alternative 106.
31. T5 resonance uses material-specific light, e.g. crystal line, metal joints, stone cracks.
32. T6 wave begins on the actual moon-contact side and particles travel outward.
33. T6 lights each moonlet with its own equipped appearance as the wave passes.
34. T7 crown assembles piece by piece from equipped skin and allows companion a clear path.
35. T7 crown rotation shows a faint intended-angle guide and settles there.
36. T8 aligns core, companion, crown and trail briefly when reached.
37. Each skin gets a unique T8 contact sequence with asteroid/counter still visible.
38. A tier change in flight forms new parts at the moving object without interrupting its path.
39. Real tier decrease under existing rules folds/fades excess parts using the skin's material.
40. Clear persistent on/off controls for each unlocked tier interaction, respecting item 11.
41. Gallery demonstrates trail, companion, crown and impact individually.
42. Compare any two tiers of one skin at the same angle/scale.
43. Compare two skins at one tier.
44. Offer normal and slow-motion demonstrations.
45. Safe full-loadout preview shows asteroid, rocket, moonlet and portal at selected applicable tier.
46. Tiers area shows actual current tier and next requirement using existing rules.
47. Show existing reached-tier/mastery-frame history with the equipped skin. Do not invent historical data.
48. Provide an actual phone-size preview for companion, crown, counter and badge.
49. Full-loadout performance keeps defining shapes and responses while controlling secondary particles.
50. Maintain item-by-item T0–T8 design/implementation/test/review checklist for every applicable skin, including generated and crate-only.

### Latest rocket tier series — approved items 51–100

Before implementing, inspect the real rocket tier calculation, launch contexts and current level/skill interactions. Apply the following to tiers that actually govern the rocket. Keep its selected skin and Legendary/Mythic stage, and ensure the small Add-flight rocket remains readable.

51. T0 Ready — complete equipped hull, fins, engine and short ignition before launch.
52. T1 Ignition — skin-specific short trail grows from actual engine.
53. T2 Engine wake — second layer around main trail, e.g. crystal fragments or mechanical sparks.
54. T3 Deploy — skin-specific wings, engine fins or crystal structures open/shift in flight.
55. T4 Wing companion — one small matching equipped rocket companion with attached trail. Keep this tier companion distinguishable from skill-tree Wingmen.
56. T5 Resonance flight — coordinated pulse from main rocket to companion and engine response in sequence, with skin-specific colours/sound.
57. T6 Launch wave — skin-specific wave from engine briefly illuminates nearby celestial objects.
58. T7 Crown formation — skin-specific moving parts form around rocket, e.g. mechanical rings or crystal facets.
59. T8 Signature flight — complete individual hull, companion, formation and trail sequence, preserving chosen skin and upgrade stage.
60. During tier change in flight, form new parts at moving rocket and keep actual path continuous.
61. Allow user to choose companion to left, right or slightly behind main rocket; remember selection if supported.
62. Companion follows main rocket through landing/return rather than vanishing.
63. **Declined: no adjustable short/long visual trail setting.**
64. Each rocket's launch uses its own unfolding parts, rings or fins.
65. Each rocket's arrival/return folds or settles parts and fades trail from real path.
66. Moon landing has contact effect tied to skin and current tier.
67. Preview displays applicable rocket tier separately from rarity and upgrade stage without covering hull.
68. Small Add-flight rocket shows equipped skin and current tier with readable simplified details and signature trail.
69. Default rocket develops dark hull/fins, engine layers, matching companion and structured final-tier flame.
70. Ruby develops ruby armour, red lights/sparks and matching panel-pattern companion.
71. Sea develops swept fins, blue layered exhaust and companion with blue wake.
72. Moss extends branch markings over hull and releases green light fragments in higher-tier trail.
73. Gold develops articulated gold armour and separate streams; T7 shaped gold-piece crown.
74. Violet develops rotating engine ring into coordinated rings and violet trailing fragments.
75. Slate develops graphite layered fins, silver engine accents and dark-dust formation, distinct from Iron/Zinc.
76. Copper develops worn copper panels, warm engine/sparks and oxidized-metal companion.
77. Crystal develops fins, orbiting facets and refracting final formation.
78. Aurora extends moving colour across wings/trail and links main rocket and companion with ribbons at higher tiers.
79. Night Cathedral develops gothic fins/engine rings while retaining Epic identity.
80. Phantom Orbit develops translucent echo following recent path and fading to stars.
81. Phoenix develops into more complete animated phoenix, with ember feathers as tier effects/trail.
82. Celestial Harrier, Starbreaker and Ember Phoenix each receive individual T0–T8 using their own wings/fins/engines and selected Legendary stage.
83. The Sovereign, The Star Weaver and The Eclipse Vessel each receive individual T0–T8 for every Mythic stage.
84. Tier trail follows actual loop, figure-eight, comet arc or drawn rocket path without cutting corners.
85. Boost ring grows from equipped engine and blends with current tier formation.
86. Docked rocket keeps readable skin/tier; companion and flight structures settle appropriately.
87. Skill-tree Wingmen remain visibly distinct from T4 tier companion when both are active.
88. Missiles use equipped rocket's style and actual visible launch points.
89. Rocket and attached parts stay aligned through portals; incoming/outgoing trails stop/start at respective openings.
90. Rocket tier gallery supports each applicable tier, ignition/flight/arrival replay and same-angle comparison.
91. Legendary/Mythic rocket preview independently selects upgrade stage and tier without changing real state.
92. Show actual small flight size beside large showroom preview.
93. Review complete rocket sequence in motion: launch, turns, portal travel and arrival; record actual device versus simulated viewport.
94. Inventory every registered rocket/livery, including old, crate-only and default; record each tier's design and test status.
95. With both asteroid and rocket tier effects active, keep each trail/companion distinguishable.
96. Distinguish asteroid T4 companion, rocket companion and skill-tree wingmen.
97. Keep rocket trails readable as rocket passes in front of/behind moonlets and rings.
98. Skin-specific rocket ignition, wave and arrival sounds respect sound setting; higher tiers add detail instead of only volume.
99. Lighter-mode rocket retains hull, engine, companion and signature formation while reducing secondary particles.
100. Compare default/Common/Rare/Epic/Legendary/Mythic rockets at equal tier and actual phone size.

### Latest upper-tier redesign — approved and declined items 101–115

101. **Declined.** Do not implement the proposed redesign of T4 as a partner with its own movement. The separately approved existing T4 companion remains in scope.
102. **Declined.** Do not replace T5 with the proposed connection-centred redesigned role. The separately approved T5 pulse/resonance remains in scope.
103. **Approved T6 impact.** Skin-specific reaction starts at actual moon contact, travels over its visible curved surface and briefly lights nearby moonlets as the wave reaches them, then fades.
104. **Approved T7 crown.** Structured skin-specific formation opens, turns and settles around asteroid, with a deliberate clear passage for its companion.
105. **Approved T8 signature.** Every skin gets its own readable beginning, main moment and return to flight/orbit. Astral Bloom opens blades, sends crystal petals across moon and refolds; Stormheart draws fragments inward, strikes with connected arc and pulses through companion before re-forming.
106. **Declined.** Do not add the proposed T5 connection stretching/tightening based on companion distance.
107. **Approved.** T6 impact wave starts at actual point of contact, travels in direction of hit and follows the visible moon surface.
108. **Approved.** T7 crown streamlines in flight, then opens to its full skin-specific formation as asteroid slows.
109. **Approved.** Before T8 impact main effect, moving skin parts draw into a recognizable anticipatory arrangement.
110. **Approved.** After T8 signature response, item pieces return to their own positions in sequence.
111. **Approved.** Default asteroid's companion, rocky shock and fragment crown have full quality and clarity while preserving natural stone identity.
112. **Approved.** Every skin's upper tiers use its own construction, including Stormheart fragments, Solar Reliquary shutters, ice crystals and mechanical parts.
113. **Approved.** Rocket upper tiers have distinct roles: companion flight T4, coordinated engines T5, launch wave T6, flight formation T7, item-specific signature journey T8, using its own look.
114. **Approved.** Gallery can replay T5–T8 consecutively for the selected skin to show differences.
115. **Approved.** Retain earlier approved skin-specific trails, companions, crowns and sounds within the accepted tier roles and honour the specific declines above.

### Acceptance and handoff for this update

- Derive the complete live catalogue and mapping from actual registrations and dynamic generation, including default, old, crate-only and newly approved looks. Provide item IDs, category, current acquisition and explicit applicable tier/stage mapping. No skin should silently use generic art as a substitute for its requested design. The earlier series below supplies specific designs; record any true design gap and make sensible defaults with a written note.
- Implement and test tier-up/down, interactive companion and crown controls, optional effect toggles, rocket tier companion and formation with existing skills and look stages. Respect touch, keyboard, scrolling, accessibility and form interactions. Check tier transitions during movement, portal entry/exit, launch, impacts, return, resize, scroll, reload and interruptions.
- Verify actual equipped appearance, skin-specific tier sequence and all available stage combinations at phone and PC viewports, including full-loadout, normal/default skins, generated looks, lighter mode and sound settings. Check that progress, points, real equipment and ownership cannot change from previews. Automated tests use fake cloud and run one at a time under repository instructions.
- Visually inspect motion when available, including the real in-app objects and not only still frames. Document tests and measurements, device vs simulated status, audio actually heard or not, all design defaults, incomplete items and failures honestly. Follow the earlier authorization to proceed with best available checks if a real device or live visual review is unavailable. Do not claim all features verified merely because code or a nonempty canvas exists.

---

## Earlier approved tier series 1–190

The following is incorporated in full. Its numbering is independent of the latest series above. When a latest proposal explicitly declines a new alternative, preserve the earlier approved behaviour unless the owner specifically revoked it. Any genuine incompatibility should be recorded, and independent work should continue.

## Skin-specific tier remodel — approved items 1–190

### Owner request and status

Abi approved every proposal numbered 1–190 in this brief. Remodel the existing T0–T8 visuals so every applicable skin, including the normal/default look, has its own coordinated appearance and effects at each tier. This document records approved requirements; writing it did not implement, test or deploy them. The work must cover all actual applicable registered items, including older shop items, defaults, generated items, crate-only items, earned items and new designs approved in earlier briefs.

Read the latest `AGENTS.md`, `CLAUDE.md`, relevant existing feature notes and current code before implementing. Follow the repository's privacy, branch, testing and source/build instructions, and preserve data and existing functionality. Consult the previously approved skin remodel, shop effects, and Legendary/Mythic briefs as well as owner decisions. Those documents still apply. Check current repository status before assuming any work is missing or complete.

The inspected repository snapshot named the existing asteroid tiers T0 Rock, T1 Ember, T2 Dust, T3 Swell, T4 Companion, T5 Hum, T6 Shock, T7 Crown and T8 Gold. Verify names and actual mechanics in the current code. The owner approved the tier-specific visual direction below; do not alter the app's tier calculation, thresholds, reset behaviour, object physics, existing item acquisition, ownership, equipment, prices or game rules without separate approval.

A **tier** (T0–T8) is distinct from an item's **rarity** and from its Legendary/Mythic **cosmetic upgrade stage**. Legendary items have three approved stages and Mythics five. A skin's selected, legitimately unlocked stage must combine with its actual current tier. Previewing an arbitrary tier or locked stage must never unlock, spend, change equipment, progress or saved choices. Refer to the owner decision document for entry-based upgrade progression and unresolved economic questions; do not invent prices.

Scope by actual category: implement T0–T8 for every skin that actually participates in the relevant tier system. Where rockets, moonlets and portals react to an asteroid or other existing tier, express the current applicable tier in their own design without inventing independent tier mechanics. Titles, themes and abilities that do not use tiers still need faithful previews; do not falsely present them as tiered. The owner requested a complete item-by-item inventory and explicit tier mapping. The earlier discussion did not enumerate every dynamically generated name, so derive the full actual runtime catalogue from registrations and generation rather than assuming the examples below are complete. Give every applicable generated ID a stable individual design and record each mapping.

### Approved tier structure — items 1–12

1. **T0 Rock.** Show the full equipped skin as a finished resting object, including its own surface, core and idle motion.
2. **T1 Ember.** Add a small skin-specific trail that originates from the relevant material, e.g. hot metal flecks, frost or illuminated crystal particles.
3. **T2 Dust.** Add a ring of the skin's own material around the asteroid; centre it on and move it with the real asteroid.
4. **T3 Swell.** Make the skin's existing energy, heat or material effect larger and steadier as a development of earlier tiers.
5. **T4 Companion.** Add a smaller companion made from the equipped skin's material and shape, visibly related to the main object.
6. **T5 Hum.** Give the skin two coordinated motion/light layers and a suitable item-specific hum when sounds are enabled.
7. **T6 Shock.** Show the skin's own shock ring at the relevant actual interaction/contact point, with its own materials and colours.
8. **T7 Crown.** Form a distinct crown from that skin's own pieces, such as crystals, arches, moving mechanism, branches or plates.
9. **T8 Gold.** Create the most elaborate tier appearance for that skin, coordinating bright highlight, complete trail and structure while retaining its own colours/materials. The owner later approved cold highlights for ice and warm highlights for molten skins; do not make every look identical gold.
10. **Tier-up.** Construct the new tier effect from that skin's existing parts and settle into the new appearance.
11. **Tier preview.** Let the shop select T0–T8 and demonstrate idle, movement and reaction; for Legendary/Mythic select the upgrade stage independently.
12. **Tier return.** When tier decreases or resets under existing app rules, transition smoothly to the actual correct tier.

### Approved item-specific design directions — items 13–64

13. Default asteroid: T1 rock dust; T2 orbiting grit; T3 warmer cracks; T4 small companion rock; T5 deeper glow/rumble; T6 stone-dust shock; T7 rough fragment crown; T8 bright comet-like stone trail.
14. Iron rock: metal filings, iron pieces, iron companion, chipped-plate crown and contact sparks.
15. Basalt rock: volcanic dust, basalt shards, warm cracks, dark volcanic-ridge crown and T8 dark dust plus restrained embers.
16. Moss rock: green motes, mossy ring and companion, mineral-branch crown.
17. Slate rock: thin slate chips in layered bands, stacked-slate companion and crown.
18. Rust rock: rust dust, chipped metal and weathered companion; higher tiers reveal warm metal.
19. Sand rock: flowing grains, rotating sand ring, eroded companion and wind-carved crown.
20. Clay rock: baked dust, cracked fragments, clay companion and earthen contact ring.
21. Pine rock: green motes, needle-mineral ring, branch-bearing companion and branch crown.
22. Dusk rock: violet-grey dust/rose edge, matching companion/crown and rose-to-violet T8 trail.
23. Ironstone, Froststone and newer Basalt asteroid each get distinct tier pieces: metallic flecks, pale mineral dust and volcanic fragments respectively.
24. Ice rock: ice chips, broken ice ring, frozen companion, clear-point crown and cold contact ripple.
25. Frost rock: frost dust/branching frost, frost-coated stone companion and branching crown; distinguish from clear ice.
26. Glass rock: translucent shards, reflective lines, fractured-glass companion and individual glass-face crown.
27. Cobalt rock: blue crystal chips, point ring, faceted companion and lit crown.
28. Jade rock: pale dust, polished fragments/companion and a vein-lighting shock.
29. Amber rock: warm particles/translucent pieces, companion with visible inclusion and amber-facet crown.
30. Rose rock: mineral-petal ring, smaller petal companion and T7 opening-petal crown.
31. Ash rock: ash, dark fragments and faint warm companion; contact lifts ash.
32. Collector and Curator rocks: use their own mixed minerals in all tier pieces; Collector has balanced ring/companion, Curator a more elaborate suspended arrangement.
33. Ember rock uses cracks, embers and coal companion; Magma uses moving plates, molten fragments and separate molten companion.
34. Aurora rock: ribbons wrap into trail/ring/crown, smaller ribbon on companion and brief aurora shock wave.
35. Void rock: its fragments form ring, companion formation and crown; light curves inward without hiding core.
36. Toxic rock: green pockets light nearby fragments; smaller-pocket companion and green mineral shock.
37. Glacier Core uses seams and ice dust; Emberforge uses molten channels/embers; Verdant uses branching veins/lit fragments. Each has its own matching companion, shock and crown.
38. Eclipse Citadel builds tiers from arches; Stormheart from its core/fragments; Astral Bloom from crystal blades. Their companion, shock and crown retain those individual shapes.
39. Generated quartz/crystal looks: rings/crowns use that individual item's points; Rare Quartz companion is a smaller version of its actual formation.
40. Generated granite/flint/pumice: retain specific grains, crusts/cavities on companion and fragments; impact dust matches material.
41. Generated coal/copper: dark layered chips/restrained warmth vs metallic copper/oxidation pieces.
42. Generated chalk/marble/zinc: pale dust vs continuous veins across fragments vs chipped metal layers.
43. Generated agate/opal/garnet: banded pieces vs internal colour vs deep-red points.
44. Generated onyx/pearl/topaz: dark reflective fragments vs smooth growths vs gold crystal points.
45. Generated lapis/moonstone/beryl: gold flecks/pale seams vs translucent plates vs long crystals at varied angles.
46. Each generated ID keeps its own stable shape/arrangement at all tiers, including companion and crown, even when material is shared.
47. Nova rock: star core/fractured shell; smaller star-fragment companion and warm arc crown.
48. Solar rock: golden channels feed trail, companion and crown; shock travels through channels outward.
49. Pulsar rock: ring/companion/crown follow its measured core pulse, shock expanding on the pulse.
50. Archivist rock: engraved fragments form ring/crown, colour passes through sequentially.
51. Prism rock: crystal facets refract tier effects, companion has inner prism, T8 trail carries separated colours.
52. Solar Reliquary: shutter, golden-ring and sun-core tier language; small enclosed-sun companion and own mechanical crown.
53. Abyssal Crown: spire ring/crown, small crowned companion and contact-side sequential spire shock.
54. The World Within: miniature moon and shell remain recognizable; higher tiers add shell formation and companion world consistent with selected Mythic stage.
55. Every other approved Legendary/Mythic item needs an individual full applicable tier plan tied to its own design and stages. Heart of the Void uses its shards/distorted light; Sleeping Titan uses plates/core. Do not substitute a generic rarity effect; record each mapping before implementation.
56. Rocket tiers develop the equipped rocket's hull, wings, engine and trail. Ruby uses ruby panels; Sea blue exhaust; Moss branching markings; Gold layered engine; Violet engine ring.
57. Slate/Copper rocket looks use their graphite fins/dark-dust trail vs worn copper/warm engine/sparks.
58. Crystal/Aurora rockets use their crystal fins/fragments vs moving colour band/layered trail.
59. Legendary/Mythic rockets keep selected approved upgrade-stage transformation while adapting applicable rocket-tier effects to their own wings, rings, trails and arrival.
60. Normal, Quiet Orbit, Halo, Orrery and approved Ember/Frost moonlets retain their own surfaces/rings as applicable tier changes; tier response uses their own materials.
61. Normal, Tidal, Shattered Horizon and approved Legendary/Mythic portals keep their own frames/crossing reactions at every relevant tier; effects follow real portal position/angle.
62. Multiple equipped asteroid/rocket/moonlet/portal looks each retain identity; effects stay attached and distinguishable.
63. Keep counter, badge and silhouette readable on phone; lean mode preserves defining tier appearance with fewer secondary particles.
64. Inventory every registered skin, including old crate-only and dynamically generated entries, and document individual T0–T8 mapping where applicable. Previous examples were not a full generated-name inventory.

### Approved refinements — items 65–114

65. Preserve the original skin's surface/silhouette at high tiers.
66. Develop each tier progressively from the previous look.
67. T1 trail is recognizably the equipped material at small size.
68. T2 ring has depth, passing in front/behind and following position/scale.
69. T3 visibly changes an existing part, e.g. blade opening, crack warmth or plate separation.
70. Each T4 companion has a small recognizable version of that skin.
71. T5 pulse and sound suit the material and respect sound settings.
72. T6 shock matches material and originates at actual contact.
73. T7 crown structure is individual to the skin.
74. T8 coordinates core, companion, crown and trail as one design.
75. T8 bright highlights complement the item colour, including cool ice and warm molten looks.
76. Each tier-up builds the new part from the existing item and settles.
77. Tier changes use the parts available at the currently selected upgrade stage.
78. Tier badge stays attached through orbit, drag, flight, impact and return.
79. Entry counter remains readable against bright cores/crowns.
80. Tiered skin, badge and effects remain aligned through portal entry/exit; trails stop/restart at correct portals. Preserve existing companion mechanics.
81. T4 companion follows a clear path without apparent detachment on fast turns.
82. Crown formation stays centred as the asteroid rotates.
83. Trail/fragments respond smoothly to actual speed.
84. Repeated T6 shocks stay distinct and fade without hiding moon/asteroid.
85. Verify visibility over bright and dark moon areas.
86. Maintain alignment during surrounding page scroll.
87. Explicit tier sheet per registered applicable skin: T0–T8 surface, trail, ring, companion, hum, shock, crown and final.
88. Include defaults, old shop, rewards, crate-only, generated and newer Common–Mythic.
89. Stable generated design across visits.
90. Compare similar Ice, Frost, Froststone and Glacier Core at same tier.
91. Retain an increasing Common-to-Mythic visual gap at every tier.
92. All three Legendary stages combine with T0–T8 while revealing stage-specific parts.
93. All five Mythic stages combine with T0–T8 using their own shell/ring/fragment transformations.
94. Preview locked stages and all tiers without unlocking or mutation.
95. A real tier change preserves selected unlocked stage.
96. Each rocket gets its own applicable tier exhaust based on actual engine/wings/material.
97. Rocket wings/rings/trails stay attached through flight.
98. Rocket tier-up is themed to its own mechanical, crystal or other design.
99. Small Add-flight rocket shows equipped skin and readable tier details.
100. Each moonlet's applicable tier response follows its own surface/ring/fragments.
101. Multiple moonlet skins and ring paths remain distinguishable.
102. Portal tier details follow the actual frame/angle.
103. Entry/exit responses use the equipped portal material and applicable tier.
104. Even elaborate portals keep opening/object/exit direction clear.
105. Provide a T0–T8 gallery for each applicable skin with descriptions.
106. Compare two tiers of the same skin at consistent scale/angle.
107. Replay tier-up without changing real tier/equipment.
108. Show actual in-app phone size alongside enlarged showroom.
109. Preview a complete selected loadout at a selected applicable tier with independent effects.
110. Tier/stage previews must not mutate progress, equipment, ownership or currency.
111. Review each skin's stages/tier combinations in idle, movement and main interaction.
112. In lean mode preserve signature shape, companion, crown and main reaction.
113. Catalogue checklist marks each item/tier designed, built, visually reviewed, tested and incomplete.
114. Use recordings/frame checks at phone and PC viewports; distinguish real device from simulation.

### Approved refinements — items 115–155

115. Each tier has a readable outline even when paused.
116. Skin, number, ring, companion and crown share the correct moving centre.
117. Surface markings rotate with object; independent pieces use their own orbital paths.
118. Keep consistent front/back ordering around core.
119. Trails emit from the correct actual skin surface without gap/jump.
120. Trail follows true path through fast turns and fades as movement slows.
121. T4 companion forms from that skin's material, then settles into orbit.
122. T7 crown grows/assembles in a way fitted to that skin.
123. T8 core trail, particles and final-tier light remain distinguishable.
124. Tier-up does not block app use or asteroid interaction.
125. Rapid tier changes resolve to current tier cleanly without leftover old pieces.
126. Companion material behaves appropriately: glass refraction, moss growth, metallic highlights, etc.
127. Impact particles match equipped material and contact.
128. T5 pulse/hum uses own core/cracks/rings/markings, not generic flash.
129. Existing skin parts may become tier parts while retaining identity, e.g. Stormheart fragments and Solar Reliquary rings.
130. Generated same-material items retain individual shape/markings in companion, crown and trail.
131. Distinguish similar colours using shape/surface/motion.
132. Epic higher tiers develop unique structures such as Astral Bloom blades or Eclipse arches.
133. Legendary tiers have developed rings/frame/companion/reaction consistent with item.
134. Mythic tiers transform formations/motion while preserving selected stage.
135. Tier-up, impact and launch sounds play on actual events and respect settings.
136. Label chosen upgrade stage and previewed tier together.
137. Give skin-specific accurate tier descriptions.
138. Keep chosen stage fixed when comparing tiers.
139. Keep chosen tier fixed when comparing stages.
140. Exiting preview restores real equipped item, stage and app tier.
141. During development label incomplete stage/tier combinations honestly.
142. Where app shares an asteroid tier with rockets, reflect it via equipped rocket's own engine/wings/trail.
143. Small Add-flight rocket retains recognizable shape/engine colour/trail at simplified scale.
144. Moonlet tier accents use its own surface/rings/fragments at readable size.
145. Portal tier accents develop its own frame/crossing response.
146. Simultaneous loadout reactions remain visually separate and recognizable.
147. Inventory real item IDs and their applicable T0–T8 mapping.
148. Check each skin at actual phone size including counter/badge/major structures.
149. Review selected palette combinations against moon/background.
150. Review idle, movement and reaction separately.
151. Interrupted animations and skin/section/preview changes leave no detached pieces or lingering effects.
152. Card, gallery, live preview and equipped look show the same recognizable item/tier design.
153. Compare normal vs lean, keeping main shape/signature response.
154. Track designed vs built vs automated test vs visual review separately for each item/stage/tier.
155. Keep a clear list of missing tier combinations and effects.

### Approved refinements — items 156–190

156. Each T0 is a complete baseline, enabling later changes to be seen.
157. T1 particles originate from appropriate skin material: ice, embers, exposed metal, etc.
158. T2 fragments vary in size/depth while centred on asteroid.
159. T3 reveals more of each actual material: separate glass faces, glowing veins, plate joints, etc.
160. T4 companion has its own visible markings/face as it turns at small size.
161. T5 two layers move at coordinated but distinct speeds/directions.
162. T6 shock shape expresses the material: sharp facets, frost branches, fractured stone dust, etc.
163. T7 crown fits actual skin silhouette, including long crystals vs rounded stones.
164. T8 brightest light, trail and pieces derive from the skin's design.
165. On a real tier decrease, remove/fold higher-tier pieces smoothly according to existing tier rules.
166. Tier-up never hides the main asteroid, counter or position.
167. Companion stays visually coherent through held, launched, portal and return states while preserving existing companion mechanics.
168. Earlier tier material details remain visible when later crown/companion/trail appears.
169. Existing sound controls govern material-specific soft tier sounds for ice/stone/metal/crystal.
170. Balance combined sounds during concurrent tier-up/impact/other effects.
171. Impact shock/particles spread from actual side/contact point.
172. Rings, crowns and companions scale/reposition with real object size.
173. Show actual tier separately from rarity and selected cosmetic upgrade stage.
174. In gallery compare current tier with next and replay transition.
175. Describe each skin's tier-up accurately, e.g. crystal points form crown.
176. Respond immediately to tier/stage selection, finishing or shortening old animations safely.
177. Pause any preview tier, turn/inspect skin, companion/crown, resume.
178. Replay applicable launch/flight/impact/portal event without changing progress.
179. Label item, upgrade stage and preview tier during inspection.
180. Closing live preview restores selected item/stage/tier and shop scroll position.
181. Inventory asteroids, rocket liveries, moonlets, portals and other categories actually using or responding to tiers.
182. Give non-tiered titles/themes/abilities faithful previews without implying nonexistent tier upgrades.
183. With multiple equipped looks, avoid one item's glow/particles hiding another's identity.
184. Preserve current tier calculations and resets; this is an approved visual remodel.
185. Track T0–T8 for every applicable item including default/generated, with missing combinations explicit.
186. Validate item identity/tier correspondence across card, gallery, live preview and equipped view.
187. Test narrow/wide phone viewports, scroll and orientation so structures stay aligned.
188. Limit excess particles/drawing at high tiers while retaining core, companion, crown and signature reaction.
189. Record complete T0–T8 sequences for owner visual review before release; report actual device vs simulation.
190. List any item-specific tier decision requiring owner input; do not silently use a generic effect.

### Implementation and verification

- Derive the complete actual runtime item inventory, including dynamically generated, old, newly registered, crate-only, earned and default looks. Record stable ID, name, category, rarity, acquisition, whether and how it participates in tiers, available cosmetic stages, renderer and an item-specific T0–T8 design. Inventory non-tiered categories too, marking why tier designs do not apply. Preserve IDs, old ownership, saved equipment, progress, crate odds and all existing functionality.
- Develop art/effects for the actual in-app object and a matching representation in shop cards, gallery and preview. Tie transforms, scale, depth, speed, actual impact/contact and portal location to the live object. Avoid separated overlay anchors and trails bridging portals. Do not let decorative effects change gameplay, obscure controls or interfere with user input.
- For every applicable skin and Legendary/Mythic stage, verify all nine tier states and transitions, including increase, decrease/reset, rapid transitions, interrupted animation, preview cancellation and switching equipment. Exercise orbit, hold, drag, flight, impact, return, portal crossing and multiple active looks as applicable. Check Add-flight rockets, moonlet depth, real portal angles, different colours, zoom/rotation/scroll/resize/orientation and lean mode.
- Verify preview selection/locked stage inspection cannot spend, unlock, change saved equipment or real tier; exiting restores selected item/stage/tier/scroll. Verify actual upgrade stages and progress persist according to the separately approved owner decisions; do not conflate them with temporary T0–T8 tiers.
- Use existing fake-cloud tests and run relevant repository checks sequentially. Add focused regression tests where needed for actual alignment, lifecycle, tier/stage isolation, old data and complete catalogue coverage. Visually inspect moving sequences and document where automated tests, headless viewport review, real iPhone and real Windows review were or were not performed. Report performance measurements on the actual device if available.
- Provide an item-by-item, stage-by-tier checklist and status for approved numbers 1–190, explicitly listing incomplete and unverified combinations. Describe actual decisions needed for names or categories not specified here. Do not equate a nonempty canvas, generic recolour or static card with a finished skin-specific tier design. Do not claim implementation or release without evidence.

---

## Appendix I — shop remodel and owner decisions

## Shop catalogue remodel, stage progression and portal gun — owner decisions

### Purpose, scope and status

Abi approved shop remodel proposals 1–165, subject to the decisions and open details recorded below. She asked for this full handoff. These are requested changes, not a claim that they are already implemented or tested. Read the latest repository `AGENTS.md`, `CLAUDE.md`, current feature checklists and code. Consult the previously approved shop-effects brief (items 1–170), Legendary/Mythic brief (1–200) and item-quality brief (201–280); this document supplements them rather than discarding their requirements. Check latest main and the existing implementation before modifying anything.

The screenshot motivating this work showed older looks such as Moss rock, Amber rock, Collector rock, Frost rock and Ice rock represented by generic coloured balls while Glacier Core had a distinct rock. Remodel every existing item to the new quality standard: shape, material, colour, animation and suitable effects should identify the item consistently on its card, showroom, live preview, equipped object, Daily Shop and Collection. Include defaults, pre-existing shop items, crate-only items, earned items, generated catalogue items, titles, abilities, themes and newer looks. A generic sphere or a name-only replacement does not satisfy the intended work. Each item should be unique and polished, with the rarity progression retained. The full runtime catalogue must be inventoried, including generated names and stable IDs; it must not be assumed to contain only the named examples below.

Preserve existing names, IDs, rarity, ownership, equipment, prices, crate availability, unlock methods and gameplay unless an explicit owner decision below changes them. Remodels apply to actual in-app visuals and interaction effects as well as icons. Keep sound preferences, safety of previews, the app's dark palette, phone/PC usability and existing lean mode. Do not add gameplay effects to cosmetic upgrades without approval. Never store customer contact information. Follow the repository's real source/build boundaries and fake-cloud test rules.

### Confirmed decisions and open questions

#### Entry-based Legendary and Mythic upgrade progress

- Owner's correction to Q1: count **entries made while an item is equipped**, not moon impacts, launches, crossings or other object-specific interactions. The more entries made with it equipped, the more its stages progress.
- The proposed cumulative thresholds below were included in the assistant's subsequent 'everything else' approval. Interpret counts cumulatively per item. Stage 1 comes with obtaining the item.

| Rarity | Stage | Cumulative entries while equipped |
| --- | --- | ---: |
| Legendary | 1 | 0, when obtained |
| Legendary | 2 | 25 |
| Legendary | 3 | 75 |
| Mythic | 1 | 0, when obtained |
| Mythic | 2 | 35 |
| Mythic | 3 | 85 |
| Mythic | 4 | 160 |
| Mythic | 5 | 275 |

- A single saved entry was proposed to count toward every eligible item equipped at the moment the entry is made, e.g. the equipped asteroid, rocket, moonlet and portal skin. The user's 'yes to everything else' is treated as approval of this proposal. Keep separate progress per item and resume it after unequip/re-equip.
- Earlier assistant suggestions included shop-point prices, but the owner rejected that initial answer and emphasized entries. The later proposal explicitly asked whether points should also be charged; 'yes to everything else' is ambiguous about whether that means the prior question or the entry-only approach. **Do not deduct points or invent a price without clarification.** Implement entry tracking, cumulative progress and independent unlocked-stage/preview work. Record this ambiguity and keep any additional point-cost step configurable or pending without blocking the entry-based features.
- Count a newly saved entry once, with equipped item IDs captured at the time of creation. Do not double count edits, failed saves, reloads, imports, sync retries or duplicate delivery. Do not retroactively credit historical entries where equipment at creation is unknown. Persist progress with stable item IDs; reconcile sync/retries and concurrent devices without lost progress or duplicate increments. Follow existing storage/sync patterns and document handling of deletion and device conflicts rather than silently inventing destructive semantics.
- Unlocks are permanent. Each item retains its own progress, unlocked stages and selected unlocked stage; synchronize these through the app's existing sync system. Stages already legitimately unlocked and old saves must remain valid. Previewing must not unlock, spend, change ownership or overwrite the equipped stage.
- Duplicate crates give shards. Preserve the existing duplicate reward behaviour; the earlier idea of a separate shard-for-stage exchange was not separately agreed as a requirement.
- Legendary/Mythic items are mostly crate items, with only a very few available in the shop. Preserve any existing ownership and current acquisition methods unless an explicit catalogue change is approved; do not silently remove or reprice existing items. Exact identities of the few shop-available items were not chosen.

#### Portal gun decisions

- Base look: approved **Crescent cannon** — pitch-black moon-shaped body, recessed luminous core and short barrel. Glow shows next portal colour; fit phone above bottom controls and PC in a usable position.
- G1 approved: while equipped, hold Alt and left-click on PC to shoot, keeping ordinary clicks usable. Respect existing alternate controls and accessible activation where possible.
- G2: owner asked for a **better phone aiming proposal** and has not yet approved a replacement. Proposal for discussion: tap the gun to enter an explicit aiming mode, then drag anywhere in an unobstructed aiming area while a floating crosshair/ghost ring follows the finger with a small offset so the fingertip does not hide it. The aim line originates at the actual muzzle. Lift to fire, or drag back to the gun/cancel control to cancel. Avoid capturing normal scrolling, buttons, form fields or the asteroid slingshot, and retain a clear way to exit aiming mode. Make placement and cancellation discoverable. This is a proposal, not a confirmed design; do not present it as approved.
- G3 approved: allow the gun to be moved to a comfortable position, remembering it per device; keep it visible and operable after resize/orientation change and out of critical controls.
- G4 approved: quick muzzle flash, gentle recoil, soft sound subject to existing setting, short phone haptic if supported.
- G5 left blank by the owner. Existing two-colour display and colour-switch behaviour are recorded as built; preserve them. Do not infer approval of a new change solely from the blank answer.
- G6 approved: small illuminated dots show the number of currently open portal pairs; accommodate pair limits and make the meaning accessible.
- G7 was not explicitly answered. The earlier suggestion was a red shortened aim line over invalid placement. Preserve current behaviour; do not treat an explicitly unanswered item as separately approved.
- G8 approved: portal created by a shot faces back towards the gun; verify from different angles and preserve existing geometry.
- G9 approved: ghost placement ring at the intended point plus a clear indicator of the partner portal's outgoing direction. Match actual placement/physics and avoid implying a partner exists when it does not.
- G10 approved: gun skins in the shop, following the established Common-to-Mythic quality gap. Individual skin designs and acquisition details were not specified. Preserve existing gun functionality and do not claim generic recolours meet a future unique skin design.

#### Other open-question answers

- Q3 permanent unlocks: yes. Q4 duplicate crates: shards. Q5 cross-device stage/selection/progress sync: yes, with retry-safe state and honest conflict handling.
- Q6–Q8 order approved: (1) alignment, defaults, old icons, (2) existing Common/Rare/Epic remodels and core shop previews, (3) complete and visually review the three started Legendary/Mythic asteroids, (4) complete remaining Legendary/Mythic items in testable groups, (5) Collection/Wishlist and remaining presentation alongside the related work. Check current repository status first; do not mistake historical incomplete status for current evidence.
- Q9 approved: individual signature sounds with a shared rarity family, soft during ordinary use, respect sound setting, avoid excessive combined volume.
- Q11 approved Crescent cannon. Q12 approved order: Phoenix rocket, R4 Legendary asteroid rules, R5 Legendary rocket rules, R6 Legendary moonlet rules, R8 Mythic comet, R13 Mythic Eclipse moonlet. Propose genuinely individual rules for R4/R5/R6 before building them; owner specifically asked they not duplicate existing skills. Prior notes say Phoenix should be a whole animated phoenix, R8 turns into a comet, and R13 needs a better proposal. Do not mark new rules selected when they were not.
- Q13 approved parked-item interpretations: slingshot arm effect reacts to item; rockets have distinct launch and trail; deal drawer puts name, stage and next action first with remaining details in expandable sections; analytics loading skeletons match future card/chart positions; 'last updated' clearly distinguishes local changes from successful sync. Preserve actual behaviours and data.
- Q14 approved: per-item/stage short motion recording on phone and PC viewports showing idle, movement, main reaction and return; include frame sheets for fast events and inspect the actual app as well as showroom.
- Q15 approved: a roughly five-minute real-iPhone/Windows check of asteroid preview, dragging, impact, return, rocket preview including launch/trail, portal, shop and persisted equipped look/stage. Clearly distinguish simulated viewport tests from real device checks.
- Q16 approved: measure real-device frame time before claiming smoothness. 16.7 ms corresponds to a 60 Hz frame interval; treat as a target, not a universal hard promise, and record missed frames, long stalls and device refresh rate. Preserve identity in lean mode.
- Q17 approved: investigate Safari crash with existing `?lean=1` and crash report. Compare sessions, canvas dimensions/count, device pixel ratio and long tasks, starting with large/continuously animated canvases. These are hypotheses, not proven cause; respect privacy and do not send the report externally.
- Q18 approved: record Stormheart on real iPhone while idle, held, in flight, on moon impact and returning, including after scroll and another theme colour; compare to showroom. Report whether real device access actually exists.
- Q19 approved: resolve narrow-PC bottom-bar label overlap while preserving access to all actions and phone layout.
- Q20 approved: shared workflow document for branch ownership, review, builds/deployment and honest incomplete status; begin with a read-only shop and checklist audit, respecting actual owner branch/deployment rules.
- Q21 approved: concise AGENTS item-art rules for actual-size readability, bright/dark moon contrast, distinct stages, lean-mode identity, observed motion and honest real-device status. Respect existing instructions.
- Q22 approved: real pictures for old items, readable actual-size moonlets, safe Try in app, item sounds, comparison of appearance/effects. Show gameplay stats only for items that actually affect them.

### Approved remodels 1–43

All descriptions apply to cards, showroom, live preview and actual equipped appearance, with signature effects attached to the true moving object. New shapes and effects must preserve current ownership/acquisition, rarity and function.

1. Default asteroid: irregular charcoal rock, layered stone, small craters and softly lit edge; existing fire attached; moon impact produces rock dust.
2. Iron rock (Common): chipped dark iron plates, scratches and metallic seams; highlights catch moonlight.
3. Basalt rock (Common): rough volcanic stone, angular ridges, tiny warm cracks and dark flight dust. Keep it distinct from the newer Basalt asteroid.
4. Moss rock (Common): uneven deep-green moss on a rocky core, small mineral growths and green motes.
5. Slate rock (Common): thin overlapping dark layers, sharp broken edges and cool highlights.
6. Rust rock (Common): weathered iron, rust patches, pits, exposed metal and rust-coloured dust.
7. Sand rock (Common): pale eroded stone, wind-carved grooves and sand-grain trail.
8. Clay rock (Common): warm baked surface, broad cracks, chips and a clay-dust impact puff.
9. Pine rock (Common): dark stone with branching needle-like green minerals and faint motes.
10. Dusk rock (Common): purple-grey stone, dark side, softly rose-lit edge with changing light.
11. Ice rock (Rare): solid blue-white ice, deep internal fractures, uneven surface and impact chips.
12. Glass rock (Rare): dark translucent fractured glass, internal light and edge glints.
13. Frost rock (Rare): dark stone covered in branching frost, frost dust and impact shimmer.
14. Cobalt rock (Rare): jagged dark-blue mineral, bright seams and travelling blue highlights.
15. Jade rock (Rare): irregular polished jade, pale inner veins and gentle impact glow.
16. Amber rock (Rare): translucent amber, darker suspended inclusions and moving warm interior light.
17. Rose rock (Rare): dark-rose mineral petals around core with softly lit edges.
18. Ash rock (Rare): charcoal, silver ash, warm cracks and short ash plume.
19. Collector rock (Rare): polished dark stone with contrasting embedded minerals catching light individually; preserve collection-reward unlock.
20. Ember rock (Epic): fractured coal-like body, bright core and cracks; impact flare and embers.
21. Aurora rock (Epic): dark crystal and coloured ribbons flowing over/around it, thin colour-band trail.
22. Magma rock (Epic): broken volcanic plates above molten core, brighter in flight and impact pulse.
23. Void rock (Epic): uneven black core with sharp floating fragments, purple rim and inward-curving particles.
24. Toxic rock (Epic): dark armour, luminous green pockets, crystal growths and fading light droplets.
25. Curator rock (Epic): refined dark core with suspended minerals spreading on impact; preserve earned unlock.
26. Nova rock (Legendary): small star core within fractured dark shell, warm arcs and impact ring; preserve earned unlock.
27. Solar rock (Legendary): dark rock, wide golden channels, heated orbiting fragments and gold-spark trail.
28. Pulsar rock (Legendary): dense blue-white core, broken rings and coordinated measured pulse intensified on impact.
29. Archivist rock (Legendary): dark faceted core, engraved floating fragments, sequential colour cycle; preserve set unlock.
30. Prism rock (Mythic): dark crystal with separated facets and lit inner prism; refraction and impact alignment.
31. Ruby livery (Common): graphite rocket hull with ruby panels, red engines and fine ruby trail.
32. Sea livery (Rare): deep-blue hull, swept fins and fluid blue exhaust.
33. Moss livery (Rare): dark-green hull, branching mineral markings and green particle trail.
34. Gold livery (Epic): black hull, shaped gold armour, illuminated seams and layered engine trail.
35. Violet livery (Legendary): sculpted dark hull, violet-lit wings, rotating engine ring and fragment trail.
36. Default rocket: complete hull, fins, engine and aligned exhaust with polished normal appearance.
37. Existing titles: distinctive readable name/rarity presentation; e.g. Night shift moonlit accent and Hour legend celestial frame. Preserve actual title text and function.
38. Existing abilities Gold dust, Pop, Wake, Echo ring, Star rain, Launch flare, Hard hitter, Crown fall and Aurora: individual icons and faithful launch/landing/hard-bounce demonstrations matching actual effects. Include any additional existing abilities discovered in the full audit.
39. Themes: real miniature previews of each existing theme's actual shapes and framing, e.g. Gothic arches, Cyber cut corners/circuit lines, Observatory star-chart style. Include other registered themes.
40. Generated rocks: inventory every actual generated ID/name and give each a stable individual material-based shape, surface and effect. Account for changing runtime generation/registration and existing saves, including crate-only generated items; no blanket generic icon.
41. Default moonlet and portal: detailed normal look, matching preview, aligned ring/opening/lighting and appropriate interactions.
42. Same recognizable design across card, large view, preview, equipped state, Daily and Collection; preserve existing economics.
43. Audit complete runtime catalogue including earned, crate-only, generated and existing Legendary/Mythic items so no item silently falls back to generic placeholder.

### Approved refinements 44–90

44. Iron: dark stone beneath chipped metal, scratches follow each plate.
45. Basalt: porous patches and sharp broken ridges, distinct from newer Basalt asteroid.
46. Moss: varied patch sizes and raised growth with visible exposed rock.
47. Slate: thin layers visible around outline with a few lifted chips.
48. Rust: deep oxidation blends into exposed scratched metal, worn brighter edges.
49. Sand: grains peel away from grooves into trail during flight.
50. Clay: cracks vary in width/depth with small chips.
51. Pine: multiple branching mineral clusters visible at different angles.
52. Dusk: subtle mineral bands visible even on darker side.
53. Ice: fractures at different depths and clear areas showing inner layers.
54. Glass: differently angled faces/reflections, dark edges define silhouette.
55. Frost: branching frost spreads briefly from moon contact, then rests.
56. Cobalt: raised crystal edges from seams catch light separately.
57. Jade: pale veins beneath surface, worn darker stone.
58. Amber: inclusions have distinct shapes and stable positions through rotation.
59. Rose: mineral petals layered at varied depths around darker core.
60. Ash: loose flakes lift with acceleration to reveal warmth.
61. Collector: individually cut/materialed minerals balanced around core.
62. Ember: inner light slowly breathes and flares more quickly at impact.
63. Aurora: ribbons wrap around surface and pass behind asteroid.
64. Magma: plates shift slightly with brightening core and remain attached.
65. Void: each fragment has recognizable shape and stable front/back orbit.
66. Toxic: recessed green pockets illuminate surrounding armour.
67. Curator: suspended pieces at varied distances turn independently.
68. Nova: scorched broken shell illuminated by inner star.
69. Solar: light travels through channels, fragments brighten sequentially.
70. Pulsar: core, rings and trail share a measured pulse.
71. Archivist: different engravings on fragments, sequential colour.
72. Prism: refracted inner light reflects onto outer facets.
73. Default rocket: attached ignition, exhaust and natural flight-end fade.
74. Ruby: shaped panels have depth and follow hull.
75. Sea: narrow engine origin, widening soft blue particle exhaust.
76. Moss livery: branching markings brighten at launch and settle.
77. Gold: bright engine-trail centre with separate outer gold streams.
78. Violet: rotating engine ring remains attached during turns; fragments follow.
79. Titles: readable at actual display size, effects/frame around rather than over text.
80. Abilities: faithful previews trigger at their correct actual events.
81. Themes: miniature demonstrates multiple real themed boxes.
82. Default moonlet: varied craters, directional light readable at actual size.
83. Default portal: visible rim, subtle interior motion, short correct crossing response.
84. Generated items: stable unique combination of shape, surface and effect per actual item.
85. Similar materials have distinct geometry/light/particles (quartz/crystal/glass; ice/frost).
86. Trails originate from actual object; impact effects start at real contact.
87. Card shape/material match preview and equipped object.
88. Readable rarity progression: grounded Common, more intricate Rare, transformed Epic, increasingly elaborate Legendary/Mythic.
89. Watch each look idle, moving and reacting on phone and PC.
90. Preserve old item name, ownership, equipped state, price and unlock method during remodel.

### Approved material designs 91–110

Apply these to matching existing generated item names/materials after actual inventory; retain each actual name, ID, rarity and state. Where multiple generated items share a material, make their individual shapes, patterns and effects stable and distinct.

91. Quartz: grey rock, milky points, edge light and pale-grain flight dust.
92. Granite: rough uneven light/dark mineral grains and mixed impact dust.
93. Coal: deep-black layered rock, sharp edges, glossy faces and faint charcoal dust.
94. Chalk: pale porous worn stone with grooves and soft white dust.
95. Flint: dark hard stone, smooth broken faces, pale crust and impact edge glint.
96. Pumice: porous volcanic rock with varied cavities and fine flight dust.
97. Copper: dark stone with copper deposits, green oxidation and warm highlights.
98. Marble: dark softly polished body, pale veins curving around actual shape.
99. Zinc: cool grey overlapping dull metal surfaces with bright chipped edges.
100. Agate: rough exterior and exposed face with thin curved bands.
101. Opal: dark stone with translucent deposits, angle-dependent colour and coloured dust.
102. Garnet: rugged core with deep-red points lighting sequentially on impact.
103. Onyx: polished black layered ridges, narrow silver edge, close dark fragments.
104. Pearl: irregular stone with smooth growths, independent soft sheens.
105. Topaz: dark core and angular golden crystals, tips briefly glowing on acceleration.
106. Lapis: deep blue, gold flecks and pale seams with rotational glints.
107. Moonstone: charcoal and translucent pale-blue plates with cool travelling light.
108. Beryl: long narrow crystals at varied angles, fine flight particles.
109. Rare Quartz: large fractured quartz around dark core, near-hovering points react to impact.
110. Rare Granite: fractured granite with exposed mineral pockets illuminated from impact point.

### Approved additional lower-rarity looks 111–118

These were proposed as additional items, not necessarily existing IDs. Integrate with current catalogue/appropriate established acquisition and disclose any price/acquisition decisions; do not conflate them with existing same-named items.

111. Common Slate rocket: compact graphite, layered fins, silver engine glow and dark-dust trail.
112. Common Copper rocket: dark hull, worn copper panels, warm engine and copper launch sparks.
113. Common Frost moonlet: cratered body, thin frost edge, pale patches and cool orbital light.
114. Common Ember moonlet: small dark body, warm seams brightening gently in motion.
115. Rare Crystal rocket: dark hull, crystal fins, bright engine and fading crystal fragments.
116. Rare Aurora rocket: sleek dark hull with moving colour band and layered trail.
117. Rare Ember moonlet: cracked body, warm core and close orbiting embers.
118. Rare Frost moonlet: icy craters, thin broken ice-fragment ring that brightens on interaction.

119. Every Common has recognizable silhouette and grounded material/motion.
120. Rare crystal, ice and metal project from/surround cores and remain visible on phone.
121. Every Common/Rare item has at least one fitting individual idle motion/light.
122. Each material has its own real-contact impact, including dust, chips, embers or glints.
123. Each look has a material-specific attached trail.
124. Shop cards show recognizable real texture and outline.
125. Every look supports showroom inspection and safe real-app preview.
126. Similar generated items have consistent, distinct arrangements.
127. Generated remodels retain existing IDs, names, rarities, ownership and acquisition.

### Approved refinements 128–150

128. Quartz: visible depth in large points and chips at bases.
129. Granite: stable varied grain patterns around rotating surface.
130. Coal: glossy broken faces reflect while rough sections remain matte.
131. Chalk: dust trail thins gradually as it slows.
132. Flint: pale crust wraps edges around exposed dark broken interior.
133. Pumice: varied cavity sizes/depths, readable as porous.
134. Copper: green oxidation at deposits' edges and warm exposed highlights.
135. Marble: veins continuous across adjacent surfaces as it turns.
136. Zinc: subtle brightness separates overlapping surfaces.
137. Agate: bands follow exposed face and appear to continue beneath edge.
138. Opal: shifting colours remain within deposits while surrounding rock is stable.
139. Garnet: points near impact illuminate first, then others.
140. Onyx: fine edge light keeps dark fragments visible on black.
141. Pearl: each growth has curved highlight moving with light source.
142. Topaz: long crystals visibly project without covering asteroid counter.
143. Lapis: varied fleck sizes fixed to rotating stone.
144. Moonstone: cool light moves under translucent plates; dark core visible in gaps.
145. Beryl: crystals vary in length and angle.
146. Common Slate and Copper rockets differ in hull silhouette and finish.
147. Rare Crystal fins and Aurora colour band appear in real flight including small Add-flight rocket.
148. Common/Rare moonlet details and fragments remain readable in front of and behind moon.
149. Existing/generated designs have stable silhouettes and patterns across visits, cards, previews and equipment.
150. Review similarly named Ice rock, Frost rock, Froststone and Glacier Core side by side and distinguish shape/effect.

### Approved improvements 151–165

151. Show per-item equipped-entry progress and next threshold in shop and Collection.
152. After an entry saves, briefly update relevant equipped-item progress without covering form/controls.
153. When a stage unlocks, show its parts assembling and offer Equip new stage / Keep current stage; never forcibly replace the selected stage.
154. Display separate progress for equipped asteroid, rocket, moonlet and portal skin, and other eligible categories if supported.
155. Each item's count persists when unequipped and resumes when equipped again.
156. Inspect all stages and show remaining equipped-entry count for next unlock.
157. Clearly mark crate-only vs shop-available on cards/details based on actual catalogue.
158. On duplicate crate show both the item and shard reward.
159. Reveal uses item's shape, colour and signature motion, with Mythic stronger than Legendary.
160. Allow skipping a reveal and replaying afterwards, without changing rewards.
161. All Common/Rare including generated items have distinct shape, material and at least one attached motion/effect.
162. Verify defining material detail at actual phone size.
163. Share a consistent item design/renderer across card, showroom, preview and equipped appearance where appropriate; verify the true result, not merely shared code.
164. Review similar names/colours together and differentiate shapes/effects.
165. Preview complete selected loadout together — asteroid, rocket, moonlet and portal — without mutating ownership/equipment; make the individual selections and exit clear.

### Acceptance and honest status

1. Inventory the current runtime catalogue, including dynamic generation and all registrations. Produce an item-by-item coverage table with ID, display name, category, rarity, existing acquisition and saved state, renderer/icon, implementation and test status. Confirm all items are covered, including defaults and the eight proposed new looks. Preserve IDs and existing save compatibility.
2. Record completion status for every numbered request 1–165, owner answers Q1–Q22 and gun G1–G10. Identify previously approved earlier-brief work still pending. Do not represent G2 phone aiming proposal, G5 changes, G7 or extra point fees as independently approved. Seek a decision for unresolved scope when necessary while completing independent work.
3. Test each look in card, enlarged showroom, real-app preview and equipped setting on PC and phone-sized viewports. Watch idle, hold, flight, impact, return, portal and rocket events where relevant; inspect similar materials and rarity comparisons. Test multiple concurrently equipped items, lean mode, scrolling, motion layering, controls and actual touch/desktop interactions.
4. Test saved-entry progress for multiple simultaneously equipped items, changes of equipment, failed saves, edits, deletion, imports, retries, reload, synchronization and concurrent devices. Ensure an entry never double-counts; document unresolved merge/deletion semantics. Test stage thresholds, permanent unlock, old saves, independent stage choices, previews and duplicate shard rewards. Use fake cloud, never real customer data or the real service.
5. Check build and applicable existing tests sequentially, adding targeted regressions where necessary. Visually review animations rather than relying on nonempty canvas assertions or still screenshots. Report which behaviours were seen on a real iPhone/Windows device vs simulated viewports, and actual test outcomes, incomplete work and owner decisions outstanding.
