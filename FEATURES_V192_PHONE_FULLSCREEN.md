# R192 – Phone Day End: full screen, no bottom bar, darker and more blended

Phone only (≤ 820 px), on top of R191. Desktop untouched. Nothing of the old phone look is deleted (`hubR191.set(false)` still brings it back).

## Changes
1. **No bottom navigation bar.** Other sections are reached from the menu button (top left). The page uses the whole screen.
2. **Search** = small glowing icon, top right (opens the existing search). The notice dot moves left of it.
3. **Moon bigger**, more stars (about 120), everything darker and blended into the sky. The **time left** (or "to start" / "standby") shows on the moon, same text as the desktop moon, above the clock status.
4. **Page name under the moon** (instead of the strip of names): Tasks green, Calls blue/palette, WhatsApp amber, Tickets purple, Other pink (same colours as desktop), Deal breakdown and Log in the palette colour, with dots for the 7 pages.
5. **Swipe cycle:** Tasks → Calls → WhatsApp → Tickets → Other → Deal breakdown → Log → back to Tasks; swiping the other way from Tasks goes to Log. The Log chip and the + Add button are gone. Log = the old Day End page (hour blocks, edit, delete, report), full screen.
6. **Nothing pops up like the old Quick Add:** every way of opening Quick Add (hold the moon, shortcuts, search actions) now just goes to the Day End Tasks page.
7. **Everything fits the screen without scrolling** (Tasks, Calls, WhatsApp, Tickets, Other, Breakdown): boxes are 46 px, Recent deals is one small line of tiny chips, Undo/Redo are small. Checked at 390x844 and 390x740.
8. **Boxes fully dark and transparent** like the Deal breakdown tiles: dark see-through fill, no border, no light edge, only a faint palette glow. Day / Today / hour row, chips and the Add button follow it.
9. **Pop-ups in the app design:** clock pop-up and hour list are dark, borderless, glow only; no bordered Clock in button.
10. **Tap the moon:** clock in / break / end break / clock out, the day's times (editable), add a time, and now **Shift start and Shift end** (saved to the day, moon and time left follow).
11. Breakdown tiles made compact so the page fits.

## Tests
`tests/node/r192.test.cjs` (new) + `r191.test.cjs` updated: no dock, search icon, moon time text, shift times change the countdown, 7-page cycle both ways, page title colours, no Log/Add chips, every page fits (document and panel do not scroll, all boxes + Add inside the screen) at 390x844 and 390x740, no pop-up from `hubOpenDayQA`, boxes have no border/inset edge, lag (4x CPU), 8 palettes, desktop unchanged.

## Status
**Scope fix (owner, 01:32):** the moon, night sky, menu/search icons and this whole phone shell are ONLY in Day End. Every other section (Dashboard, Deals, Analytics, ...) shows the normal phone UI with its own bottom bar and no moon.

Done and tested (headless Chromium, fake cloud, 390x844 and 390x740):
- No bottom bar in Day End; search icon top right (opens search); moon bigger, 120 stars; time left / "to start" / "standby" on the moon; page title in desktop colours with dots; 7-page cycle both ways (Tasks, Calls, WhatsApp, Tickets, Other, Deal breakdown, Log); no Log / + Add buttons; Quick Add from anywhere goes to the Tasks page, no pop-up; shift start/end set from the moon pop-up; dark borderless boxes and pop-ups.
- Every page fits without scrolling at both heights (Log scrolls by design). Breakdown page shows the stage tiles only (3 across); the Support calls / WhatsApp / Tickets panels under them are hidden on this page (still on the Log page and desktop).
- r192.test: 0 fails; r191 (updated), r167, r170b, r153, r174, r181, r187, r188, r189: 0 fails.

Not done / not tested: real iPhone, real cloud. The moon artwork is dark by design, so at night phases it reads as a soft arc. Recent deals strip is hidden on the phone page, Undo/Redo are small at the bottom. r131/r133 phone checks expect the old Day End look and differ on purpose. Graph not refreshed (graphify not installed).
