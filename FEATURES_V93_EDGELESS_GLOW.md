# Round 93 – edgeless glow everywhere, moon pulses on shift

Dark only. Phone (≤ 820 px) and PC. Glow instead of lines and pill edges. Nothing removed. Built as shared atoms (see `DESIGN_ATOMIC.md`): one glow recipe per atom, in `hub/style-28-r93.css`, also injected into both embedded pages.

## Owner's answers (30 Nov 2026)
1. Selected tab / chip / segment (Overview·Today, Open·Done·All, Board·List, day chips …): soft glow with no pill edge.
2. (Quick Add "Today" / hour buttons: already like that – nothing to do.)
3. Red primary buttons ("+ New task", "Download backup", "Done", "+ New deal" …): filled with the glow and pulsing, like "+ Add".
4. Input boxes: no outline; a very faint fill with a soft inner glow (the cards are almost black, so a darker fill would be invisible); glow on focus (already).
5. Hour-header counters (Tasks 1, Calls 1 …) and all chips: edgeless glow, no outline.
6. ⋯ menu and its rows: same glass and row glow as the pickers.
7. Task, deal, ticket, lost and dashboard cards: no grey outline, faint glow; the overdue stripe glows.
8. Stage tags on deal cards: same edgeless glow as Day End tags.
9. Tickets, Lost, Won Deals, Dashboard, Analytics get the same atoms (header line, borderless cards, glowing empty states).
10. Day End entry in edit mode: glowing frame instead of a line.
11. Status chips (On Shift, Upcoming, Synced, Offline, Sync problem): edgeless glow – green on, amber waiting, red problem.
12. Progress bars glow along the filled part.
13. Analytics charts glow on lines and bars.
14. Date / number / time boxes in Settings: new pickers + the new input look (shared atoms).
15. Moon clock **digits** pulse only when the shift is about to end (under 15 minutes left).
16. Quick Add side tab and its Close tab: glow instead of a solid red fill.

## Moon (owner)
The moon box has no pulse, no outline and no glow any more. The **moon itself** (the round clock) pulses softly while you are on shift.

## Status
Built 30 Nov 2026: `hub/style-28-r93.css` (hub + injected into both pages), `hub/script-84-r93.js` (injection, "about to end" detection). Test `r93.test` (PC + phone, moon live / not live / 10 minutes left) passes; r85, r86, r87, r88, r91, r92, check pass (one r91 check and one r85 check updated for the new look; r85's task-card priority edge kept).

**Done and tested:** moon box without outline / glow / pulse, moon pulses on shift, digits pulse under 15 min left, chips and status chips edgeless, inputs borderless, red primary buttons filled + pulsing, chosen tab without pill edge, CSS in the Day End page.
**Done, checked by screenshot or CSS only:** 6 card menu rows, 7 + 9 cards on Tasks (Deals, Tickets, Lost, Dashboard, Analytics use the same rule but were not each opened), 8 deal stage tags, 10 entry edit frame, 11 cloud chip colours (chip not seen in a screenshot), 12 progress bars, 13 chart glow (one shared glow on the whole chart), 16 Quick Add tab.
**Notes:** inputs got a very faint fill with a soft inner glow instead of "darker than the card" (the cards are almost black, a darker fill would be invisible). Won Deals page cards were not restyled beyond the shared atoms. Not tested on a real iPhone. Light mode untouched.
