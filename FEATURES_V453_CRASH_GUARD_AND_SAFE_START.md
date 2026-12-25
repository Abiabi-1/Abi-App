# R453: iPhone "A problem repeatedly occurred"

## Report
The app on the phone (`abi-app-nine.vercel.app`) crashes every time.

## What was checked
- Current build opened as a phone in Chromium, signed out of the cloud, with about 3,100 made-up deals, 150 days of entries and Hati at stage 5, watched for 100 s: no page error, no crash, memory flat (about 590 MB).
- **Not reproduced.** The cause is not known. Chromium cannot show how an iPhone compiles the 3D graphics, and the owner's real data was not available.

## Built
- [x] `safe.html`: a small page that does not load the app. "Open the app without 3D art" / "Open the app with full art". Shows build, phone version, names and sizes of what is saved (never contents) and recorded crashes.
- [x] Crash guard: the "still running" flag is now also kept in `localStorage`, so a crash is remembered after the tab is closed. The next open uses light art until a newer version is published.
- [x] Test `r453` (real tab crash in Chromium).

## Status
- Tested in Chromium: `r453`, `r348`, `r437`, `r442`, `r450`, `appupdate` pass. `r147` has one failing check that the previous version has too.
- Not tested on a real iPhone. It is **not known** whether light art stops this crash.
- No report or deal data is changed. No look, item or stage is changed.
