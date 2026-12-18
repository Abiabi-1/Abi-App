# V314 - Stage 2: skill tree screen + asteroid skills

## Built
- Shop tab "Skill tree": constellation map with all 34 nodes of the 6 branches, panel with layers I / II / III (1 / 2 / 3 skill points; portal gun 8 / 12 / 16), Learn, free respec. `hub/script-117-r312-tree.js`, key `hub_r312_tree`.
- Skills working now: Split (a1), Multiply (a2), Shatter (a3, layer II fire line, layer III second break) in `hub/script-118-r312-skills.js`, fed from `moonHit()` in script-115 on every medium or hard asteroid bounce. Own light canvas, caps (24 per swarm kind, 60 total), safety stop when frames get heavy, pieces fade after 6 s.
- Nodes not built yet are listed as "Planned, not built yet" and cannot be bought, so no points are spent on nothing.

## Status
- Tested in the fake-cloud harness (1366 and 390 px): learn, spend, respec, pieces spawn after a crash and fade.
- NOT done: Split by double-tap or Shift-click (it is bounce-triggered), pieces hitting moonlets, shards damaging section walls (needs the wall system), nodes a4-a7, all Rocket / Moon / Portal / Economy / Collection nodes. Not tested on a real iPhone or PC mouse.
