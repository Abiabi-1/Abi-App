# R395 - Shop effects brief 1-170, round 2: showroom and inspection

Owner request, 22 Dec 2026: "Continue implementing everything that was in the md". Round 2 of the brief: the showroom (big view) panel. Adds only.

## Plan
`hub/script-190-r395-showroom-tools.js` (`hubR395`, id `hubR395t`, `off` flag) decorates each `.r349-disp` panel after it is drawn; `script-145` only gets two read / turn accessors on its export (`turn`, `view`).
- 95 / 128 / 134: a detail block: what the look changes, which button reveals it, and how to get it (price, crate only, earned, owned).
- 12: a one-line prompt under the view ("Press Try effect to watch the impact").
- 42 / 134 / 159: in comparison the two panes are named with name and rarity (or "Default look, nothing equipped"); a labelled Compare chip sits right under the view.
- 72: a faint item-coloured light behind the object. 91 / 157: backdrop chips Stars / Moon glow / App colour.
- 89 / 158: Replay effect and Replay entrance buttons next to the view.
- 92: drag turn keeps a short momentum after release. 165: existing Reset stays.
- 126 / 141: Full screen view with the same controls; Esc or Exit closes it.
- 105: checked: zoom, angle and speed live in the showroom module and survive a live preview.

## Status
DONE and tested (test `r395`, 390 and 1366 px, real clicks / mouse): 95, 128, 134 (collapsed Details line: what it changes, rarity, how to get it); 12 (the Details summary carries the prompt, e.g. "Press Try effect ..."); 42, 159 (comparison panes named "Selected: name · rarity" / "Equipped: name · rarity" / "Default look: nothing equipped", Compare chip with on state); 72, 91, 157 (item-coloured light, backdrop chips Stars / Moon glow / App colour); 89, 158 (Replay effect, Replay entrance); 92 (drag momentum); 126, 141 (Full screen view, Esc / Exit); 105 (zoom and angle survive a live preview, tested).
Lag / regression: r379, r349, r351, r373, r374, r375, r394 pass. The first version made the panel 216 px taller and pushed Buy / Use out of reach at 1366 px; the added rows were compacted (one scroll-free row of chips, details collapsed), panel +88 px.
NOT done: 166 loading indicator, separate replays per action (idle / flight / launch / traversal: only effect and entrance), full-screen landscape tuning on a real phone, keyboard shortcuts for the new chips. Not tested on a real iPhone, PC mouse, or the Windows app; momentum only with a synthetic mouse.
