# R257 - Loading screen polish (picks 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15)

Not built (owner said no / did not pick): 2 shorter wait, 3 launch from the bottom, 14 progress line.

## What changes (all in `source/tools/r256_loader.js` + the `r256` CSS block in `source/tools/build.py`)
1. **Flies under Reduce Motion too.** The rocket, stars and flame move even when the phone has Reduce Motion on. The moon pulse stays as before (still off under Reduce Motion).
4. **Depth.** The orbit is a tilted ellipse: the rocket passes in front of the moon's lower face (bigger) and behind its upper part (smaller, hidden by the moon). Two copies of the rocket, one under and one over the moon, each clipped to one half of the screen, make the swap seamless.
5. **Exhaust.** A chain of 10 sparks follows the flame tip along the same path with a time lag. Faster = longer chain; while the rocket slows to land the chain bunches up and fades.
6. **Landing.** Spiral in, upright, short hover with a gentle bob, drop, squash, small hop, then an antenna pops out of the nose with a blinking light.
7. **Moon.** Brighter base, and on touchdown a soft glow pulse plus one expanding ring.
8. **Light on the moon.** A warm glow follows the rocket across the moon's face while it is in front, clipped to the moon.
9. **Palette colour.** The loader uses the colour chosen last (`hub_palette` / custom colour, read at start): moon hue (hue-rotate), rocket nose/fins, flame glow, sparks. Grey / black palettes = grey moon.
10. **Shooting stars.** Two streaks cross the sky now and then (CSS, no JS).
11. **Warp.** Star layers have 2 lagging ghost copies each, so stars stretch into short arcs while the sky turns fast; when the sky slows for landing the ghosts converge and the stars are dots again.
12. **Big soft stars.** A layer of 8 large soft glowing stars that turn faster than the rest.
13. **Hand-off.** When the app is ready the loader moon (with the rocket standing on it) is copied to a real element, the app appears underneath, and moon + rocket shrink and fly into the Day End moon (phone: the Day End header moon; if Day End is not on screen: the app moon; if none is found: fade as before). The loader never blocks taps.
15. **Haptic.** A short tap on touchdown (vibration where the browser allows it, plus the app's own haptic).

## Safety / lag
- Only transform / opacity / filter animations (Web Animations API), no per-frame JS. Animations are created once at start (before the app runs) and once at landing (when the app is ready).
- About 35 small animated layers while loading (rocket copies, sparks, ghosts); all removed 1.6 s after the app shows.
- Any error = the old short loader (no rocket).

## Status

Done and tested (Chrome, headless, fake cloud only):
- 1 Rocket flies under Reduce Motion too (test: animations running with reducedMotion on). Moon pulse stays off under Reduce Motion.
- 4 Tilted elliptical orbit: rocket passes behind the moon (clipped copy) and in front.
- 5 Exhaust sparks (10 lagging dots per rocket copy).
- 6 Landing: spiral, hover, descent, squash/hop, (antenna removed again on request).
- 7 Moon brighter while loading; pulse + flash on landing.
- 8 Moon-clipped rocket light on the lower face; shockwave ring on touchdown.
- 9 Rocket, flame, sparks and moon follow the chosen palette (checked red and blue).
- 10 Shooting stars. 11 Warp streaks (ghost layers) that merge when the rocket slows. 12 Big soft stars.
- 13 Hand-off: moon clone + rocket fly into the Day End moon (phone: top moon; desktop: Day End moon; else hub moon, else plain fade). All loader nodes are removed about 1.7 s after the screen lifts.
- 15 Haptic tap on touchdown (`navigator.vibrate`, `hubHaptic` if present).
- Fixed: duplicate SVG gradient ids made the landed rocket dark (ids are now unique per rocket copy).
- Tests: r256 (updated, FAILS 0), r152, r251, r215, r153, r171 all FAILS 0.
- Lag (4x CPU throttle, first 6 s): style recalc 1.8 s with the new loader vs 3.3 s with the old one, main-thread task time 2.7 s vs 4.4 s. rAF frame count was lower with the new loader (55 vs 167); not explained, not investigated.

Not done (not picked): 2 shorter wait, 3 launch from the bottom, 14 progress line.

Not verified:
- Not tested on a real iPhone / Safari (only Chrome). Haptics do nothing on iOS Safari.
- Only still frames were viewed, not the motion in real time.
- Hand-off target size uses an estimated 0.62 factor of the moon canvas; may look slightly off.
- Not tested against the real cloud.

## Round 2 (same day): palettes, gradients, rocket theme
- Rocket body, nose, fins, stripe and flame are tinted by the palette; with a second colour the rocket goes from the first colour (left) to the second (right). Black/grey palettes give a silver rocket. Antenna removed.
- Custom colour with a second colour: the loader moon gets the app's own hue gradient (first colour top left, second bottom right, spread across the moon itself, grey side for black/white picks). At hand-off the layer is cut to the moon disc and flies with the moon, so it cannot paint a box over the app (a first version did; fixed).
- Star tint and loading-screen star glow no longer hard-code pink (they follow the palette).
- Checked in Chrome: all 8 palettes + 5 custom/gradient picks. Loader moon, hand-off moon and app moon hue agree within about 5-10 degrees; off-palette colour pixels on the landed frame are under 1 percent (rim/window specks). Nothing of the loader is left in the page after hand-off.
- Lag (4x CPU throttle, 6 s): plain 1.9 s style / 2.8 s task, gradient 1.6 s / 2.4 s, old loader 3.3 s / 4.5 s. Fewer main-thread animation frames than the old loader because the new animations run on the compositor.
- Not verified: real iPhone / Safari (blend modes and masks may differ), motion in real time (only stills), real cloud.
