# R275 - phone: more asteroid effects (owner picks 48-58)

Phone only (`html.r191`). Desktop untouched. Nothing here is switched off by Reduce Motion.

## Owner picks
- 48 Shockwave: a hard moon hit pushes the moonlets outward (they swing back by themselves); a medium hit nudges them gently.
- 49 Scar glows hot at first, then cools; short dust cloud at the impact.
- 50 Whoosh pitch follows speed: rising sweep on launch, a falling (passing-by) sweep after fast throws.
- 51 Slight slow-down (about 40 %) of the moonlets and the orbit while the slingshot is pulled.
- 52 A faint comet streak lingers behind a thrown asteroid.
- 53 Knocked moonlets leave light trails.
- 54 At a new goal the moonlets briefly join with glowing lines (constellation).
- 55 Dead-centre moon hit shows "Perfect" with a stronger flare.
- 56 The screen edge ripples where the asteroid bounces.
- 57 Each hit strength has its own vibration pattern. Big hit is easier to trigger: the tier uses the peak speed of the flight (0.8 x peak), hard tier from 800 (was 1000), so a quick hard flick gives the big hit.
- 58 After a big hit the asteroid re-forms by streaking in across the sky from a screen edge (with tail, whoosh and vibration).

## Not changed
Goal logic, orbit speeds, slingshot rules, desktop.

## Also (owner, mid-round): meteor shape
Reference picture: a lumpy cratered rock with a long jagged flame tail. Done: slightly bumpy outline that rolls, crater rims, six flame tongues of different lengths fanning behind, longer tail.

## Status
- Done: 48-58 and the meteor shape above.
- Tested: `r273` (the combo-x2 check is timing-flaky: failed once, passed on re-run), `r272`, `r270`, `r269`, `r268`, `r191`, `r258`, `r262`, `r266`, `r126`, `r211`. Close-up screenshots viewed (rest and thrown). Not re-run this round: `r192`, `r215`, `r251` (untouched code).
- Not tested: real iPhone (vibration patterns, feel of the big-hit threshold, sounds), battery with the extra trails, other palettes / Dark mode. Perfect-hit text, constellation lines, edge ripple and the re-form streak were not looked at in screenshots.
- Threshold note: hard tier = 0.8 x peak flight speed >= 800 px/s; may need tuning on a real phone.
