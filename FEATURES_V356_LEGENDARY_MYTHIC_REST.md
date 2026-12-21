# R356 – the remaining 23 Legendary / Mythic items

Script `source/src/hub/script-155-r356-legendary2.js` (`window.hubR356l`, script id `hubR356t`), CSS end of `hub/style-73`, test `r356`.
Cosmetic only. Uses the R351 stage system (3 stages Legendary, 5 stages Mythic), crate-only, same showroom, cards and live app.

## Checklist (concepts)
| # | Item | Slot | Stages | Built |
|---|------|------|--------|-------|
| 3 | Celestial Harrier | rocket | 3 | yes |
| 4 | Clockwork Eclipse | moonlet | 3 | yes |
| 5 | The Gilded Threshold | portal | 3 | yes |
| 7 | Heart of the Void | asteroid | 5 | yes |
| 8 | The Sovereign | rocket | 5 | yes |
| 9 | The Wandering Observatory | moonlet | 5 | yes |
| 10 | The Infinite Observatory | portal | 5 | yes |
| 19 | Frozen Sentinel | asteroid | 3 | yes |
| 20 | Crimson Foundry | asteroid | 3 | yes |
| 21 | Starbreaker | rocket | 3 | yes |
| 22 | Ember Phoenix | rocket | 3 | yes |
| 23 | Crystal Halo | moonlet | 3 | yes |
| 24 | Ashen Door | portal | 3 | yes |
| 25 | Frost Mirror | portal | 3 | yes |
| 26 | The Celestial Forge | asteroid | 5 | yes |
| 27 | The Sleeping Titan | asteroid | 5 | yes |
| 28 | Prism of Creation | asteroid | 5 | yes |
| 29 | The Star Weaver | rocket | 5 | yes |
| 30 | The Eclipse Vessel | rocket | 5 | yes |
| 31 | The Garden Moon | moonlet | 5 | yes |
| 32 | The Broken Crown | moonlet | 5 | yes |
| 33 | The Fractured Cosmos | portal | 5 | yes |
| 34 | The Timekeeper | portal | 5 | yes |
Items 1, 2, 6 were built in R351.

Asteroid ids `sr_void`, `sr_sentinel`, `sr_foundry`, `sr_forge`, `sr_titan`, `sr_prism` (the `sr_` prefix makes the R352 material layer leave them alone). Others: `lg_*` / `my_*`.

## Shared improvements built
- Next-stage text ("Stage N adds ...") and a Collection line (owned, unlocked stage, selected stage) in the showroom panel.
- Stage compare: two stage pickers, two small canvases replaying the same impact, Replay button (nothing is written).
- Sound on stage pick / use / try (short tone, follows the existing sound setting).
- Lean mode: fewer pieces in the painters (`o.lean`).
- Rockets: wings / structures open with a timer during flight; flame and trail per item. Portals react to crossing (`max(e, rx)`).

## Status
- Done and tested (`r356`): 23 items registered (shop + crates), every stage of every item paints in normal and lean mode, rocket hull/flame/trail and portal hooks run, no page errors. Regression run: r351l, r354, r349, r349rt, r312, r312portal, r343 all OK (r312 one timing check failed once, passed on rerun).
- Viewed: a frame sheet (stage 1 and top stage of every item) was rendered and looked at in a simulated viewport.
- NOT decided (brief item 18): the unlock currency / price for stages 2+. Nothing invented: stages 2+ stay locked, preview only.
- NOT built: tier overlays (R354) on the new rockets and portals (their own painters replace the older hull / flame / portal art); the brief's refinement items 35-200 beyond the shared improvements above (per-item fine detail, showroom scenes, replay for every stage, actual-size preview, compare with default). Mythic reaction details are simplified against the brief.
- NOT tested on a real iPhone or PC mouse; sounds not heard; live in-app flight of every new rocket not watched.
