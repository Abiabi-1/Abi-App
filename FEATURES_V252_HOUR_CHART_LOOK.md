# R252 - Entries by hour chart: calmer look

## What changed (owner picks)
1. Softer colours: bars are one dark accent colour with a fade and a thin glow edge (not bright flat fills).
2. Hover: the hovered bar switches to its type colours (stacked, dimmer than before); the hover card still lists counts per type.
3. Glow edge on bars; bars slimmer (max 30 px) with a balanced gap.
4. Empty hours are a small dim dot; "no entry" hours a faint amber dot; current hour glows; future hours dim.
5. Usual: no line any more. A dashed ghost bar shows for the hovered hour only; button "Show usual (Nd)" shows it for all hours. Card says "Usual X · today Y (+/-Z)".
6. Goal: thin line, visible only while hovering the chart or the goal control; a bar that reaches the goal gets a brighter top edge instead of the glow.
7. Week map: smaller rounded cells, 3 levels in one colour, hour label every 3rd column, best hour ringed, today's row bold with today's own numbers in its cells.
8. Footer: one quiet line (goal control, "met in X of Y", Show usual); legend removed (type colours show on hover).

Not done (owner said no or no answer): grouped morning/afternoon/evening bands (13, no); the number above each bar is kept (smaller, dimmer).

## Status
- Done: `fDay/script-33-r215-desktop.js`, `fDay/style-21-r215-desktop.css`.
- Tested: `r251` (updated), `r215`, `r191` pass in Chromium; screenshots of default, "Show usual" and week view checked. Hover colours verified by computed style, not by a screenshot.
- Not tested: real iPhone (desktop only), real cloud. "Show usual" and goal are saved on this device only.
