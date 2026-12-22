# R369 - Narrow PC window: bottom row removed, Quick Add back to 350 px (revised)

Owner (22 Dec 2026): the first R369 (full-width Quick Add, sliding bar) made it worse. She wants it as before, the Quick Add the same size, and the bottom bar removed on desktop only.

## Build
- Full-width Quick Add rules REMOVED (`fDay/style-24-r369-pc-narrow-full.css` is now an empty comment, the hub sheet rule is gone): the panel is 350 px again (R346) at every PC width.
- `hub/style-75-r369-pc-bar.css`: in a PC window of 820 px or less (`html.r346pc`) the row of section names at the bottom is hidden; the + / menu / search buttons stay (the menu button is the way to other sections). Wide PC windows never had the bar; phones untouched.
- `hub/script-169-r369-pc-bar.js` stays but does nothing now (no row to scroll).

## Status
- DONE + TESTED: `r369` (780 / 560 / 440 px: row hidden, buttons kept, panel 350 px, no errors), `r346` (widths 780 / 600). Screenshot at 560 px checked.
- NOT TESTED: a real Windows window. If she wants the + / menu / search buttons gone too, say so.
