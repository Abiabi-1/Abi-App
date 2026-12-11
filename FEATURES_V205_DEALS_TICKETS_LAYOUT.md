# R205 - Deals / Tickets layout, separate sections, HR swipe

## Done
- Desktop Deals: stage cards no longer sit in the right half (the stage heading shared a row with the card grid). Cards now fill the full width. The old "Rows / All / 1-25 of N" bar that overlaid the list buttons is hidden in Deals and Tickets (the new pager replaces it).
- Phone Deals: header is no longer pushed off the top (content was centred upwards). Compact header, chips, then cards.
- Deals and Tickets are two separate menu items (no Deals|Tickets pill). Tickets has its own title on phone.
- Tickets: pages by ticket type (All types + each type). Desktop 40 per page with pager; phone swipe between types, 25 per page + "Show 25 more". Stage name shown on every ticket card. List = paged table (25 / 50 / 100, same setting as Deals).
- Menu: the Colour button is removed from the side menu on desktop (phone keeps it). Desktop keeps the Colours button in the top bar.
- HR & Time on phone: swipe left/right on the page moves to the next/previous HR page.
- Files: `hub/style-58-r205-layout.css`, `hub/script-12-tickets.js`, `hub/script-24-nav.js`, `hub/script-39-hr.js`, `hub/script-111-r191-phone.js`.

## Status
- Tested in Chromium (desktop 1366 and phone 390) with 300 deals / 120 tickets; r191, r194 pass; r167 and r192 have the same failures as before this round.
- Not tested on a real iPhone. Not tested against the real cloud. The Chrome tool could not reach the live site from this workspace.
- Phone Deals header is still taller than ideal (Going cold / Saved views / Owner rows stack).
- NOT done: HR page redesign beyond swipe; Won Deals pager; Reports categories; Tasks tidy-up; Tickets "Select" mode untouched.
