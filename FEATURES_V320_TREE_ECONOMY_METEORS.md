# V320 – Skill tree: Meteor call, Exit shower, Crate luck, Theme discount, Longer undo

Built nodes (now buyable): 
- a4 Meteor call: hold an empty spot 0.7 s -> meteor shower there (6/12/18 rocks, level III adds a second shower). 8 s cool-down. Not on buttons, inputs, entries, the moon, asteroid or moonlets.
- p5 Exit shower: sparks (I), sparks+rocks (II), plus small meteors (III) leave the exit of a portal.
- e1 Crate luck: +1 / 1.5 / 2 % moved one rarity up (not on Common crates).
- e2 Theme discount: 5 / 8 / 10 %.
- e3 Longer undo: 30 min / 2 h / 1 day.
Files: `hub/script-123-r312-meteors.js` (`hubR312mt`, own canvas `#r312Mt`, cap 90, safety stop), edits in script-116/117/119/120. Test `r312skills2` (old `r312` test now uses r1 as its "planned" node).

## Status
- Done and tested (fake cloud, 1366 px): buying, discount path, 30 min undo, shower spawn / cool-down / end, exit shower.
- Not tested on a real iPhone or PC mouse. Phone hold is the same code path (touch pointer events), simulated only.
- Still planned (not buyable): rocket nodes r1-r6, moon nodes m1-m6, a5-a7, p3, p4, e4-e6, f1-f6.
