# R254 - Hour chart: glow only on the bar

## What changed
- The big round glow behind bars is gone (hover and goal).
- A bar that reaches the goal glows itself (tight glow on the bar, bright top edge).
- Hovering a bar adds no surrounding glow; it only switches to the type colours (a goal-reaching bar keeps its own glow).

## Status
- Done: `fDay/style-21-r215-desktop.css` (R254 block).
- Tested: `r251` (new checks: no glow layer, goal bar has its own glow), `r215`, `r191` pass; screenshot checked.
- Not tested: real iPhone (desktop only).
