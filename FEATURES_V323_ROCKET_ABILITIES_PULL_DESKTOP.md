# V323 – Rocket extras, crate ability items, pull skills, Windows app extras

## Built
- r4 Wingmen (1 / 3 small rockets fly beside the launch to the moon), r5 Missiles (2 / 4 / 8 homing at the moon), r6 Landing flag (flag on the moon rim 14 s after a landing; level II: tap it for a meteor pulse). `hub/script-125-r312-rocketx.js` wraps the Day End `__r258.go`; the real rocket path is NOT changed.
- 9 crate ability items (slot "Ability": Gold dust, Pop, Wake, Echo ring, Star rain, Launch flare, Hard hitter, Crown fall, Aurora). One worn at a time, react to launch / landing / hard bounce. `hub/script-126-r312-abilities.js` (`hubR312ab`), also in the crate pool.
- m3 Gravity touch (hold a still finger/mouse on empty page: a free asteroid is pulled; II: release pushes it away; III stronger) and a6 Magnet (Alt + mouse pulls, II swirls). `hub/script-128-r312-pull.js`.
- Windows app: icon (`desktop/build/icon.ico`), auto-update from GitHub releases (`electron-updater`, only when installed), and a daily full backup page written into Documents\AbiApp (`hub/script-127`, only inside the app).
Tests: `r312rocket`, `r312abil`, `r312pull`.

## Status
- Tested (fake cloud, 1366 px): spawning, ending, flag, ability events, pull forces, crate pool, other r312 tests unchanged.
- NOT tested: the real rocket launch hook (the `go` wrapper) end to end; the wingmen's path is a drawn arc, not the real rocket's path; flag level III (portal) and wingmen level III not built; the Windows app was never built or run (no network for npm here), so icon, update and daily backup are untested; nothing on a real iPhone / PC mouse.
- Still not built: rocket r1 Flight paths, r2 Boost, r3 Dock; moon m2 Link lines, m4 Fling, m5 Lasso, m6 Deflector; a5 Ricochet aim, a7 Twin; p3 Cross-section, p4 Portal storm; f1 slots, f3, f5, f6; reaction items X/Y beyond the 9 above; tier moves TS2/TS3/TS6; section walls; Elite/Legend ladders; cards and image export; themes Mythic/evolving/sounds.
