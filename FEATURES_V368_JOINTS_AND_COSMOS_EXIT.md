# R368 - Jointed parts + Cosmos exit direction

Brief items still missing after R367: exact articulated joints, Cosmos exit-direction effect.

## Build
- `source/src/hub/script-168-r368-joints.js` (`hubR368`, script id `hubR368t`), drawn on top of the existing painters (card, showroom, app), same wrapper pattern as R366. No setting; nothing existing changed.
- Two-segment limbs with real pivots (shoulder, elbow, tip) driven by phase offsets:
  - Celestial Harrier (rocket): wings sweep back and fold at the elbow in turn.
  - Star Weaver (rocket): 3 legs per side step in alternating order, each leg ends in a thread point.
  - The Sovereign (rocket): two arms swing an engine ring out and back.
  - Celestial Forge (asteroid): two hinged arms with hammer heads; on reaction they strike the core with sparks.
  - Garden Moon (moonlet): 3-joint branches bend base to tip, leaf lights last.
  - Clockwork Eclipse (moonlet): meshed gear train with exact tooth ratio 16:7, opposite spin.
- Cosmos portal: when a body leaves through the gate (`hubR312mt.exit`, direction from `hubR312po.trav().last`), shards fly out of the opening along the real exit direction (in the portal's own frame) for 1.2 s. Showroom reaction shows the same effect straight out.
- Light mode (`?lean=1`): fewer parts.

## Status
- DONE + TESTED (draw check, 0 page errors; pixel counts change with time / reaction; r365 r356 r312portal r349 OK): all six jointed looks and the Cosmos shards. Cosmos: a simulated exit with velocity along the portal's axis sent the shards the same way in the portal's frame (centre moved from y 25 to 85, gone after 1.5 s).
- DONE + TESTED (added later): shards also converge into the entry gate from the approach side (`side` added to `trav.last` in script-120); entry shards started at the approach side and moved in, exit shards moved out. r312portal r365 r343 OK.
- NOT DONE: the other brief items 35-200 stay simplified overlays.
- NOT TESTED: a real iPhone / PC mouse, a real body flying through a Cosmos gate in the app, timing by eye.
