# R248 - Second colour as bright as the first; moon still, glow pulses

## Second colour brightness
Cause: the second colour is applied by a 'hue' blend that keeps the brightness of what is under it, so a hue with less luminance (blue next to red) comes out dull. Fix: a colour-dodge layer `#r232Bst` (`ovOn` in `hub/script-31-palette.js`) on the second-colour side lifts only that hue's channels, strength worked out from the hue (none for bright hues such as yellow / green, up to 2.6x for deep blue); black stays black; same holes as the colour layer; not used when one colour is black / grey.

## Moon pulse
The moon no longer pulses (R247 undone). The original red pulse was a drop-shadow on the whole moon block; that one-colour pulse stays off. Behind the moon a blurred glow (`.countdown-wrap::before`, `hub/style-64-r233-borderless.css`) pulses: first colour on the left, second colour on the right, with their gradient. Only while the shift is live.

## Status
- Done, screenshot-checked with red/blue (pulse at three moments, header brightness before/after: blue channel +49 % on the right side) and four other pairs; `r239`, `r232`, `r231`, `r191` pass.
- Not tested: real iPhone, live site, every pair; the Day End moon's own canvas glow is unchanged.
