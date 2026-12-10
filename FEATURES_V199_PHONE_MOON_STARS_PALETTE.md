# R199 - Phone moon + stars like the desktop, palettes in the side menu, Log layout, overlays, lag

Owner (11 Dec 2026): the phone moon looks terrible as it fills up; make it as good as the desktop one (same quality, same effects). Stars need to look more realistic and twinkle. Colour palettes must be available from the side navigation menu. Fix the layout of the logged entries. Look for overlays and fix them. Look for lags and freezes and fix them.

## Findings
- Phone moon = a huge cropped disc (radius 74 % of the width, centre above the screen), its glow clipped inside the disc (R193) and cut by the canvas edge: no outer glow, a hard edge, the phase shadow mostly off screen. The desktop moon is a full orb with a soft glow that grows with the phase.
- Phone stars = 120 CSS dots with `will-change:opacity` (120 layers), one fixed pattern.

## Plan
1. Moon: same drawing as the desktop `moonDraw` (soft ringless glow that grows with the phase, limb darkening, feathered terminator, overtime tint), as a full orb (about 128 px, desktop size) centred in the header; canvas runs past the header so the glow fades to zero (no hard edge, no line). Time left, "to start / left / overtime" and the clock state sit inside the orb. Tap = the clock sheet, as before. Palette aware (all 8 palettes).
2. Stars: one canvas sky (a single layer instead of 120): ~260 stars, many tiny and a few big with a soft glow and a thin cross flare, warm / white / palette tint, each with its own twinkle (two frequencies, slow fades and the odd quick flicker), more stars appear the fuller the moon is, a short sparkle burst after every Add. Pauses when the page is hidden or the Day End page is not shown. Reduced-motion keeps a still sky.
3. Palettes in the side menu: a "Colour" row with the 8 palette swatches in the side navigation drawer (phone and desktop dock), same switch as Settings.
4. Log layout (phone Day End Log page): fix what the screenshots show.
5. Overlays: check every phone section for things covering content or each other (notice badge, toasts, update bar, sheets, title row) and fix.
6. Lag: measure idle and scroll cost on a 3,200-deal account at a slowed CPU; cut the biggest repeated jobs.

## Status
- Done + tested in Chromium (phone size): moon redrawn as the full desktop orb (glow, limb, soft terminator, overtime tint); stars = one canvas sky, 260 stars in 3 sizes, warm/white/accent tints, twinkle + cross flares, more stars appear as the moon fills, burst on rocket; palette swatches in the side menu (phone drawer + desktop dock); Log entries compact (one action row, copy chips only on tap); overlay audit of all sections (only the expected fixed elements remain).
- Tests: r191 (star check updated to the canvas), r192, r194, r198, r171 = 0 fails.
- Lag: the moon/sky loops stop when hidden. NOT fixed: the idle load with ~3,200 deals under 4x CPU throttle still shows ~30 long tasks in 8 s (class-toggle observer chains). Needs its own round.
- Not tested on a real iPhone; not tested against the real cloud.
