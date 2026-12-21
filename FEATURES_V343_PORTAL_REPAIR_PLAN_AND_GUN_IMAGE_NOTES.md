# R343 - Portal repair plan (her file "R344") + gun design image: read-only check, nothing built

Date: 21 Dec 2026. Nothing in the app was changed. Her file calls itself R344 (it also mentions R342/R343 of another author); in this repo it is R343.

## What I read
`source/src/hub/script-120-r312-portal.js` (portals, gun, step), the call sites in `script-115-r269-asteroid.js` (lines 671 / 737, `dt = min(0.06, ...)`).

## How portals work today (facts from the code)
- Free-standing in the sky, drawn as a vertical ellipse; the shot angle `ang` is saved but NOT used for drawing or travel (only Mirror II uses it).
- Pairs = objects `{o, b}` in an array, so a body never goes to a wrong colour or index: the pairing itself is sound. Shooting a colour again moves that colour's oldest portal.
- Traversal = circle test: body centre within `0.8 x R + radius` of a portal (R 34, big 75). No sweep, no front/back side, no aperture.
- Exit: body is put beyond the partner along its OWN incoming direction (same direction, not turned by the partner's facing), speed x 0.85 (x 1 at p2 III), cooldown 450 ms per body for ALL portals.
- Eligible: the asteroid; moonlets only with p2 II. Reverse flow (p10) negates the direction, Mirror (p11) bounces at unpaired ends, Chain (p7), section portals (p3) all sit on this circle test.

## Failures I can explain from the code (not yet reproduced on a device)
1. Fast flight can skip a portal: the frame step is up to 0.06 s and there is no sweep, so a body faster than about 2 x 34 px / dt passes between frames (e.g. 1500 px/s at 20 fps moves 75 px per frame, the trigger is ~68 px wide). Likely at hard flicks / low frame rate.
2. Direction does not follow the portal: it always exits "straight on", so the portals feel like a teleport, not a gateway. This is the design today, not a bug.
3. The 450 ms global cooldown blocks a second portal a body meets straight after the first.
4. Portal drawing ignores orientation, so the ghost / ring never shows which way it faces.
5. No bug found in pairing, replacement or stale links.

## Conflicts with her plan (need her answer)
- Directional exit (rotation through the partner's facing) CHANGES approved behaviour: Reverse flow p10, Mirror p11, Chain p7, p2 "speed kept", p3 section portals, her answer "D1: 1x = 1c reverse flow". Do the new rules replace these, or only apply to ordinary portals?
- Front-only entry vs the present two-sided floating portals.
- The image shows a white shell with claw prongs like the original game's device; her file says pitch-black shell, original design, no borrowed look. I would draw it in the file's original style (black shell, crescent moon engraving, 3 prongs, orange/blue core), not copy the picture.
- The image is a flat picture: I can only use it as a guide, the gun must be drawn in code.

## Her image spec G1-G10 (same list as V342, now with a look)
Look: base gun with glowing core, claw prongs, moon engraving; states Idle / Aiming (aim line + ghost ring) / Firing (flash, recoil); two-colour display, pair counter dots, red short line on blocked target, skins Epic (glow) / Legendary (new shape) / Mythic (own effect + sound). All still wait for her picks.

## Proposed build order if she approves (small first)
A. Sweep test (segment vs portal) + per-exit guard instead of the 450 ms global one - fixes skipped portals, no change of rules.
B. Directional exit + facing drawn - only after she decides the conflicts above.
C. Gun redraw + G1-G10 she picks.
D. Visual polish (rim, plasma, open / close).

## Status
Done: read-only check, this md. Not done: everything above. Not tested: nothing run. Not tested on a real device.
