# R193 – Phone Day End clean-up (on top of R192)

Phone only (<= 820 px). Desktop untouched.

1. **Undo / Redo / Recent deals:** Recent deals removed on the phone pages (no space for it). Undo / Redo become two tiny text buttons in one small row directly above the Add button.
2. **No bottom navigation bar in any section** (phone). Only the side menu. Pages use the full height.
3. **Clock status on the moon:** no pill, no border, no button – plain glowing text on the moon (dot + "Clock in" / running timer), tap the moon still opens the clock. It no longer covers anything; time left sits just above it.
4. **Glow line under the moon removed:** the moon's outer glow (which spilled below it and stayed fixed while pages scrolled) is now drawn only inside the moon.
5. **Log page** = only the day selector (‹ date › Today) and hour selector plus the logged entries of that hour. No moon card, Day End title, theme buttons, shift card, hour pager, deal breakdown or reports.
6. **New page Reports** (swipe order: Tasks, Calls, WhatsApp, Tickets, Other, Deal breakdown, Reports, Log, back to Tasks). Holds the Day End report and the period report that were on the Log page. Reports can scroll (text pages).
7. **Deal breakdown:** its own second title ("Deal Stage Breakdown") removed; only the page title under the moon remains, then the All time / Day / Month / Year chips and tiles. Same rule everywhere: one title per page, nothing under the moon.

## Tests
`r192.test` and `r191.test` updated (8 pages, Log selectors, Reports, no dock in other sections); new checks: Log page shows only selectors + entries, Reports page has the report cards, single breakdown title, moon pill has no background/border/radius, moon canvas has no glow outside, Undo/Redo above Add and no Recent strip, no overlap between title, controls and boxes.

## Status
Done and tested (headless Chromium, fake cloud, 390x844 / 390x740): items 1-7 above. Also: the menu and search icons now show in every phone section (the bottom bar was the only way to the side menu there); the old floating clock moon is hidden in every phone section; the Quick Add panel is closed again when the window gets wider than the phone size (fixes the docked-menu check).
Log page note: hours with nothing logged show "Nothing logged in this hour". Reports page scrolls (text).
Tests: r192, r191 (updated), r167, r174, r170b, r153, r187, r188, r189, r181: 0 fails. Differences on purpose: r131 (old phone Day End checks, 4 fails), r133 "Deals card ends above the bottom bar" (there is no bottom bar any more).
Not tested: real iPhone, real cloud. The other sections' own pages were only checked on the Dashboard (menu + search icons sit in the top 50 px, which is free there); please look at Deals / Tasks / Analytics on your phone for any overlap with the icons.
