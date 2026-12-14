# R258 – Orbit rocket in Day End (goal bar → rocket, better Add rocket, shooting stars)

## Asked (owner, 14 Dec 2026)
1. When an hour reaches the entries goal (hour chart, goal line), the bar turns into a rocket that lifts off, orbits the Day End moon and lands on it. Every entry added after that (in an hour that is at or over the goal) plays the same animation.
2. Rocket and everything at the right size (rocket ~0.7 of the moon radius, clamped 34–70 px).
3. Star animation like the loading screen: stars stream around the moon while the rocket orbits (canvas streaks + slight sky turn).
4. Shooting stars in the Day End sky, normally too (every 5–11 s), plus extra ones during the animation. Stars keep twinkling slowly (existing R170 twinkle, unchanged).
5. The Add-button rocket gets the same concept: new palette-tinted rocket, flies from the pressed button, one lap around the moon (behind / in front), lands with squash, ring, moon light and pulse.

## Design
- New `fDay/script-34-r258-orbit.js` + `style-22-r258-orbit.css` (own canvas `#r258Cv`, no change to the old canvas `#rkCv`).
- R126 `launch()` hands over to `__r258.go()`; the old flight stays as the fallback (moon scrolled out of view, phone shell, anything that fails). Counter, pulse, sound, vibration stay in R126 (`land()`).
- Goal test: `lastAddedEntry.hk` count (mode aware: Tickets mode counts tickets) >= `hub_r215_goal`. With the default goal of 1 every entry is a goal entry.
- Rocket drawn from the loading-screen paths, colours from the app palette (`--t0..t3`; second colour on the right side when a gradient is on).
- Orbit = tilted ellipse; behind the moon the rocket is cut by the moon disc, in front it is drawn over it.
- Bar: the real bar fill is hidden by a `<style id=r258Hide>` rule for that hour while the rocket is away (survives chart redraws).
- Stays dormant with: Rocket setting off, days off, Dark mode, Quiet mode (same rules as R126).

## Status
Done and tested (Chrome, headless, fake cloud; test `r258`, plus `r126`, `r127`, `r171`, `r215`, `r251` still pass):
- Goal reached: the bar turns into a rocket (the real bar is hidden meanwhile and comes back), lifts off, orbits the Day End moon twice (behind and in front), swings up and lands on top with squash, ring, moon light and the usual moon pulse + counter. Every later entry in an hour that is at/over the goal plays it again.
- Below goal: the Add rocket flies from the pressed button, does one lap, lands the same way (new palette-tinted rocket, spark trail).
- Stars: streaks circle the moon while the rocket flies, the sky turns a few degrees. Shooting stars every 5–11 s in the Day End sky at all times, 2 extra at the start of a goal orbit. Twinkling untouched.
- Rocket size = 0.7 of the moon radius (34–70 px). Palette: first colour, second colour on the right side with a gradient (blue, mono, green, blue→pink looked at).
- Cost: my canvas frame is about 17 ms at 4x CPU slowdown (about 4 ms on a normal CPU); the rocket body is painted once per palette and stamped.

Limits, honestly:
- The orbit needs the moon in view (same rule as before: moon scrolled out = the old flight). Adding in an hour block far down the page scrolls the page itself, so that case still uses the old flight. With the side Quick Add (page stays at top) the new animation plays.
- With the default goal of 1 every entry counts as "goal reached" (so every entry gets the long orbit, about 6 s). Raise the goal in the hour chart (+) to get the short Add rocket below it.
- Not tested on a real iPhone; phone shell keeps the old flight (its moon is another element). Reduce Motion with a mouse keeps no flight (as before).
- Only still frames were viewed, not the motion in real time.
