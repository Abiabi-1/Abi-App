# R383 – Mythic completion (22 Dec 2026)

Owner request 16:55: "Finish all the mythics entirely before starting legendary." No Legendary work in this round.

## Audit first (what was really missing)
Every one of the 17 Mythics was painted at stages 1-5 in several states (idle, flight, contact, crossing) and each stage was compared with the one before. Found:
1. Rocket and gate stage layers (Sovereign, Star Weaver, Eclipse Vessel; Infinite Observatory, Cosmos, Timekeeper, Mirror) were drawn only in the app itself. Shop cards, showroom and previews used a plain painter that skipped them.
2. Stage 4 "in flight" for the five Mythic asteroids (World Within, Void, Forge, Titan, Prism) had no flight form: nothing in the painter knew the flight speed.
3. Pulsar, Seed moonlet and Mirror gate had only 3 stages (Mythic = 5).
4. No visible change between some stages: Cosmos 2 / 4 / 5, Timekeeper 4 / 5, Infinite Observatory 3, Star Weaver 4.
5. Infinite Observatory: entry and exit portal drew the same reaction.
6. Seed moonlet and Mirror gate had no contact reaction.

## Built
- `hub/script-179-r383-mythic-complete.js` (`hubR383`, id `hubR383t`):
  - cards / showroom / previews of the Mythic rockets and gates go through the layered painters, with the previewed stage;
  - flight forms (stage 4+, `o.fv` = flight speed 0..1; showroom shows a slow swell): World shell opens wider + moon on a wide orbit, Void shards stretch back along the path + curved band, Forge arms reposition with light streams between tips, Titan plates lift into a larger silhouette, Prism facets extend into a rotating spectrum formation;
  - Pulsar stage 4 = two sweeping beams, stage 5 = six circling sparks + double shock shell on contact; Seed stage 4 = glowing fruit + pollen, stage 5 = leaf crown / petals; Mirror stage 4 = mirrored starfield, stage 5 = turning mirror shards that flash on contact; these three now have 5 stages (unlock +200 entries per stage as for all Mythics); in the app the Pulsar / Seed overlay in `script-139` calls the same drawing;
  - Cosmos: stage 2 irregular frame with light through the gaps, stage 4 fragments pulled toward the crossing + ripples, stage 5 matching fragment pattern + light travelling in / out; Timekeeper: stage 4 rings align with the path and light up in sequence, stage 5 clock marks, markers sweep in on entry / out on exit; Infinite Observatory: stage 3 distant bright structure + stars at three depths, stage 4+ entry wave goes in and the exit wave comes out later, stage 5 instruments close up again after the passage; Mirror and Seed contact reactions; Star Weaver stage 4 stars forming and connecting behind the craft, stage 5 wide constellation that breathes.
- Entry / exit side: `hub/script-120` marks the two portals of a crossing (`r349r` n / x) and hands it to the painters (`__r383side`).
- `hub/script-146` passes the flight speed (`fv`) to the painter, `hub/script-145` previews the chosen stage for Pulsar / Seed / Mirror too.
- Test `r383` (`source/tests/node/r383.test.cjs`).

## Status
- DONE + TESTED (fake cloud, test `r383`): every one of the 17 Mythics differs from its previous stage at stages 2-5 (several states compared), flight forms appear only from stage 4, entry vs exit wave differ, Observatory stage 5 closes up, Mirror / Seed react, rocket card paint equals the layered path, 0 page errors. Looked at a still sheet of all new stages.
- NOT DONE: brief items 35-200 beyond these layers are still simplified overlays; moonlet stage 4 "during travel" (Garden, Crown, Observatory) uses the existing orbit motion, no separate flight form; Star Weaver / Sovereign / Eclipse flight-end "folding back" is not new.
- NOT TESTED: live motion (only still frames), a real iPhone or PC, sounds, the Windows app, the real cloud. Legendary items untouched (same missing rocket / gate layering in their cards: next round).
