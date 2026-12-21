# R346 - Quick Add keeps its normal size in a narrow PC window (PC only)

## Request
In a smaller PC window the Quick Add looked like the phone sheet: it stretched over the whole window. It must look like the normal Quick Add (the same size as in a big window) and must not stretch to fill the free space. PC only, nothing changes on the phone.

## Cause
Under 821 px wide the Day End page switched to the phone rules: the Quick Add became a full-width sheet (own panel and the sheet that opens over other sections). The phone check (R211) already treats a narrow PC window as a desktop, but these Quick Add rules only looked at the width.

## What was added
- `html.r346pc` = the window is 820 px or less AND the device is not a phone (same phone test as R211: `hub_phone_force`, coarse pointer, mobile browser). Set on the hub (`hub/script-140-r346-pc-narrow.js`) and on the Day End page (`fDay/script-36-r346-pc-narrow.js`), removed again when the window gets wide.
- `fDay/style-23-r346-pc-narrow.css`:
  - Day End own Quick Add: pull tab shown, panel = `--qa-w` (350 px) at the right edge, slides in from the right, page squeezes (padding) so nothing is covered. Same method as the R168 rules.
  - The touch sizes of the phone sheet (button heights, chips, gaps, footer padding) are set back to the big-window values (Add button 34 px, chips, quick notes).
  - Opened as a sheet over another section (`html.qa-only`): no pull tab, full height.
- `hub/style-69-r346-pc-narrow.css`: the sheet over another section (`#fDay.qa-sheet`) is a 350 px column at the right (was full width / bottom sheet); bar, notice bar and page shrink beside it (`r99-dock`).
- `hub/script-87-r99.js`: the dock logic treats a PC narrow window like a wide one for the sheet (width squeeze, not bottom squeeze). 3 small edits.
- Registered in `source/src/manifest.json` + the two templates.

## Not changed
- Phone (phone shell, phone sheet): same code path, checked below.
- Windows wider than 820 px (R168 stays as is).
- The Deals / Tasks / Tickets Quick Add panels (they were already a side panel, not stretched).
- The bottom bar (dock) in narrow windows: its labels still overlap each other; not touched (not asked).

## Status
- Done and tested (headless Chrome, fake cloud): `r346` test, all OK - 780 px and 600 px PC: Quick Add 350 px at the right, full height, same Add button height as in a big window, page squeezed, closes cleanly; sheet over Deals is a 350 px column and the page beside it shrinks; window made wide again removes the mark; phone 390 px and a narrow window forced to phone mode are not marked.
- Phone checked by comparison: every computed style of the Quick Add (Day End panel and sheet) at 390 px, and at 1366 / 1100 px, is identical before and after the change.
- Tests run: `r346`, `r211`, `r174` OK. `r168` passed on the old build and on 2 of 3 runs of the new one; one run failed its star-count check (271 / 272 instead of 270, the count includes shooting stars that come and go), so that check is timing-dependent, not caused by this change.
- Not tested: a real Windows window / the Windows app, a real iPhone, a touch laptop (a touch screen counts as a phone for this rule).
- In a very narrow PC window the Day End page beside the panel gets small (780 px window = 430 px page; 600 px = 250 px).
