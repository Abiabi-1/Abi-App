# R256 - Rocket loading screen + stronger goal-bar glow

## Request
1. Hour-chart bars that reached the goal must glow clearly more than the other bars and keep pulsing like the moon.
2. Loading screen: bigger moon; a medium rocket circles the moon while the app loads and lands on top; the stars move as the rocket goes. Pretty, on theme, must not make anything else lag. Check for lag/freezes afterwards.

## Research (public web pages only)
- Compositor-only properties (`transform`, `opacity`, `filter`) keep running when the main thread is busy; anything else repaints on the main thread (web.dev "Why are some animations slow?", motion.dev performance tier list). The loader runs while the app boots and hydrates data, so every loader animation uses only those properties, started with the Web Animations API / CSS.
- Starfield parallax = several layers moving at different speeds (nearer = faster) gives depth. Used here as three layers turning around the moon.
- Animation principles: ease-in/ease-out (a landing starts fast, ends slow), arcs (curved path, not a straight line), anticipation and follow-through (nose turns upright before touchdown, small settle after), secondary action (flame, dust, window light, moon flash).

## Design
Moon
- Size `--S` = clamp(150px, 44vmin, 280px) (was 120px). Phase mask, glow and artwork scale with `--S`. Same pulse (`r152pu`).
- Moon is now z-index 2147483646 and the rocket sits above it (z 2147483647).

Rocket
- Inline SVG, medium size (height = 0.24 x moon). Off-white body, red nose cone, red fins and band, dark porthole with red rim (the window lights up after landing), red/white flame. Colours = the app's blood red on pure black.
- Orbit: a wrapper centred on the moon rotates 360 deg in 1.7 s (WAAPI, compositor). The rocket sits at radius 0.8 x S, nose along the direction of travel. A soft red arc trail (conic gradient ring) follows behind.
- Landing starts when the app is ready (and not before a short minimum orbit): the wrapper keeps turning with an ease-out (spiral), the radius shrinks, the nose turns upright, the flame grows then shuts off, a small squash on touchdown, dust puff, moon flash, window lights. Then the screen lifts.
- Tap on the loader after landing has started skips the rest.

Stars
- Three layers turn around the moon in the direction opposite to the rocket (far 70 s, mid 34 s, near 20 s per turn). Far/mid are one element each with `box-shadow` dots (no extra DOM). Near = the existing twinkling `#r170ld` stars.
- While the rocket lands the layers slow down with an ease-out and stop.

Goal bars
- `r256Goal` replaces the pulse of R255: brighter fill, tight halo that breathes (2.6 s, same period as the moon). Still no rectangular layer, no glow on hover change.

## Safety / lag rules
- Only transform/opacity/filter animations; no layout, no JS per frame (no rAF loop).
- Total new DOM: about 10 nodes plus 50 near stars (existing 90 reduced to 56 twinkling ones is NOT done: the existing 90 stay).
- Quick mode: if the animation played less than 2 minutes ago (reloads, app update) the minimum orbit and landing are shortened.
- Reduced motion: no flight; the rocket stands already landed, stars still.
- `window.__r256off` (tests) or any failure -> old behaviour (no rocket, lifts after ~0.7 s).
- Delay: the loader now stays about 3 s on a normal open (was about 0.7 s on a fast open), about 1.6 s in quick mode. Tap skips.

## Status
Done and tested (headless Chromium, fake cloud):
- Goal bars: `r256Goal` (brighter fill + breathing halo, 2.6 s); screenshots show a clear difference to normal bars. Test `r251` (animation name) passes, `r215` passes.
- Loader: moon 150-280 px (was 120), rocket orbit, landing on top, turning stars, flash/dust/window light, tap to skip, quick mode, reduced motion, phone size, clean-up after the app shows. Test `r256` (new) FAILS 0; `r152` (updated for the new size) and `r153` pass. Screenshots of orbit, landing and phone reviewed.
- Lag: measured with CPU slowed 4x. The loader only runs compositor animations; its own main-thread cost is not higher than the old loader (isolated run: style work 1.9-2.0 s vs 2.8-3.0 s for the old one over 6 s at 4x). After the screen lifts no loader element or animation is left. Frame timing and long tasks 16 s after opening are the same with and without the new loader (noise between runs is large).
- Tests now start with `window.__r256off = 1` (in `_h.cjs`) so they keep the old short loader; only `r152`/`r256` use the new one.
- Pre-existing, not from this round: `r171` "and come back" (Day End sky stars) fails on the previous build too; `r122` stage colours.

Changed on purpose: the loader now stays longer (about 3 s on a normal open on this machine, about 2.8 s in quick mode here because the app itself needs ~1.7 s; before about 1.7 s). The rocket needs time to circle and land. A tap after the app is ready skips the landing.
Also: the loader star layer `#r170ld` is now `overflow:visible` (it turns), `--r152p` no longer inherits (only the moon and `html` read it; the stars read `--r152s`), the moon is z-index 2147483646 and the rocket 2147483647.

Not done / not tested:
- Not tested on a real iPhone or on a real slow phone; timing and smoothness there are unknown (animations are transform/opacity only, so they should stay smooth while the app boots).
- Not tested against the real cloud or the live site (after the deploy press "Update now"; the first open still shows the old loader until the new version is active).
- The rocket colours are fixed red/white on black; they do not follow the colour you pick in the palette (the palette is not loaded yet at that moment).
- I only watched still frames, not the motion itself.
- The goal-bar pulse is desktop only (the chart is hidden in the phone shell).
