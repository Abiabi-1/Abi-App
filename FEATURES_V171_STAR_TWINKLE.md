# R171 - the night sky twinkles again (no drifting)

## Problem
R168 made the stars drift sideways (loading screen, Day End). The owner wants the real night sky: stars shine and fade, new ones appear and vanish, more of it as the moon fills, and at least a few seconds of twinkle after every entry.

## Plan
1. Day End sky: remove the drifting. Stars change by opacity only (twinkle). Half of them twinkle, faster as the moon fills (`--moon-lit`).
2. Stars vanish and come back: every 0.8 s a few stars fade out for 1.4-4 s and fade back in; 1 star at the start of the shift, up to 7 per step at a full moon.
3. After every new entry (the rocket hook `__r126Launch`, also used by Quick Add) the whole sky twinkles fast for 6 s and 24 stars blink out and back.
4. Same for the floating moon's sky in the other sections (`#hbNight`).
5. Loading screen: no drifting; 90 small stars twinkle and fade in and out, more of them appear as loading progresses.
6. Reduce-motion on a computer = still sky; phones keep the twinkle.

## Status
- Done: all six points (`fDay/style-18`, `fDay/script-12-moon.js`, `fDay/script-29`, `hub/script-29-moon.js`, `hub/style-53`, `tools/build.py`).
- Tested (`r171.test`): loading screen stars + no drifting, Day End stars twinkle by opacity, stars disappear and come back, burst after an entry and back to calm, the entry hook fires, no page errors. r168 passes; r152 has the same one fade-timing check failing as before this change.
- Not done / not verified: not tested on a real iPhone; "more as the moon fills" is by design values (not measured on a full shift); the floating-moon sky was only checked in code and CSS, not by a screenshot.
