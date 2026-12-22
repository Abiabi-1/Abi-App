# R403 - Orbit polish (brief items 55, 79, 84, 87, 109, 110, 156)

## What
`hub/script-200-r403-orbit-polish.js` (`hubR403`, id `hubR403t`, `off` flag), chained onto `feedAst`, `A.hit`, `A.post`:
- 55 / 84: the equipped asteroid look's opacity is eased, so the object and all its effects fade in and out together on entering, leaving and returning to orbit, and fade in again after a pause (shop open, section hidden).
- 79: impact debris in the equipped look's own colour from the real contact point (more at higher tiers; none in lean mode).
- 87 / 109 / 110 / 156: after a portal jump the old trail is never joined to the new spot; a fresh streak starts at the exit pointing along the outgoing direction, with a soft ring at the exit opening.

## Status
- Done: built, deployed.
- Tested: `r403` (fade in, settle, fade out, exit streak drawn, off flag), plus `r402`, `r399`, `r400`, `r401`, `r379` (lag) pass in the fake-cloud harness.
- Not done: incoming trail curving toward the portal (87, partly), items 17, 22-24, 37, 52-54, 59, 62, 124, 147-149, per-action replays, skill tree remodel.
- Not verified: the streak direction on real portal crossings, motion live, real iPhone, PC mouse, Windows app, real cloud.
