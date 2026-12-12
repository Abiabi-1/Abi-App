# R223 – one name list (app list, black + glow) and every backup is an All days report

## Why
R221 attached the browser's own list (`<datalist>`) to the deal box for every account. It opened a huge grey list on an empty box and showed on top of the app's own list, so two pop-downs appeared. The owner's set-up never used the browser list: the app's own list (`#r128Sug`, fDay/script-30) shows after two letters, with the stage, and picking a name fills the HubSpot link.

## Done
- Browser list off again: `lm = sugMode() === 'list'` (fDay/script-17). Quick Add is permanently Compact (`sugg: 'chips'`, hub/script-69 `qaGet`), exactly the owner's saved set-up (Recent / Templates / Call outcome / Contact rows off, Quick notes on, compact, icons, 2 outcomes).
- The app list also knows the shared pool names (so every account, also one with no deals of its own, gets matches) and shows up to 8 names with their stage.
- List look: pitch black, glow in the chosen colour (`--t1-rgb`), no grey (fDay/style-18, end).
- Every backup is an All days report: the Backup button downloads `day-end-all-days-backup-<time>.html` = the readable All days report with the restorable data inside the same file; Restore accepts that file (and the old .json). The automatic daily copy keeps the All days report text too (Restore automatic backup shows an "All days report" button). The hourly copy (browser, cloud, optional chosen file) already was the All days report.
- Tests: `r219` (rewritten: no browser list, nothing on an empty box, after 2 letters shared name + stage, black glow, permanent), `r223` (backup page + restore), plus r212 r157 r217 r220 r222 r210dl.

## Status
- Done and tested headless with a fake cloud.
- Not tested on a real iPhone, in a real Chrome with the real cloud, or with the browser's native popup (headless has none).
- The automatic daily copy keeps a report only when it is under 400 KB and fits in browser storage; otherwise the data is kept without it.
- Hourly/automatic copies made before this version have no embedded report in the daily copy; the hourly one always had.
