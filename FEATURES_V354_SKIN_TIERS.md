# R354: skin-specific tiers T0-T8 (+ default looks switch removed)

## What was asked
Remove the on/off switch for the new default looks (always on when nothing is equipped), build the complete skin tier remodel (brief items 1-190), finish the rest.

## What is built
- Switch `hub_r352_def` and its Settings button removed. Default asteroid / moonlet / rocket / portal-gate are always the new looks when nothing is equipped; equipped items win per slot.
- Default portal now uses the new look and keeps orange / blue by colour (`def_gate`, `defPortal(...,col)`). Pair dots are drawn on the skin path too.
- `hub/script-153-r354-tiers.js` (`hubR354`): ONE engine for the live asteroid and the showroom. The tier number is never calculated there; it only draws.
  - 27 material families (stone, iron, rust, volcanic, molten, moss, sand, clay, slate, ice, frost, glass, crystal, amber, jade, petal, aurora, void, star, arch, ash, pearl, toxic, shell, storm, mixed) chosen from the item name, with per-id overrides (Pulsar pulse, Archivist sequence, Prism rainbow, Eclipse / Abyssal arches and spires, Solar, World shell...) and per-id seeds (ring count, tilt, crown count, companion speed), so each id keeps its own shape at every tier.
  - T1 trail pieces of the material, T2 ring (back half hidden behind the rock, front half over it), T3 steadier glow + glints, T4 companion = a small copy of the same look, T5 core pulse + rim sweep + inner ring + soft material sound (respects the sound setting), T6 skin-specific shock at the real contact point (`hubR349.hit` hook) and at the 10 s shock, T7 crown from the skin's own pieces (grows piece by piece), T8 highlight colour (cold for ice, warm for molten) + halo + full trail.
  - Tier up: pieces of the look gather onto the rock; layers ease in and out, so rapid changes and returns fold cleanly.
  - Lean mode keeps ring, companion, crown and shock with fewer pieces.
- Moonlets, rockets, portals show the tier in their own shape: moonlet glow / ring pieces / companion / crown, rocket engine glow + wing tips + engine ring + T8 trail, portal sparks + second ring + end flares + bright rim (`hubR349.paint/flame/trail/portal` wrapped, only when a tier is passed).
- Default rock: glowing features are re-drawn brighter from T3.
- Showroom: tier chips T0-T8, Compare with next tier, Replay tier-up, actual-size canvas, description per tier, titles / abilities / themes / gun skins say "Not tiered". Preview state is local; nothing is saved, spent or equipped.
- Catalogue: `hubR354.catalogue()` lists every runtime item with family, pieces, crown, shock, hum.

## Not built / honest limits
- "Heart of the Void" and "Sleeping Titan" are NOT in the runtime registry: not invented. Need your decision.
- Per-item hand-tuned designs: families + per-id variation, not 72 individually hand-drawn crowns. Review on screen and tell me which items to redo.
- Legendary / Mythic stage-specific tier mapping: stages use the same family language; no separate per-stage tier art.
- Still not built from earlier briefs: Collection / Wishlist progress display, Q13, Q14 recordings, refinements 44-90 beyond materials, items 201-280 beyond the R351c slice.
- No stills sheet / checklist md generated; catalogue exists in code only.
- Sounds never heard. Not tested on a real iPhone or Windows. Frame cost on real devices unknown.

## Status
Tests (simulated, headless): r354 (engine, all 72 asteroids at all 9 tiers, preview isolation, rapid tier changes, lean) ALL OK; r352, r349, r349rt, r351rt, r351l ALL OK. Others see commit message.
