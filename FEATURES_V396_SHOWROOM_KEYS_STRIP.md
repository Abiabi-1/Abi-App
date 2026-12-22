# R396 - Shop effects brief 1-170, round 3: keys, strip, reset, label surfaces

Owner request 22 Dec 2026: "Continue". Adds only, on top of R395.

## Plan (`hub/script-191-r396-showroom-keys.js`, `hubR396`, id `hubR396t`, `off` flag)
- 139 / 140: keyboard in the showroom: R replay effect, E replay entrance, C compare, F full screen, B next backdrop (ignored while typing).
- 165: "Reset all" chip: view reset + backdrop Stars + compare off + leave full screen.
- 39 / 40: phone (<= 820 px): when the big view has scrolled out of sight a slim strip at the top shows "Name · Rarity" with Compare and Back to view.
- 142 / 143 / 167: panes get a rarity-coloured ring; the small labels sit on a black surface so they stay readable on every backdrop.
- 168: replay chips return to the normal idle view by themselves (checked, nothing to add).

## Status
DONE and tested (`r396`, 390 and 1366 px, real keys / clicks): 139 / 140 keys R, E, C, F, B; 165 Reset all (backdrop, compare, full screen, zoom); 39 / 40 phone strip (name + rarity, Compare, Back to view; none on PC); 142 / 143 / 167 rarity ring and black label surface (ring uses the item colour, not a fixed rarity colour). r395, r379, r349, r373, r374, r375, r394 pass.
NOT done: 166 loading indicator, per-action replays (idle / flight / launch / traversal), landscape phone tuning. Not tested on a real iPhone, PC mouse or the Windows app.
