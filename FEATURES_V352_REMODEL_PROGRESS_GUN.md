# R352: remodel of every old look, entry-based stage progress, Crescent cannon

Source brief: `OWNER_DECISIONS_SHOP_REMODEL_AND_PORTAL_GUN.md`. Tests: `r352` (new), `r349`, `r351`, `r351l`, `r312`, `r341`, `r343`, `r312portal`, `r337`, `r126`.

## What is built
1. **Remodel (`hub/script-149-r352-remodel.js`, `window.hubR352`)**: all 97 old items that were plain swatches now have their own painter, used by the card, showroom, 10 s preview and the equipped object (same `hubR349.paint` entry).
   - Asteroids: Iron, Basalt, Moss, Slate, Rust, Sand, Clay, Pine, Dusk, Ice, Glass, Frost, Cobalt, Jade, Amber, Rose, Ash, Collector, Ember, Aurora, Magma, Void, Toxic, Curator, Nova, Solar, Pulsar, Archivist, Prism, Mythic Pulsar each have a named material table (surface features, edge effects, impact particles, trail bits, spark colour).
   - All generated asteroids (`cg_*`): material is read from the name (quartz, granite, coal, chalk, flint, pumice, copper, marble, zinc, agate, opal, garnet, onyx, pearl, topaz, lapis, moonstone, beryl), the adjective tints it, the id hash fixes the shape, rarity adds layers (Rare second effect, Epic orbiting fragments, Legendary / Mythic rings). An unknown name falls back to a hash-chosen material: never a plain ball.
   - Rockets: Ruby, Sea, Moss, Gold, Violet get their own hull, fins, panels, engine flame and trail.
   - Moonlets: Mythic Seed moonlet etc. stay as before; new moonlets below.
   - Titles: framed name with a motif per name and rarity frame (Common underline, Rare corners, Epic double frame, Legendary arc, Mythic sparks).
   - Abilities: a small demo of the real effect (landing dust, pop, launch wake, ring, rain, flare, storm, crown, aurora).
   - Themes: miniature boxes in each theme's real shape language (flat, cut, deco, organic, chart, cyber, arch, soft, arc, prism).
   - Default portal (`def_gate`) painter; default asteroid / rocket / moonlet painters exist as virtual items (`def_ast`, `def_liv`, `def_mlt`) and are used in the showroom only.
   - Live trail bits and impact spark colour follow the material (`A.L.trail`, `script-146`).
2. **8 new looks** (disclose: price and acquisition are MY choice, change freely): Slate rocket (Common, 240), Copper rocket (Common, 250), Frost moonlet (Common, 260), Ember moonlet (Common, 260), Crystal rocket (Rare, 780), Aurora rocket (Rare, 800), Ember Core moonlet (Rare, 820), Frost Ring moonlet (Rare, 840). All in the shop from 22 Dec 2026.
3. **Entry-based stage progress (`hub/script-150-r352-progress.js`, `window.hubR352p`)**: each NEW saved entry (Day End Add or Quick Add) counts once for every equipped Legendary / Mythic item (asteroid, rocket, moonlet, portal skin). Legendary stages at 25 / 75, Mythic at 35 / 85 / 160 / 275. Counts kept per item (`hub_r312_shop.ep`), stay when unequipped, resume when equipped. Stage unlock is permanent (`us`). Nothing is paid or deducted. Duplicate delivery is ignored by an entry id (`epl`, last 300). Edits, imports and reloads never count. No credit for older entries. Small progress note after a save (top right, no pointer events). Reveal card on unlock: new stage assembles, buttons "Equip new stage" / "Keep current stage", Skip; replay button in the item's stage panel. Progress bar + thresholds in the showroom stage panel; the "awaiting requirements" text now shows the real numbers.
4. **Crescent cannon (`hub/script-151-r352-gun.js`, hooks in `script-120`)**: pitch-black crescent body, recessed core showing the next portal colour, short barrel, muzzle ring (aim line and bolt unchanged). G1 Alt + left click shoots (also over buttons). G3 gun can be dragged (mouse: press and move; touch: hold 0.45 s then drag), position remembered per device (`hub_r352_gun`, local only). G4 recoil + flash (existing, kept) + soft sound that follows the Rocket sound setting + 12 ms haptic on phones. G6 dots show open portal pairs (filled both ends, half one end). G8 portals face back to the gun (normal points to the shooter, checked by `r343`). G9 ghost ring (existing) + arrow showing where the partner portal sends the body out. G10 five gun skins in a new shop slot "Gun skins": Slate (Common 280), Copper (Rare 820), Frost (Epic 2100), Solar (Legendary, crate), Void (Mythic, crate). NOT built: G2, G5 change, G7 (not approved).

## Added in the second pass
- `script-152-r352-extras.js`: soft hit sounds (rarity family pitch + material signature, follows the sound setting; never heard by me), Phoenix rocket `sr_phoenix` (Legendary, crate only, animated wings, feather tail, ember trail), "Preview loadout" button in the shop header (5 live views, changes nothing).
- Narrow PC bottom bar labels clip instead of overlapping (`style-69`, `html.r346pc`; checked by CSS only, not looked at in a real narrow window).
- Docs: `CODEX_CLAUDE_WORKFLOW.md`, `REAL_DEVICE_CHECKLIST.md`, item-art rules in `AGENTS.md`, `PROPOSALS_R4_R5_R6_R8_R13.md` (proposals only, none selected).
- Crate-only labels and the duplicate-crate "+N shards" line already existed and are unchanged.
- Test `r351l` updated: the locked-stage text now shows the real entry numbers.

## Status
- Done and tested with the fake cloud, headless Chromium (PC 1366 and phone 390 viewports in `r349` / `r352`): every catalogue item (147) has a painter and draws pixels; entry counting, unlock, keep / equip, unequip keeps count, real Day End Add counts once; portal and shop regression tests listed above pass. I looked at still sheets of every asteroid, rocket, moonlet, title, theme and gun skin and fixed the weak ones (crystals, orbit fragments).
- Test fix: `r337` / `r349` clicked the first button of the preview bar, which became Pause in R351; they now click Back.
- **Not done / not verified**
  - Runtime default asteroid, rocket and moonlet are NOT replaced by the new default art (risk to the tier-reactive looks and the asteroid tests); the default art only shows in the showroom for now.
  - Refinements 44-90 and extra items beyond the materials above are only partly covered; animation quality per item (idle / hold / flight / impact / return) was reviewed in stills, not as full video.
  - Equipped-state checks for every item on the phone and lean mode were not run item by item; only the three existing Legendary / Mythic items and the shared painter path are covered by tests.
  - Collection / Wishlist progress display beyond the stage panel: NOT built.
  - R4 / R5 / R6 / R8 / R13 rules are proposals only; parked-item interpretations (Q13) and per-item motion recordings (Q14): NOT done.
  - Entry counts sync through the shop key like the rest of the shop state; two devices saving at the same time can overwrite each other's counter (last write wins on that key). Deleting an entry never lowers a count.
  - No real iPhone, no real Windows, no real cloud, no real device frame times (Q15 / Q16 / Q18 need a device). Sounds never heard.
