# R370 - Mythic depth layer

New file `source/src/hub/script-170-r370-mythic-depth.js` (`hubR370`, script id `hubR370t`). It is drawn over the existing painters, so the card, the showroom and the app show the same thing. Each part switches on at its own stage (from `o.stage` or `hubR351l.cur`). Lean mode keeps the main shapes and drops small particles. Nothing existing was changed.

## What each Mythic got (brief numbers)
- **The World Within (51, 52, 164):** land patches, moving clouds (stage 2+), a miniature moon with a fading trail that passes in front (bright) and behind (dim) (stage 3+), four shell plates with lit edges and dark undersides, interior spoke texture while open.
- **Heart of the Void (54, 113, 114):** faint star-bending arcs, light bands of different tilt and speed that pass in front and behind the core (stage 3+), shards that return one by one after impact (stage 4+).
- **The Sovereign (57, 58, 115, 116, 167, 168):** three engine rings that light in sequence with travelling marker dots, floating side structures joined by light lines that streamline at speed (stage 2+), small structures under the wings (stage 4+).
- **Wandering Observatory (59, 60, 117, 118, 169, 170):** dome arc, independently turning lens, up to three satellites with different silhouettes, beam lights each satellite it passes, periodic alignment hold, tiny windows.
- **Infinite Observatory (61, 62, 119, 120, 171, 172):** rotating distant structure (stage 2+), slow distant eclipse (stage 4+), outer instruments at different depths that react in a wave on crossing.
- **Celestial Forge (64, 173, 174):** molten glow, two smaller rotating inner rings with markers (stage 2+), sparks at joints (stage 3+), warm joint reflections.
- **Sleeping Titan (123, 124, 175, 176):** core glow that moves between plate areas as it breathes, worn edge notches (stage 2+), light travelling slowly through fractures (stage 3+), plates lighting in order on impact (stage 4+).
- **Prism of Creation (67, 125, 177):** stable inner shard orbits, a beam that refracts into colours through the crystal (stage 2+), outer facets that glow in the shard colours (stage 3+).
- **Star Weaver (69, 70, 127, 128, 179, 180):** points first, then lines, then older lines fade in order; three constellation arrangements that blend into each other; wing-tip lights (stage 3+).
- **Eclipse Vessel (129, 130, 181, 182):** rim light that follows the rocket's turn, faint sphere texture (stage 2+), two rings that align around the sphere (stage 3+), ring shadow on the hull (stage 4+).
- **Garden Moon (183, 184, 74):** leaf facets on the branches, an orbiting crystal that flies into the bloom on impact (stage 3+), particles that return as branches fold (stage 4+).
- **Broken Crown (133, 134, 186):** lit markings on the inner faces of the points, small fragments that spin in place (stage 3+), lower points light first then the upper ones on impact (stage 4+).
- **Fractured Cosmos (77, 135, 187, 188):** uneven opening with differently shaped fragments at different depths, lit inner edges, faint cracks that light on traversal (stage 3+).
- **The Timekeeper (79, 138, 189, 190):** each ring has its own marker count, length, shape and speed; markers speed up on traversal and ease back; a small rotating centrepiece (stage 2+).

## Status
- DONE + TESTED (fake cloud only, test `r370`): all 14 Mythic looks draw at every stage, in normal and reaction mode, final stage not poorer than stage 1, 0 page errors. Looked at a contact sheet of all 14 at stage 5. Regression tests r365 r356 r351l r343 OK; r349 see below.
- NOT DONE: Pulsar, Seed moonlet and Mirror gate (R343 mythics) got no new parts; brief items 35-98 and 191-200 for Mythics were covered by earlier rounds (showroom, gallery, compare), not changed here; Legendary items not touched.
- NOT TESTED: a real iPhone / PC mouse, items flying in the real app, sounds. Several parts (Cosmos entry-versus-exit sides, Infinite Observatory crossing side) react to the portal reaction value only, not to which instrument is nearest the crossing.
