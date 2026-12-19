# V317 - Stage 4: portal gun + carry-through

## Built
- Skill nodes Portal gun (p1: 1 / 2 / 5 pairs, costs 8 / 12 / 16 skill points) and Carry-through (p2: asteroid; layer II also moonlets; layer III keeps speed, otherwise x0.85) are learnable. `hub/script-120-r312-portal.js`, hook after `stepBody` in script-115, equip icon `#r312Pg` (round button, bottom right).
- PC: right click = orange, Shift + right click = blue. Phone: tap places, alternating orange / blue. A third placement replaces the first (per colour). Clicking / tapping a placed portal removes it. Unequip with the icon to use the page normally. Works over the Day End page too (listeners in the frames). Dragging the asteroid still works (taps on the asteroid and moonlets are ignored).
- Portal draw layer is a light canvas, only runs while portals exist.

## Status
- Tested in the harness (placing, pair, teleport, replace, speed rules, unequip) at 1366 and 390 px. The phone tap is simulated with touch pointer events, not a real finger.
- NOT done: rockets carried through, exit shower (p5), cross-section (p3), portal storm (p4), upgrades P1-P9 (size, aim, corridor, suction, moving, echo, relay, mirror, network). Portals disappear on reload (not saved). Not tested on a real iPhone or PC mouse.
