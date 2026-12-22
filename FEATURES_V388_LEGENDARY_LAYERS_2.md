# R388 – Legendary layers, part 2

## What (brief parts that were still missing)
- **Celestial Harrier (stage 3):** luminous arcs open behind the engine and two curved wing streams form in flight; at flight end the arcs close and the streams fold away.
- **Starbreaker (stage 3):** a bright engine ring with fins spread in flight; on arrival the ring breaks into fading light shards.
- **Ember Phoenix (stage 3):** feather arcs flare wider in flight; at flight end glowing fragments separate and fade into embers.
- **Frost Mirror (stage 3):** on a crossing, sharp ripple rings spread over the surface and the frame crystals light up.
- **Ashen Door (stage 3):** on a crossing, a ring of sparks follows the nearest seams.
- **Showroom entrance:** all 12 Legendaries assemble from converging pieces (`o.asm`, used by the showroom for new items and by the Showcase button).

File: `source/src/hub/script-184-r388-legendary-layers.js` (`hubR388`, id `hubR388t`, switch `hubR388.off` for tests). Test `r388`.

## Status
- Done and tested (r388 ALL OK): flight end changes the 3 rockets at stage 3 and does nothing before stage 3; in-flight parts appear; Frost / Ashen crossing stronger than before; entrance differs step by step for all 12.
- Re-run OK: r387, r386, r383, r356, r371, r379 (lag), r381.
- Not done: Legendary parts of the brief that need new engine behaviour (e.g. impact wave starting exactly at the real contact point for asteroids, Gilded entry vs exit side), sr_phoenix stages.
- Only still frames tested, not live motion. Not tested on a real iPhone, PC, the Windows app or the real cloud. Sounds not heard.
