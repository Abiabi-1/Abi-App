# R200 - big phone moon, palette button + popup, glowing Add button

## Plan
1. Moon: big orb (radius ~250 px, capped by screen width), only its lower half shows at the top; same artwork, glow, soft shadow edge as the desktop moon, plus a thin lit rim. Time left, label and clock state stay where they were and sit inside the moon on a soft dark patch. Nothing else moves.
2. Background: soft red clouds behind the stars (static layer) like the reference.
3. Side menu: Colour = one button (current colour + name) that opens a popup with all 8 palettes.
4. Add button (Quick Add, phone): no pill, no edge, soft glow behind the writing.

## Status
- Done and tested in Chromium at phone size (screenshots at several phases): 1-4.
- Tests r191, r192, r194, r198: 0 fails.
- Moon artwork is 440 px, so it is a little softer than the small moon (same file, bigger).
- Not tested on a real iPhone; not tested against the real cloud.
