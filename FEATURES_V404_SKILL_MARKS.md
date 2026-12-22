# R404 – skill-tree batch 1: Ricochet, Pin, Meteor call markers

Script `source/src/hub/script-202-r404-skill-marks.js` (`hubR404`, id `hubR404t`, `off` flag), own canvas `#r404Ov`. Read-only: it draws, it never changes game state, points, equipment or saves. Levels come from `hubR312u.lv`, so the per-skill off switch (R355) also hides these marks.

## Decisions (brief left details open)
- Ricochet (5, 59, 155): origin dot + ring at the real asteroid centre (`hubR269a.aimv()`), bounce k = ring with k pips, endpoint = double ring with a cross. Uses the engine's own `hubR312tw.path`, so the marks sit exactly on the existing dotted guide. Colour = livery / app colour.
- Pin (14, 69): four corner brackets round each pinned moonlet (first N moonlets, the same rule the engine uses to pin them); slow breathing, none in lean mode.
- Meteor call (4, 58, 154): ring that fills during the 0.7 s hold at the real press point (frames' offset applied), cancels on move > 12 px / release / scroll; an X mark with a ring fades for 1 s at the landing spot; level III marks it with order number 1.

## Status
| Item | State |
|---|---|
| 5, 59 | built, automated test (`r404`), no picture viewed |
| 155 | partly: markers for 1-3 bounces. On a wide window the existing guide stops at its 900 px estimated range, so the third bounce is often cut off. Range not changed. |
| 14, 69 | built, automated test |
| 4, 58 | built (hold ring + landing mark), automated test |
| 154 | partly: only the first landing is marked; the chained second landing is not marked |
| 15, 70, 71 (Link chevrons + cage sweep) | built in `script-203-r404-link-marks.js` (`hubR404l`, id `hubR404lt`, canvas `#r404Lk`, `off` flag): a chevron on every link in the same order as the cage, a sweep that lights links one after another, then fills the closed shape at level III. Automated test `r404l`. |
| 115, 165 (tap sends pulse round the cage, clockwise choice) | NOT built (needs a tap handler on moonlets, which the slingshot also uses) |

## Checks
`r404` (1366 and 390 px: marker counts, off flag, live hold with real pointer events), `r379` lag test: ALL OK. Checked by automated assertions only. Not watched, not tested on a real device.

## Batch 3: Gravity touch + Magnet field marks (16, 72, 60, 106, 116, 156, 166)
`script-204-r404-pull-field.js` (`hubR404p`, id `hubR404pt`, canvas `#r404Pl`, `off` flag). While a finger / mouse is held for Gravity touch (or Alt-Magnet is on): dashed reach ring at the pointer (same reach numbers as script-128), line + ring on the real asteroid once it is inside the reach, swirl arcs for Magnet II+, arrow for the push the release will give (Gravity II+, Magnet III) using the same release numbers. Test `r404p` (both viewports), `r379` ok. Not done: movable field / round-vs-narrow field choice (216), Magnet orbit adjust (206). Release arrow is a read-out of the existing numbers, no new mechanic.
