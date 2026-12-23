# R432: review and merge of Codex's Mythic motion update

Source: `codex/mythic-motion` up to `b872eb6` (23 Dec 2026, 19:25 UTC). Its own note is `FEATURES_V430_MYTHIC_MOTION.md` and still says "Implementation in progress".

## What the update brings
- 39 Mythic looks with 5 stages each and 27 Legendary looks with 3 stages each, most drawn anew (`script-254-r430-atlas` to `script-261-r430-legendary`).
- The living Phoenix is now Mythic (was Legendary) with five stages.
- New shop layout: search box, category list, folded Filters, details panel on PC, details sheet on the phone, "Compare artwork", test buttons (Launch, Glide, Bank, Land), branch list in the skill tree.
- Stage progress also counts for gun, theme, title and ability looks.
- Five looks have a new name: Sunlance, Tree of Life, Winged Court, Orbital Nursery, Hands of Creation. The search still finds the old names. Item ids are unchanged, so owned looks stay owned.

## Problems found and fixed in the merge
1. The "New stage unlocked" pop-up never appeared (a deleted line in `script-150`).
2. The orange and the blue portal looked the same with the redrawn gates. The colour rim is back (`hubR392.rim`).
3. The gates never knew which side was the entry and which the exit.
4. Reduce Motion switched off asteroid, moonlet and trail motion in the live sky. By the owner's rule only shop previews may do that.
5. The Seed look (now Tree of Life) stopped at two branches at stage 1. It grows one branch per goal hour again.
6. Both sides had a `script-254` and an `r430` test. Both scripts stay; Codex's test is now `r430motion.test.cjs`.

7. The stage comparison and the Mythic moments under "Tools & backdrop" stayed blank, and the section folded shut after some buttons. Both work now.

## Not changed, for the owner to know
- The Pulsar still beats faster with more entries, but the shock rings around it are gone.
- On the phone the list jumps after a purchase. The version before this update does that too.

## Status
- Merged with R430 and R431, fixed as above, built. Not live until it is on `main`.
- Tested: the whole automated suite, on this build and on the live build of 23 Dec 2026. No failure is left that the live build does not have too. Still failing on both: among others `r86`, `r117`, `r268`, `r272`, `r273`, `r279`, `r293`, `r295`, `r351rt`.
- New test `r432.test.cjs` clicks through the phone shop. Tests that describe the old artwork now switch the new painters off first; tests of the old phone layout check the PC only.
- Looked at: all stages as still pictures, eleven looks as motion strips, the shop at 1366 and 390 px. Drawing one look costs under 2 ms here.
- Not done: watched live in motion, real iPhone, real Windows PC, sounds, the ability and theme looks in use.

## Animation refinements to choose from
1. Phoenix: two or three deep wing beats at launch, then glide. The strokes are shallow now.
2. Ships roll into a turn: one wing narrows, the light slides over the hull. Now the hull stays stiff.
3. Rocks turn as balls: the surface moves across the stone. Now the whole picture turns.
4. One light source: every look is lit from the side where the moon is.
5. Impact in three parts: squash, small overshoot, settle, with dust in the rock's own material.
6. Tide moonlet: the wave curls over, breaks and leaves foam. Now it only grows and shrinks.
7. Comet heart: the flame flickers and the ice drips and sheds splinters. Now it hardly moves.
8. Celestial Forge: the three hammers strike one after another, sparks fall and cool.
9. Portals: the opening closes behind the asteroid; Fractured Cosmos pulls its pieces back together.
10. Fast throws: a short motion blur along the path.
11. Pulsar: the shock rings on each beat come back.
12. The older Legendary looks (Nova, Eternal pearl, Sovereign marble, Archivist, Starbreaker, Ember Phoenix and others) still have the old line style. Redraw them to match the new ones.
