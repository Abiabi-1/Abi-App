# R389 – Legendary engine items

## What
1. **Contact-point waves:** at stage 3 the impact wave of Solar Reliquary (circular wave), Abyssal Crown (blue wave), Frozen Sentinel (crystal ring) and Crimson Foundry (heat arc + sparks) starts at the real contact point on the rock (contact angle `o.ca`, time since the hit `o.age`, both from the runtime).
2. **Gilded Threshold sides:** a crossing now looks different on the entry side (lit arc closes in, nearest segments turn toward the crossing) and on the exit side (arc opens out, segments settle, sparks). Side read from `__r383side`, set by the portal engine.
3. **Phoenix rocket (`sr_phoenix`) now has 3 stages** (it had none): stage 2 ember river (rising sparks, longer tail feathers), stage 3 fire ring behind it in flight and ember fragments at flight end. Its card / showroom paint now goes through the layered hull like the other Legendary rockets, and it gets the Legendary tools block.

File: `source/src/hub/script-185-r389-legendary-engines.js` (`hubR389`, id `hubR389t`, `off` flag). Test `r389`.

## Status
- Done and tested (r389 ALL OK): waves move with the contact angle and exist only from stage 3 (Abyssal Crown already answered the contact side at stage 2, unchanged); Gilded entry and exit differ; Phoenix rocket has 3 stages with text and every stage differs.
- Re-run OK: r388, r387, r386, r383, r356, r351l, r372, r379 (lag), r381, r373, r362, r382.
- Other Legendary-rarity items that are not staged looks (abilities Crown fall / Hard hitter, Nova rock, Archivist rock, Violet livery, Gothic theme, Hour legend title) are outside the brief's three-stage scheme and were not changed.
- Still not verified: the real in-app contact angle (only synthetic angles tested), live motion, sounds, a real iPhone / PC / Windows app / real cloud.
