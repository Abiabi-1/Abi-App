# R244 - Seamless glows, moon glow carries both colours

## Problem (owner photos)
Blue ovals round the Synced pill, the clock pill and the Today / hour chips; with red first the moon glow was all red (second colour missing); selected Today / hour chips kept the first colour on the right-hand side.

## Change (hub/script-31-palette.js)
- Own-colour exemption now only for status colours (red / amber / green, hue 335-170). Blue, cyan, violet and pink glows (Synced, clock pill, Today, hour chips) take the gradient, so no oval remains.
- A tiny own-colour dot (pseudo-element) inside a bigger button no longer cuts the whole button out; emoji no longer cut a hole.
- Moon: the colour-layer hole covers the whole glow (opaque to 86 %), so the baked gradient (first colour on one side, second on the other) shows in the glow; the baked edge blend into the page gradient only starts at 92 % of the canvas.

## Status
- Done: built, r239 / r232 / r231 / r191 pass; PC screenshots of 5 colour pairs (red-blue, blue-red, green-purple, orange-blue, purple-yellow): glow shows both colours, no boxes; Quick Add Today / hour chips follow the gradient. Deployed to main; checked on the live site (see reply).
- Also: a glow alone (shadow / gradient) no longer cuts an oval; the item's own text, dot or icon keeps its colour through its own tight hole.
- Also: solid own-colour backgrounds only cut a hole on items up to 40 px (dots, badges), so pills and buttons never get an oval.
- Also: text holes hug the glyphs; the moon gradient reaches the second colour earlier across the canvas.
- Left by design: green / amber / red status items (On Shift, arrows, Task / WhatsApp colours) keep their own colour with a tight hole.
- Not tested: real iPhone, every colour pair on every page.
