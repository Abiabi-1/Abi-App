# R274 - Phone: hold no longer copies the number, round meteor asteroid, a little bigger

Phone only. Nothing changes on desktop. Builds on R273 (`hub/script-115-r269-asteroid.js`, `hub/style-65-r269-asteroid.css`). Only add and fix. Works with Reduce Motion.

## Owner request (15 Dec 2026)
1. Bug: holding the asteroid to slingshot just copies the number on it. It must not.
2. The asteroid should be circular and look more like a meteor.
3. A little bigger.
4. Suggest more improvements to the effects (suggestions only, nothing built from them until she picks).

## Fix (1)
The number inside the asteroid is text, so a long press selects it (and the system / app copy menu offers to copy it). Now: `user-select: none`, `-webkit-touch-callout: none` on the whole `#r270Lay` (asteroid, number, moonlets, labels); `selectstart` and `contextmenu` are cancelled on the asteroid and the moonlets; any existing selection is cleared when the hold arms the slingshot. Tap still opens the counts card.

## Look (2, 3)
- Circle: a round ball of dark charred crust (palette tinted), radius 22 px (was an elongated rock of about 35 x 25 px), box 60 x 60, canvas 180 x 180 (3x).
- Rolling sphere: 14 craters and 3 glowing molten veins sit on a sphere that rotates, so they shrink toward the edge and disappear behind it; lit from the moon direction (soft sphere shading, rim light only on the lit side).
- Meteor heat: the leading edge glows in the direction of travel when fast; the veins glow faintly all the time and brightly while charging and at the goal; a tapered fire tail (palette colours) trails behind, short when it just orbits, long and bright in a fast throw. Smoke, fire, sparks and debris from R273 stay.
- Collision size follows the new radius (22 px x scale). Near-miss distance with moonlets 30 to 38 px.

## Not changed
Everything else of R273 (drag, flick, slingshot, tiers, moonlet hits, combo, labels).

## Status
- Done: holding the asteroid no longer selects or copies the number (user-select and touch-callout off in the phone layer, selection cleared on press, selectstart / contextmenu / dragstart cancelled).
- Done: the asteroid is a round meteor (rolling sphere with craters, molten veins, lit side, rim light), bigger (radius 22, box 60 px, was 44 x 40). Fire tail in three layers (soft glow, flame, hot core), longer when thrown.
- Done (fix found while testing): swept collision, so a fast body no longer passes through a moonlet between two frames.
- Tested: `r273` (with a new hold/selection check), `r272` (one timing-flaky check on flick speed, passes on re-run), `r270`, `r269`, `r268`, `r191`, `r258`, `r262`, `r266`, `r215`, `r251`, `r211`, `r126`. Close-up screenshots viewed (rest, charging, flight).
- `r192` fails 2 checks that read the time-left text while the shift is in overtime (depends on time of day); not caused by this change.
- Not tested: a real iPhone (the real long-press callout can only be confirmed there), battery with the always-on tail, other palettes / two-colour / Dark mode.
- Not changed: desktop, physics tiers, goal logic.
