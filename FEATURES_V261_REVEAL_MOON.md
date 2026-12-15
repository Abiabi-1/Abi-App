# R261 - Scroll to the moon when the hourly goal is reached

Owner request (14 Dec 2026): when the hourly goal is reached, scroll up to the moon if it is not in view, so nobody misses the animation.

## What gets built (`fDay/script-34-r258-orbit.js`)
- Goal-kind entries only (the hour reached or is over the goal). If the Day End moon exists on screen but is scrolled out of view, the page scrolls smoothly so the moon is centred, waits until the scroll has settled, then plays the usual show (bar -> rocket, orbit, landing).
- While the show runs, if something scrolls the moon out of view again (the hour box can do that), the page is brought back up to it, at most 3 times per show, before the old safety stop applies.
- Plain below-goal entries are unchanged (old flight when the moon is not in view). Phone shell is unchanged (its moon is not this element; old flight).
- If the moon cannot be brought into view within about 2 s (tiny window), the entry is still counted and the moon pulses, but no rocket flies.

## Status
Done and tested (headless Chrome, fake cloud, made-up data):
- Goal entry with the moon scrolled out of view: page scrolls to the moon, show plays. Test r261 (FAILS 0).
- Below-goal entries unchanged. r126 test updated: goal 0 in its set-up, and it waits for the orbit Add rocket (about 5 s) when the moon is in view.
- Regressions on the same build: r126, r127, r171, r215, r251, r258, r259, r260, r261 all pass.
- Leak check: 9 goal shows in a row, then rocket loop stopped, canvas off, bars un-hidden, hide style empty, no page errors, heap flat. DOM grows only by the new entries.
- Lag check at 4x CPU slowdown: own frame cost about 28 ms (R260: 21 ms; longer show now). The 1.2-1.4 s gap when an entry is added is the app's own work and is the same on the R260 build; not fixed.
Not tested: a real iPhone (phone shell keeps the old flight), real-time motion by eye, sound, the real cloud.
Limit: the typed box loses focus when the page scrolls up.
