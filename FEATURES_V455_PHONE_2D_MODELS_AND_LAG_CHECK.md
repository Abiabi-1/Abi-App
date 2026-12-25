# R455: phones get the PC artwork as moving 2D models; lag and freeze check

## Asked
- Check for lags or freezes in all the apps, and make the desktop app smoother.
- Phones use the PC artwork, as a 2D model like the other ones there.

## Built
1. Phones and tablets draw each 3D look's finished PC picture as a moving 2D model (`G.live` in `hub/script-271`): it breathes, glows and tilts; wings beat (birds, dragon, manta, flower), water and threads sway, rocket flames flicker, mirror / frost / clock faces turn, plain rocks and stars rotate. Shop cards stay still. PC unchanged. Lighter mode keeps the old painters.
2. Pictures of worn looks are now prepared at start on phones too.
3. Section switch: the drifting stars no longer read their place from the page (`hub/script-143`).
4. The message tasks no longer re-read all days unless they changed (`hub/script-67`).
5. Windows app and browser: closing right after a change could lose it in the Windows app. Fixed in `hub/shim-idb.js` (web code, so the installed app gets it with its page update; no new installer).

## Measured (made-up data: ~3,100 deals, 150 days)
- Real Electron shell on Linux: before, a change made just before closing the window was gone; after, it is there.
- Section switches: the star code took 240-310 ms per switch at desktop CPU speed; it no longer shows in the profile.
- Start of the desktop shell: 5-10 s here without a graphics card. Not a number for a real PC.
- Saving in the background was tried for the desktop app: no measurable gain, not added.

## Status
- Done: all five.
- Tested: `r455` (fails on the previous build), `r454 r453 r437 r438 r440-r450 r338 r339 r347c r348 r175 r430motion r376 r373`. All 66 looks drawn the phone way and looked at as stills. `r279` fails one check, as on the previous build. `r177`, `r180` cannot start here (missing module), as before.
- Not done: Tickets and Analytics can still hesitate on a slow phone with thousands of deals. The iPhone crash cause is still not known.
- Not tested: a real iPhone, a real Windows PC, movement watched live, battery, the real cloud.
