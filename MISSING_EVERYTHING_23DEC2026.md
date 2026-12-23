# Everything that is still missing (23 Dec 2026)

Sources: `TODO_SKILL_TREE_REMAINING.md`, `SKILL_TREE_CHECKLIST_1_250.md`, `FEATURES_V404_SKILL_MARKS.md`, and the "NOT built" notes in `CLAUDE.md` State. Items from older rounds (part C) are copied from those notes and some may have been finished in a later round, so check them before building.

## A. Skill tree brief 1-250: not built
1. Wingmen drawn as scaled copies of the equipped rocket look (now a generic arrowhead glyph plus flame and ring).
2. Missiles III: tap the moon to choose the target (112).
3. Wingmen III: choose a second in-flight formation (211); choosing the start formation before launch is only the R364 settings choice, not a pre-launch picker (111).
4. Drag a pinned moonlet along its orbit by hand (164). Pinned moonlets already keep orbiting.
5. Link lines I and II tap pulse (only III has it).
6. Wingmen formation splitting into distinct target paths and reforming (161); coordinated missile arrival after the path preview (162).
7. Per-item previews in Economy / Collection beyond R358 / R360 / R404aa (crate odds table over time, shelf arrange preview, loadout compare are partly there; check the checklist rows 31-42 etc.).

## B. Shop effects / item quality brief: not built or not verified
- 17 assembly entrances: the three named looks never viewed.
- 24 two-colour themes: only "paints without error" was checked, no picture.
- 54 depth order: only z-index values checked.
- 59 Halo / Orrery: overlays were removed (existing art already draws them); centring not verified.
- 124 light direction of shop asteroids toward the moon (only the default asteroid does it).
- 147-149 touch-feedback alignment.
- 52 / 53 default asteroid shading and fire: partly.
- 60, 157, 158 and any other orbit-engine brief items not listed in rounds R399-R403 (check the brief).

## C. Older notes that said NOT built (re-check first)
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

## D. Never verified (applies to almost everything built since R349)
- No animation watched live, no recording reviewed, only still pictures for a few rounds and automated assertions for most.
- No sound heard (item sounds, crash sounds, limiter).
- Nothing tested on a real iPhone, real Android phone, real PC mouse or touch, real Windows window, or the Electron app.
- Nothing tested against the real cloud (fake cloud only).
- iPhone crash "A problem repeatedly occurred": cause not found (R348 / R350 crash net only).
- Phone screen: the three-item checks (R351 / R397) were stills at 390 px only.

## E. Known test and performance issues
- `r337` fails 2 checks (rarity filter on the rocket category), same on old and new builds, not touched.
- `r285perf` fails in some runs on both old and new builds (long task above 400 ms; container is 90-98 % busy). Script time with the asteroid off is about 3-4 points higher than before this series, probably the ~14 extra overlay loops each doing a cheap check every frame. Not optimised.
- `r351`, `r341`, `r349`, `r312skills2`, `r363`/`r341` negative arc radius at 390 px: intermittent on any build, cause not found.
- Overlay canvas ids must be unique: grep before choosing one (two collided in R404ab and were fixed).

## F. Open questions for the owner
- Gate skin equipped: do the gold ring portals in the photo come from an equipped gate skin or from restored pairs? (If unwanted, say so.)
- Which of part C do you still want, by number?
