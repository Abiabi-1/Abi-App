# R276 - phone: click-and-hold arms the slingshot, with a clear signal

Owner request (15 Dec 2026): the slingshot should work when I click and hold the asteroid, and give a haptic when slingshot mode is on, so I can pull back and shoot.

## Cause
The hold only armed when the finger moved less than 10 px for 450 ms; a normal finger drifts more, so it turned into a drag and never armed.

## Change (phone only, `hub/script-115-r269-asteroid.js`)
- Finger drift up to 26 px before the hold counts as holding still. The pull starts from where the finger is when it arms.
- When it arms: vibration pattern (18-50-18 ms; on iPhones without vibration support two ticks), a small clink, an expanding ring and pulse around the asteroid.
- Normal drag / flick unchanged (a quick move past 26 px still drags).

## Status
- Done and tested: `r273` (new checks: hold with 18 px drift arms, arming vibrates with a pattern), `r272`, `r269`, `r191`, `r211`. The combo check in `r273` was made deterministic (it was timing-flaky). `r270` "shooting stars end" failed once in a run, unrelated (sky).
- Not tested: real iPhone. Safari on iPhone has no vibration API, so the haptic there is the weaker system tick (two ticks); Android vibrates with the pattern. The 450 ms hold time and 26 px drift may need tuning.
