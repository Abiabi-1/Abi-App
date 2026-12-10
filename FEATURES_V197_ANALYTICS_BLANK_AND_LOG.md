# R197 - Analytics blank on the iPhone + error log + offline question

Owner (11 Dec 2026, screenshot): on the iPhone, Analytics shows the title row and icons but the page itself is empty.

## What I could and could not do
Not reproducible here (Chromium only, no WebKit): with ~3,200 deals at phone size Analytics renders (5,860 characters, no errors); on the real account in desktop Chrome it renders too. So this is something iPhone-only.

## Changes (phone only, all sections other than Day End)
1. Removed two R194 rules that are the likeliest iPhone-Safari culprits: `body{overflow-x:hidden}` and `#frames>*{max-width:100vw}` (hub/style-57-r194-sections.css). Everything else of R194 stays.
2. Safe-area: `--r191-safe` is now set in every phone section (before only in Day End), so the menu / title / search icons sit below the status bar instead of in it, and the page starts under them (hub/script-111).
3. NEW error log: tap the section title (e.g. ANALYTICS) five times quickly. A black page opens with the last errors and measurements (sizes, visibility, text length of the views, deal count, browser). Buttons Copy / Close. No deal names or contact data. Paste it to me and I can see why the page is empty.

## Status
Done and tested (headless Chromium): r194, r191, r192, r174 0 fails; the 5-tap log opens and reports.
NOT verified: that items 1-2 fix the blank page on the iPhone (cannot be tested here). If still blank, use the log.
