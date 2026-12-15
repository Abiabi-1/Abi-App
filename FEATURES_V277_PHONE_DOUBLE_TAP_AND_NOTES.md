# R277 - phone: double tap = slingshot, tap works on a moved asteroid; effect picks noted

## Built now (owner request, 15 Dec 2026)
- Holding the asteroid no longer arms the slingshot. **Two quick taps** (within 0.38 s) arm it: keep the finger down after the second tap, pull back, release to shoot (same haptic, clink and ring as before). Releasing without pulling cancels.
- A tap on the asteroid after it was moved (flying or returning) now opens the details card (before, it counted as a drag and nothing opened).
- Normal drag and flick unchanged. Phone only.

## Owner picks noted, NOT built yet (build when she says so)
- 64 Hard hit: the moon pulses in brightness. NO bell: a realistic crash / impact sound (low thud, rock crack, debris rattle) instead.
- 65 Hit streak: three hard hits in a row make the asteroid white-hot / gold for a few seconds.
- 66 Ricochet: hitting a moonlet right after the moon gives the asteroid a small speed boost.
- 67 Each moonlet has its own tone; knocking several plays a small chord (a note per hour).
- 68 Knocked moonlets wobble back into orbit with a springy overshoot.
- 71 The asteroid leaves a faint trail of tiny sparks along its orbit.
- 72 Idle behaviour: after about 20 s of nothing it wobbles / spins a little.
- 73 It heats up with the day: cool and dim at the start, glowing nearer the goal.
- 74 A rare golden or ice meteor now and then, with its own colour effect when flicked.
- 75 Very light screen shake on a hard hit.
Not picked: 59-63, 69, 70, 76-78.

## Status
- Done and tested: `r273` (double tap arms, plain hold does not, tap on a moved asteroid opens the card, slingshot pull / charge / shoot / cancel, drift + vibration); `r272`, `r269`, `r268`, `r191` pass. `r272` "flick right" and `r270` "shooting stars end" each failed once in a run: both are timing-dependent and passed on earlier runs.
- Test file changes: the slingshot checks now use a double tap; the earlier "hold arms" checks were replaced.
- Not tested: real iPhone (double-tap speed 0.38 s may need tuning; a first tap opens the card and the second tap closes it before arming).
