# R182 - Ticket time in Analytics, Reports and Achievements + live lag check

## Plan
1. `hub/script-109-r182-tickettime.js` - `window.hubTT`: reads the R181 ticket registry (`day.tt`) from the saved days (cached while the stored text is unchanged). Gives per-ticket totals, per-day time, per-period summary (total, tickets, average, longest, open / paused / finished, by ticket type).
2. Analytics: new "Ticket time" card in Pipeline & insights, follows the period chips (Today ... Custom).
3. Reports: new report type "Ticket time" (topic Support): one row per ticket and day with start, status, duration; KPIs and total. Exports like the other reports. No phone numbers or e-mails (ticket name, deal name and HubSpot link only).
4. Achievements: new group "Ticket time" (hours in total, hours in a day, longest ticket, tickets timed / finished in a day, finished in total, quick fix under 15 min, paused and continued, ticket types used, days in a row with ticket time, respecting days off). Existing achievements untouched.
5. Check R181 against the owner's description on phone width and the moon sheet; fix gaps.
6. Lag: measured on the live site in the owner's own Chrome (read-only).

## Live lag check (10 Dec 2026, owner's Chrome, live build with R181)
- Scrolling / idle: 60 fps, 0 slow frames in 8 s.
- Opening a section: Day End 356 ms, Dashboard 834 ms, Analytics 727 ms, Reports 208 ms, Tasks 136 ms, Deals 73 ms, Tickets 157 ms. One long frame of 774 ms.
- Dashboard and Analytics are the slow ones; see Status for what was done.

## Status
**Done and tested (headless Chromium, fake cloud; `r182.test` 20 checks, plus r181, r165, r166, r164, r100, r163, r134, r175 all pass):**
- `hubTT` (ticket time per ticket / per day, tickets that run past midnight split by day, by type).
- Analytics: "Ticket time" card (total, tickets timed, average, longest, by type, running / paused), follows the period chips.
- Reports: new report "Ticket time" (topic Support), one row per ticket and day, KPIs, same export buttons as the others. Report count is now 14 (r165/r166 tests updated).
- Achievements: new group "Ticket time", 24 new achievements (hours of ticket time in a day and in total, one ticket worked 1 / 3 / 5 h, tickets timed / finished in a day, finished in total, quick fix under 15 min, paused and continued, ticket types timed, days in a row with ticket time - days off respected). Existing achievement ids unchanged (new ones added at the end).
- Design: the ticket type pop-down now uses the same look as the other pickers (dark glass, glow, hover glow, palette colours, fade); the new Analytics card uses the existing card / bar styles; reports and achievements use the existing lists.
- Phone width (390 px): picker fits and Start works (screenshot checked).

**Lag (live site, measured in your own Chrome, read-only):** scrolling 60 fps. Section opening: Dashboard ~830 ms, Analytics ~730 ms. Cause found for Analytics: it recalculated "won deals" 3 to 4 times per redraw (about 90 ms each on your 3,100 deals) and redrew every 4 s while open (~470 ms stall each time). Fixed: the result is reused while the saved data is unchanged (max 20 s). Estimated in your Chrome with a temporary copy of the fix: repeat redraw 470 ms -> 5 ms, first open ~365 ms. Dashboard (`hubDash.data()` ~100 ms per call) was NOT changed.

**Not done / not verified:** live Vercel site cannot be reached from my sandbox, so the fix is measured by estimate until you press Update now; Dashboard speed not improved; not tested on a real iPhone; not tested against the real cloud; Day End hour-section edit form still has no ticket-type picker (by design from R181).
