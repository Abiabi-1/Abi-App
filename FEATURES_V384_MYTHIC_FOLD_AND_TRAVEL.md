# R384 – Mythic completion part 2 (22 Dec 2026)
Owner request 17:23: "Finish all the mythics. Complete all the layers." Continues R383 (audit in `FEATURES_V383_MYTHIC_COMPLETION.md`).

## Built
- `hub/script-180-r384-mythic-fold.js` (`hubR384`, id `hubR384t`):
  - Flight end for the three Mythic rockets (stage 5): Sovereign's second structures close around the hull with an arrival ring; Star Weaver's constellation folds back into the craft; Eclipse Vessel's ring closes and the hull sections reassemble. Driven by `o.fin` (0..1): in the app from the fading flame at the end of a flight (`fDay/script-34` now passes the flame value to the hull), a slow swell in the showroom (`script-145`).
  - Stage 4 travel forms for the three Mythic moonlets: Garden branches open and close, Broken Crown tilts and swaps formation, Wandering Observatory ring swings with a fine beam.
- Test `r384`.

## Status
- DONE + TESTED (fake cloud): fold only at stage 5 and only with fin / fading flame; travel forms only from stage 4; 0 page errors; still sheet looked at. Regressions r383 r381 r373 r365 r356 r372 r126 and the lag test r379 pass (r379 failed once on timing, passed twice after).
- NOT DONE: brief items 35-200 beyond the layers of R383 / R384 stay simplified overlays; Garden / Crown / Observatory travel forms are time-based (moonlets orbit, they have no flight speed); flight-end signal is the flame fade, not a separate landing event.
- NOT TESTED: live motion, real iPhone / PC, sounds, Windows app. Legendary untouched (their rocket / gate cards still skip stage layers).
