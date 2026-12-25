# R454: no 3D on phones; PC app

## Owner's words
"Maybe remove the high quality 3D versions from mobile, keep it on desktop and make the desktop one an app so it will not have a storage limit."

## Built
- [x] Phones and tablets never start the 3D engine, also turned sideways. In the sky they show the earlier 2D animated art; looks with their own day tiers (The World Within, Heart of the Void, Hati) show a still picture with flat tiers. Shop cards keep the finished pictures. The stage slider is hidden.
- [x] PC keeps 3D. Items, stages, points and unlocks are unchanged.
- [x] `safe.html` buttons renamed: "light mode" / "normally".
- [x] Test `r454`.

## Windows app
Already written (R338 / R339): data in local files, works offline. Installer built by `.github/workflows/windows-installer.yml`.

## Status
- Tested in Chromium: `r454`, `r453`, `r348`, `r430motion`, `r437`, `r438`, `r440` to `r450` pass (`r348` and `r453` failed once when run three at a time, passed alone).
- **Not known whether this stops the iPhone crash.** The crash was not reproduced and no crash log has been seen.
- Not tested on a real iPhone. The Windows app has never been run on a real PC.
