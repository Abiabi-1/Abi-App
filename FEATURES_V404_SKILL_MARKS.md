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
`script-204-r404-pull-field.js` (`hubR404p`, id `hubR404pt`, canvas `#r404Lb`, `off` flag). While a finger / mouse is held for Gravity touch (or Alt-Magnet is on): dashed reach ring at the pointer (same reach numbers as script-128), line + ring on the real asteroid once it is inside the reach, swirl arcs for Magnet II+, arrow for the push the release will give (Gravity II+, Magnet III) using the same release numbers. Test `r404p` (both viewports), `r379` ok. Not done: movable field / round-vs-narrow field choice (216), Magnet orbit adjust (206). Release arrow is a read-out of the existing numbers, no new mechanic.

## Batch 4: Deflector marks (19, 75, 119, 169) – `script-205-r404-deflect-marks.js` (`hubR404d`, id `hubR404dt`, canvas `#r404Df`, `off` flag)
Wraps `hubR269a.ringMl` read-only: when it is called for a moonlet within 70 px of the flying asteroid and Deflector (m6) is learned, a flash ring appears at the real contact point (midpoint), plus a line along the asteroid's new velocity (outgoing direction) and two spread lines (not in lean mode), fading in 0.7 s. Test `r404d`. Not done: prediction before contact (119, 169, 219).

## Batch 5: Portal marks (81, 126, 226, 83, 128, 178) – `script-206-r404-portal-marks.js` (`hubR404o`, id `hubR404ot`, canvas `#r404Po`, `off` flag)
- Chain (p7): numerals 1..n under both ends of every complete pair (n>=2), in pair order. Does not follow a custom chain order set through R367 (`hubR367.order`).
- Collapse (p9): countdown ring (fills down over the hole's life) + dashed reach circle round each live hole. Test `r404o`.
Not done in the portal group: stable pair number art (already has pair dots from script-120), cross-section map labels (R363 pair manager exists), Reverse flow lines, Mirror contact flash, Mothership host marker, Carry-through trail restart, Storm focus boundary, Exit shower formation, portal-gun pair selector.

## Checks (all batches)
`r379` (lag) + `r404`, `r404l`, `r404p`, `r404d`, `r404o` pass sequentially on the final build. Checked by automated assertions only: no picture or recording was viewed, nothing on a real device, nothing against the real cloud (fake-cloud harness only), no sound involved. Frame-time baseline comparison and lean-mode screenshots were not taken.

## Audit of previously skipped shop items (from code, not live)
17 assembly entrances: Epic helper `asm` exists (R349); the three named looks not individually viewed. 22 Add-flight trail: built in R351. 23 trails react to speed: R351 real-path trail, partly. 24 two-colour themes: not tested for the shop painters. 37 replays: R395. 52 / 53 default asteroid shading and fire: R353 / R354, partly. 54 depth order: not checked. 59 Halo / Orrery: overlays removed in R397 because the existing art already draws them, centring not verified. 62: overlay canvases are fixed on the hub, so they follow across sections (by construction). 124 light direction: only the default asteroid points to the moon (R271). 147 / 148 / 149: R402 trail trim and R296 edge push cover part; touch-feedback alignment not checked. None of these was reimplemented in this round.

## Batch 6: Boost timing arc (109) – `script-207-r404-boost-window.js` (`hubR404b`, id `hubR404bt`, canvas `#r404Bw`, `off` flag)
One small additive export in `script-132`: `hubR312fx.boostLeft()`. While the Boost tap window (3.2 s after launch) is open, a thin arc round the moon shrinks with the time left. Visual only: no stronger reward for a well-timed tap was added because the brief says not to invent a numeric reward. Test `r404b`.
Regression note: `r312skills2` failed once during this batch run and passed on rerun on both this build and the previous one (intermittent, cause not found). `r379`, `r355` ok.
The per-item checklist is `SKILL_TREE_CHECKLIST_1_250.md`.

## Batch 7: world marks (22, 77, 222, 85, 130, 84, 129, 229, 82, 227, 74, 168, 61, 157, 207) – `script-208-r404-world-marks.js` (`hubR404w`, id `hubR404wt`, canvas `#r404Wm`, `off` flag)
- Cross-section (p3): the section name of each portal end above it. Mirror (p11): a bright reflective bar with hatch ticks on each unpaired portal, along its angle. Reverse flow (p10): a dashed incoming line and a solid arrow going out on every end of a complete pair (which side counts as "out" follows the engine's `nrm`, sign not checked against live traversals). Mothership (p8): dashed ring round a portal that sits on a moon. Lasso (m5): ring round each orbiting moonlet inside the loop while it is being drawn. Twin (a7): dashed link asteroid to each twin with a meeting dot at the middle (the real swap point is not computed, middle only).
- Additive exports: `hubR312mx.lassoPts()` (script-130), `hubR312tw.list()` (script-131).
- Test `r404w` (both viewports), `r379`, `r312portal`, `r312batch2`, `r363` ok. Not seen, not on a device.

## Batch 8: rocket-side marks (10, 65, 160, 210, 13, 68, 163, 12, 67, 162, 11, 66, 161) – `script-209-r404-rocket-marks.js` (`hubR404r`, id `hubR404rt`, canvas `#r404Rk`, `off` flag)
Dock: arc round the docked rocket that runs down over its 12 s window + dashed line to the moon centre. Landing flag: pulsing base ring + outgoing tick along its angle. Missiles: one crosshair per distinct live target. Wingmen: dotted line launch to target. Additive exports `hubR312rk.flagAt()` and `hubR312rk.bodies()` (script-125). The marks are drawn on the hub on top of the real rocket flight; the rocket itself is not moved or redrawn, so the "attached to the rocket's actual hull" parts (67, 160 carried-asteroid link) are NOT done. Test `r404r`, `r379`, `r312rocket`, `r364` ok. Not seen, not on a device.

## Batch 9: piece marks (54, 56, 102, 153, 203) – `script-210-r404-piece-marks.js` (`hubR404c`, id `hubR404ct`, canvas `#r404Pc`, `off` flag)
Quiet ring on the real asteroid while Multiply copies live; thin ring on every first-generation piece (Split / Multiply); with Shatter III a dashed link between the two nearest first-generation pieces within 260 px as the "next chain step" hint (a hint only: the actual chain rule is unchanged). Additive export `hubR312sk.pieces()` (script-118). Test `r404c`, `r379`, `r312`, `r355` ok.

## Batch 10: Pin orbit choice (114, 164, 214 partly) – `script-211-r404-pin-choice.js` (`hubR404pin`, id `hubR404pnt`, key `hub_r404_pin`, device-local, not synced)
Real mechanic. In the tree panel of Pin orbit (levels I / II) a row of moonlet buttons lets you pick which moonlets stay pinned, up to the allowance (I = 1, II = 3; III pins all, as before). Nothing picked = the old rule (first N), so old saves behave the same. Engine hook: one condition in `script-115` (`i < pinN` became `hubR404pin.is(i, pinN)` with the old test as fallback); the Pin brackets use the same function. Test `r404n`, `r379`, `r312shopx`, `r404`, `r273` ok. NOT done: saving the pin choice in a loadout (214), moving pinned moonlets along their orbits (164). Choice is by moonlet slot number, which can change when the set of goal hours changes.

## Batch 11: Link III tap pulse (115, 165, 215) – `script-212-r404-link-pulse.js` (`hubR404t2`, id `hubR404t2t`, canvas `#r404Tp`, key `hub_r404_linkdir`, device-local)
At Link lines III, a tap (under 300 ms, under 10 px) within 40 px of an orbiting moonlet sends a 1.5 s pulse through every linked moonlet in order and back to the start (route rebuilt from live positions each frame, so it follows the orbit). Direction clockwise / anticlockwise is chosen in the Link lines tree panel (215). Visual only: the tap still does whatever it did before (listeners are passive capture). Test `r404t` (1366 and 390 px), `r379`, `r404l`, `r312batch2` ok. Not watched, not tested on a real device; a tap on a moonlet that also opens its card shows both.

## Batch 12: Meteor call III chained landing (154, 204) – `script-213-r404-meteor-chain.js` (`hubR404mc`, id `hubR404mct`, canvas `#r404Mc`, key `hub_r404_mc`, device-local)
The second shower of Meteor call III lands where you choose: side random / left / right and distance near (160 px) / far (260 px), set in the Meteor call tree panel. Dashed line, ring and the number 2 show the landing for 1.8 s. Default = old behaviour. Engine hook: the chain line in `script-123` asks `hubR404mc.plan/rec` (old random code stays as fallback). "Saved pattern" is interpreted as these saved choices (a sensible default, no recorded free-form pattern). Test `r404m` (1366 / 390), `r379`, `r312skills2`, `r404` ok. Not watched, not tested on a real device.

## Batch 13: Flight route preview + route library (62, 63, 108, 158, 208) – `script-214-r404-route-preview.js` (`hubR404rp`, id `hubR404rpt`)
In the Flight route panel (node r1): a small picture of the chosen path round the moon (default / loop / figure eight / comet / saved drawn route); at level III the saved routes (R367 list, `hub_r367_routes`) can be shown, renamed (markup stripped, 24 characters) and deleted (the choice is cleared if it pointed at it). Test `r404q`, `r379`, `r364` ok. The preview is a picture in the panel, not drawn over the live page. Not watched, not tested on a real device.

## Batch 14: Boost origin ring (64) and passing glow (209) – `script-215-r404-boost-glow.js` (`hubR404bo`, id `hubR404bot`, canvas `#r404Bo`)
A Boost tap now shows two spreading rings at the tap point (the second not in lean mode); at Boost II+ a glow travels from the tap to the moon over 1.4 s. Engine hook: one `hubR404bo.hit(x, y, level)` call at the start of `boost()` in `script-132` (in try/catch). Visual only. Test `r404g` (1366 / 390), `r379`, `r404b`, `r312batch2` ok. Not watched, not tested on a real device.

## Batch 15: Split III / Multiply III patterns (152, 201, 202) – `script-216-r404-split-pattern.js` (`hubR404pat`, id `hubR404patt`, key `hub_r404_pat`)
Split III: fan (as before) / cross (right angles) / same path (narrow fan). Multiply III: spread (as before) / converge on the moon. Chosen in the tree panel. Engine hook: one line in `script-118` asks `hubR404pat.angle(...)` (null = old angle). Test `r404s`, `r379`, `r312`, `r404c` ok. Not done: "separates at a selected point" while travelling (202) beyond aiming at the moon; the original rock is not given its own marker beyond the R404i ring. Not watched, not tested on a real device.

## Batch 16: Gravity III field shape (216) – `script-217-r404-gravity-shape.js` (`hubR404gs`, id `hubR404gst`, canvas `#r404Gs`, key `hub_r404_gs`)
At Gravity touch III the held field is round (as before) or long and narrow (reach x1.4 along the finger-to-moon line, x0.55 across), chosen in the tree panel; a dashed ellipse shows the reach while held. Hook: `script-128` asks `hubR404gs.dist` for the distance used by the pull law (try/catch, old distance as fallback). Test `r404v`, `r379`, `r312pull`, `r404p` ok. Not watched, not tested on a real device.

## Batch 17: Lasso III aim (118, 218) – `script-218-r404-lasso-aim.js` (`hubR404ls`, id `hubR404lst`, canvas `#r404Ls`)
After a loop at Lasso III the group stays ringed for 6 s: tap a ringed moonlet to take it out of the group (218); drag anywhere to choose the fling direction, speed from the drag length (118). A tap on empty page sends the group the old way. Taps on buttons / UI pass through. Engine hook: `endLasso` in `script-130` asks `hubR404ls.hold(got, toward)` at Lasso III (false = old behaviour). Test `r404a`, `r379`, `r312batch2`, `r404w` ok. Not watched, not tested on a real device or with a real finger.

## Batch 18: Deflector III prediction (119, 169, 219) – `script-219-r404-deflect-predict.js` (`hubR404dp`, id `hubR404dpt`, canvas `#r404Dp`)
While the free asteroid flies and Deflector is learned: dashed line to the predicted contact, ring at the contact, and the first segment after the bounce (exit speed x1.25 as in the engine); Deflector III shows up to 3 bounces. Uses today's moonlet positions (they keep orbiting, so it is a prediction, not a promise); lean mode shows 2 segments. Held-asteroid aiming (before release) is NOT covered, only the flying asteroid. Read-only, no engine change. Test `r404k`, `r379`, `r404d` ok. Not watched, not tested on a real device.

## Batch 19: Portal gun III pair selector (120, 170, 220) – `script-220-r404-pair-select.js` (`hubR404pp`, id `hubR404ppt`, canvas `#r404Pp`, key `hub_r404_pp`)
In the portal gun panel (level III): pick which pair the next portal goes to (Auto = old rule), a sentence says which end the next shot replaces, each pair button shows a sample of its two end colours (orange / blue, filled when placed); while the gun is on, a dashed ring marks the end that will be replaced. Engine hook: `place()` in `script-120` asks `hubR404pp.target(colour, pairs)` first (null = old rule). The equipped gate skin is NOT sampled (colour dots only). Test `r404e`, `r379`, `r312portal`, `r363`, `r404o` ok. Not watched, not tested on a real device.

## Batch 20: Portal storm III view (123, 173, 223) – `script-221-r404-storm-view.js` (`hubR404st`, id `hubR404stt`, canvas `#r404St`, button `#r404StEnd`)
While a storm runs at Storm III: the chosen focus (R367) is outlined (left / right half, ring round the nearest half of the ends, rings round the last pair), a time-left bar sits at the bottom and an End storm button stops it early. Additive exports in `script-132`: `hubR312fx.stormInfo()` and `endStorm()`. Test `r404x`, `r379`, `r312batch2` ok. Not watched, not tested on a real device.

## Batch 21 (R404u): Exit shower III formation and angle (124, 174, 224)
- `source/src/hub/script-222-r404-exit-shower.js` (`hubR404ex`, id `hubR404ext`, test `r404y`). At Exit shower III the meteors leave along the real exit direction (last crossing velocity, else the portal's own angle, else straight up). Narrow = 4 rocks, about ±0.12 rad; Wide = 8 rocks, ±0.5 rad. Choice in the p5 panel, key `hub_r404_ex` (device-local). Hook: `exit()` in script-123 (old downward shower kept as fallback when the module returns false).
- Status: done; checked by automated assertions only (`r404y`, `r379`, `r312skills2`, `r312portal`, `r343` pass). Not watched live, not tested on a real device.

## Batch 22 (R404v): Stable pair labels + saved arrangements (125, 175, 225)
- `script-223-r404-pair-labels.js` (`hubR404pl`, id `hubR404plt`, keys `hub_r404_lbl`, `hub_r404_lib`, test `r404z`). Labels up to 14 characters, kept by the pair's first end (rounded to 8 px) so they survive other pairs being added or removed; drawn beside each end on canvas `#r404Lb`; labelling and library block in the panel of the portal skills. Saved arrangements (up to 12) hold ends as screen fractions + section + label; Restore first saves a non-empty current arrangement as 'Before restore'; a repeated name becomes 'Name 2'. No hook in the engine.
- Status: done; automated assertions only (`r404z`, `r379`, `r363`, `r312portal` pass). Not watched live, not tested on a real device. Labels move with a pair only while its first end stays within 8 px.

## Batch 23 (R404w): Chain order editing (176, 226)
- `script-224-r404-chain-order.js` (`hubR404co`, id `hubR404cot`, keys `hub_r404_co`, `hub_r404_con`, test `r404ab`). At Portal chain II+ a 'Custom order' switch and Up / Down per pair in the p7 panel; numbered route (dashed links, numbered rings at both ends) drawn on `#r404Co` while the panel is open; the pair a body is travelling through is highlighted 2.5 s. No engine edit: wraps `hubR367.order`, which `chainEnd` already calls. New pairs go last. Default = old behaviour (switch off).
- Status: done; automated assertions only (`r404ab`, `r379`, `r364`, `r312portal`, `r404z`, `r404o` pass). Not watched live, not tested on a real device.

## Batch 24 (R404x): Collapse burst-direction preview (228)
- `script-225-r404-collapse-burst.js` (`hubR404cb`, id `hubR404cbt`, test `r404ac`). While a Collapse II / III hole is still pulling: 8 outward arrows + dashed ring at 1.4 x pull reach (where `holeStep` throws bodies, straight away from the centre), brighter as the burst nears. Nothing at Collapse I or once done. Read-only, no engine edit.
- Status: done; automated assertions only (`r404ac`, `r379`, `r404o`, `r312portal`). Not watched live, not tested on a real device.

## Batch 25 (R404y): wingmen / missile visuals (66, 67, 111, 161, 162, 211 - the preview and hull-attached parts)
- `script-226-r404-wing-missile.js` (`hubR404wm`, id `hubR404wmt`, test `r404ad`). Read-only overlay `#r404Wg` over `hubR312rk.bodies()`: engine flame + thin hull ring on every wingman; a visible launch-pad ring where each missile appears; at Wingmen III a dashed start-to-target path for 0.8 s; at Missiles III a dashed path of every missile for 0.9 s. Formation / target choices themselves stay R364. Not done: wingmen drawn as scaled copies of the equipped rocket look (the generic arrowhead glyph from script-125 stays), tap-the-moon target choice, second in-flight formation (211).
- Status: partly done; automated assertions only (`r404ad`, `r379`, `r312rocket`, `r364`, `r404r`). Not watched live, not on a real device.

## Batch 26 (R404z): Pin choice saved in a loadout (214)
- `script-227-r404-loadout-pin.js` (`hubR404lp`, id `hubR404lpt`, key `hub_r404_lopin`, test `r404ae`). 'Save now' on a Loadout slot also stores the pinned-moonlet pick; 'Wear' puts it back; slots without a stored pick leave the current pick alone. No engine edit. Item 164 (move pinned moonlets along their orbit): pinned moonlets already keep orbiting (the Pin rule only stops flicks and returns them to orbit), so no extra change was made; dragging a pinned moonlet along its orbit by hand is NOT built.
- Status: done for 214; automated assertions only (`r404ae`, `r379`, `r312shopx`, `r404n`). Not on a real device.

## Batch 27 (R404aa): Set unlocks (f5) preview; practice window check
- `script-228-r404-set-preview.js` (`hubR404sp`, id `hubR404spt`, test `r404af`): in the f5 panel, progress per set look (owned / needed, up to 6 missing starter names, whether the skill level allows the bonus). Read-only. R358 already covered e1-e6, f1-f4, R360 the showcase (f6).
- Practice window (R355): checked that `hubR355.demos` has a demo for all 30 non-economy skills (the 12 economy / collection skills show info panels), and that the window has Level I-III buttons, tier select, Combine select and Reset. No new code for it.
- Status: automated assertions only (`r404af`, `r379`, `r358`, `r360`). Not on a real device.
- Fix: two new overlays shared a canvas id with older ones (#r404Pl and #r404Wm; `U.canvas` returns the existing element so they would have cleared each other); now #r404Lb and #r404Wg. Always grep for an id before choosing one.

## Batch 28 (R404ab): audit by assertion + flaky-test baseline (no new feature code)
- New test `r404ag`: all 176 shop items paint without error and not blank in one-colour and in two-colour (`data-grad`) mode (items 24 / 17 only as far as "does not throw / not empty"; nothing was looked at); every overlay canvas created so far is at z-index 7 or lower and the asteroid layer is below (54). Pictures of the three named assembly looks (17), centring of Halo / Orrery (59), the light direction of shop asteroids (124: only the default asteroid points to the moon) and touch-feedback alignment (147-149) are NOT verified or built.
- Flaky-test comparison, same container, old build (first R404 deploy) vs the latest: `r351` ok / ok, `r341` ok / ok, `r349` ok / ok. `r337` fails the same 2 checks on both builds (rarity filter on the rocket category, pre-existing, not touched). `r285perf` fails on both builds in some runs (a long task above 400 ms: old build 648 and 467 ms, new build 324-407 ms; the check "asteroid ON idle script time below 15 %" failed once on the new build at 16.3 %). The container is at 90-98 % busy in every row, so these numbers are noisy. A measurable difference: "Day End idle, desktop asteroid OFF" script time 10.6 / 12.0 % on the new build vs 8.0 / 7.2 % on the old one (about 3-4 points more), most likely the ~14 extra overlay loops of this series each running a cheap check every frame. Not optimised yet.
