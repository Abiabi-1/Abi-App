# R381 - Everything not done, and the build order

Written 22 Dec 2026 at the owner's request ("note everything down first"). Order she chose: 1) Legendary and Mythic items, 2) item quality brief, 3) shop effects. Lag / freeze check after every round.

Nothing in this list has been tested on a real iPhone, PC mouse, the Windows app, the real cloud, or by ear.

## 1. Legendary and Mythic items (FIRST)
- Brief items 35-200: every item has stages, extra parts, motion and reactions, but most per-part detail is still a simplified overlay, not the exact brief wording.
- Mythic fire effects unique per item: NOT done. Shop card icons share 4 moving variants (`fxOf` in `hub/script-116`). R381 starts here.
- Trails: only the R356 trail kinds exist; distinct trail per item not all done.
- Cosmos gate: entry / exit sides react to the portal value only, not the nearest crossing; Infinite Observatory crossing side likewise.
- R343 mythics (Pulsar, Seed moonlet, Mirror gate): staged in R365b and given parts in R371, but not watched live.
- Unlock economy: stages unlock by entries while equipped (+200 per stage, R357). Open: points / crate duplicates / anything else (owner has not answered `OPEN_QUESTIONS_FOR_CODEX.md` section A).
- Sounds: built on the stage ramp (R367), never heard by a person.
- Not watched: real flights and portal crossings of the 29 staged items.

## 2. Item quality brief 201-280
- 203, 205-208, 211-219, 221-222, 226-259, 263-279: partly built (overlay / reaction exists, not every named detail).
- 210 and 215: no live observation of orbit / held / flight / contact of the first three items.
- 243: several looks of one loadout together distinguishable (asteroid + rocket + moonlet + portal).
- 244: sound balance judged by ear (limiter built R377, not heard).
- 273: contrast of the item art outlines against palettes (text and buttons done R376).
- 275: lean-mode motion and particles (only shape and colour done R378).
- 280: every icon reviewed on a real phone and PC.

## 3. Shop effects 1-170
- About 120 items not built: default asteroid redesign, assembly entrances, rocket launch variants, portal reactions, full-screen inspection, item sounds, Wishlist / Collection changes.
- Showroom follow-ups: real card pictures for old items, bigger moonlet skins, "Try in app" preview, rarity sounds, Compare stats strip.

## 4. Skill tree remodel 1-250 (after the three above)
- Not built: saved routes editing UI beyond R367, formation / target previews, pin selection, gravity field shape and fling editors, pair manager polish, level-III named moments (143, 193), items 201-250 beyond R355, set map (41, 94, 141, 191), showcase export (42, 95, 142, 192), lean mode for skill effects (52), real-engine skill effects with equipped skins (1-30 etc.).
- Skills confirmed earlier and not built: Tether, Cargo, Pilot, Fusion, Warp travel, Supernova, Orrery, Black hole (22), rocket garage + rocket types R1-R12, portal gun in every section, Collection quests, trait stones, orbit lanes, 19a-d, E1-E31, mythic A1-A6 / L1-L6 / T1-T9, special crates. (Day replay, Raid, Expedition, Singularity, Mirror were built in R341.)

## 5. Portal gun
- G2 (phone aiming), G5, G7: not approved / not built. Gun look options 1-4 wait for her pick. Gun skins, pair dots, red blocked line, partner exit in the aim line: not done.

## 6. Parked (too vague to build)
- Slingshot-opening effects, "rocket extra", deal drawer redesign, Analytics skeletons, "last updated" text, themes that change all shapes, D3 / D24.

## 7. Bugs and lag
- iPhone "A problem repeatedly occurred" crash: not reproduced (`?lean=1`, `hubR348.log()`).
- Stormheart misalignment: two code causes fixed, not confirmed on a phone.
- Narrow-PC bottom-bar labels overlap.
- Section switches to Tickets / Analytics / Tasks / Dashboard: 0.6-1.4 s at 4x slowdown (layout), not fixed. Day End idle load not reduced.
- `r341` Raid draw: negative arc radius at 390 px, cause not found. `r337` fails two checks since R359 (known).

## 8. Waiting on the owner
- Stage unlock economy beyond entries, sound plan, rare-item order, parked-item meanings, gun look pick, Codex questions 14-22; `codex/hello` branch unmerged on purpose.

## 9. Real devices / external
- Everything above untested on a real iPhone, PC, Windows app, real cloud. Windows installer workflow never run. Offline Windows app untested on Electron.

## Status (R381, first slice: Legendary / Mythic)
- DONE + TESTED (fake cloud, test `r381`, 390 and 1366 px): each of the 17 Mythic shop card icons (World Within, Heart of the Void, Forge, Titan, Prism, Sovereign, Weaver, Eclipse Vessel, Observatory, Garden, Broken Crown, Infinite Observatory, Cosmos, Timekeeper, Pulsar, Seed moonlet, Mirror gate) has its own moving effect (`hub/script-176-r381-mythic-card-fx.js`, id `hubR381t`). All 17 differ, all use their own animation, 0 page errors, no overflow. Looked at a still sheet of all 17. Regressions r379 (lag limits), r373, r372, r376 pass.
- NOT DONE in this slice: Legendary cards (15) still share 3 variants; in-app look, trails, sounds and brief items 35-200 detail unchanged; Cosmos / Infinite Observatory crossing side unchanged.
- NOT TESTED: a real iPhone or PC, the motion watched live (only stills), lean mode on a real phone (effects are paused there).
- Lag: r379 limits still pass (Looks tab under 1.5 s at 4x).
