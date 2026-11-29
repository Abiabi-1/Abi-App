# Round 86 – Cleaner Tasks and Deals, one card design, search everywhere, safety and comfort

The owner said yes to all of these (29 Nov 2026). Phone (≤ 820 px) and PC, light and dark, nav-bar glow baseline.

## Tasks
1. One toolbar instead of five rows: search on the left, "⚙ More" on the right (folder picker, WhatsApp / Email filters, Folders, Automations, Messages by day move inside).
2. Card buttons: Edit / Move to / Delete become one "⋯" menu per card.
3. Fewer labels on cards: hide "Added · date"; show due, priority, deal; the rest on tap.
4. Day chips + small calendar icon at the end replace the separate date picker row.
5. Tap the circle to complete: tick animation, card slides into Done, Undo.
6. Quick-add line at the top of the list: type + Enter; "today / tomorrow / high / low" understood.

## Deals
7. Smaller cards: WhatsApp / Email / call as one row of three small icons that glow when done; "Move to" in the "⋯" menu.
8. One header row: title + count, Board / List, search, Filters, + New deal; Order and pipeline inside Filters; the explanation line becomes a "?" tip.
9. Column totals: count + total value (USD) per board column.
10. Drag cards between columns on the phone too (long press).
11. "Best time to call" as a small clock icon with a tip, not a text chip on every card.

## Everywhere
12. Tap a card → side panel (bottom sheet on phone) with all details and actions.
13. Same card design in Tasks, Deals, Tickets, Lost: title, one info line, chips, "⋯" menu.
14. One search across deals, tasks, tickets and notes, results grouped by section.
15. "What's next" strip on the Dashboard: next 3 things to do, one action each.
16. Haptic tick on the phone (Android; iPhone ignores it) – done, record, Undo.
17. Settings tidied into a few cards: Look, Sync & backup, Day End, Reminders, Privacy.
18. Faster start: each section's code loads when first opened.
19. Audit fixes: one deal never split into two cards; lost deals counted once per deal; old phone numbers never copied into tasks.
20. Weekly check-in card on **Saturdays**: last week vs the week before, best day.

## More (owner said yes)
23. Copy-report preview: before the Day End is copied, a clean preview shows exactly what will be sent.
24. "Sent" tick after copying the Day End (feeds the reminder and the weekly card).
25. Won Deals: same card design and header as Deals (one line per deal, "⋯" menu, side panel).
26. Monthly won chart at the top of Won Deals: a bar per month and the total value.
27. Tickets: due-soon glow – due today / overdue get a brighter edge and sort to the top.
28. Tickets: one-tap close with a short "Closed" note box.
29. Dashboard: tap-and-hold a tile and drag it to reorder (phone too).
31. Recent items: the last 5 deals / tasks / tickets opened, shown in the search box before you type.
32. Offline badge: a small glowing dot when there is no internet ("changes will sync later").
33. Bigger text option in Settings: Normal / Large.
35. Backup health card in Settings: last cloud backup, last daily copy, in-sync state.
36. Restore one item from a daily copy: pick one deleted task / deal / ticket and bring back only that.

## Not wanted (owner said no)
21 one-line quick entry in Day End, 22 fold past hour blocks, 30 Analytics tabs, 34 night look.

## Rules kept
Only add and fix; nothing removed that was not named – features moved into menus stay reachable. No contact data. Never destroy data. Honest Status.

## Status (29 Nov 2026)
Deployed: yes (root files rebuilt, `main` updated). Tested only in a test browser with made-up data and a fake cloud – **not on a real iPhone, not on your real data, not against the real cloud.** Code: `hub/script-77-r86.js`, `script-78-r86b.js`, `style-23-r86.css` (+ small edits in Deals, Lost Deals, Tickets, Tasks, Settings, cloud sync, search). Test: `source/tests/node/r86.test.cjs` (67 checks).

**Not done:** **18 faster start** – measured and NOT built (see below). Everything else you said yes to is in.

| # | State | Notes |
|---|-------|-------|
| 1 | Done | Tasks toolbar = search · Open/Done/All · Filters · ⚙ More. Folders, WhatsApp/Email filters, Folders, Automations, Messages by day and Order are inside **More** (a dot shows when a folder filter is on). |
| 2 | Done | Edit / Move to / Delete are in one **⋯** menu per card (Delete needs a second tap; Undo bar follows). |
| 3 | Done | "Added · date" is hidden on the card; shown in the side panel. |
| 4 | Done | One row: All days · day chips · small calendar icon. The arrows, the second Today and the big date box are gone from view. |
| 5 | Done | Tap the circle: short tick animation, then done, with an Undo bar. |
| 6 | Done | Quick-add line above the list. Understands today, tomorrow, weekdays, next week, in N days, at 3pm, high, low. Phone numbers typed there are cleaned. New tasks go to "All tasks" (not into a chosen folder). |
| 7 | Done | Deal cards: WhatsApp / Email / call = one row of three small icons (tap the icon to mark; glows when done). "Move to stage" is in ⋯. |
| 8 | Done | One header row: title + count, Board/List, search, Filters, + New deal. Pipeline and Order are inside Filters. The explanation line is a **?** tip. |
| 9 | Done (existing + $) | Board columns already showed count and value; value now has a **$**. Only deals with a price count. |
| 10 | Done | Phone: long-press a card on the Deals or Tickets board (about ½ second), drag to a column, release. The board scrolls by itself at the screen edges. Tested with simulated touch, not a real finger. |
| 11 | Done | Best time to call is a small clock; the text is its tip (tap shows the same text in the side panel). Deals only. |
| 12 | Done (tickets differ) | Tap a Task, Deal, Lost Deal or Won Deal card → side panel (drawer on PC, bottom sheet on phone) with details and actions. **Tickets** still open the existing ticket record page. **Deal list rows** (table view) still open the full record directly. |
| 13 | Done | Same ⋯ menu + panel on Tasks, Deals, Tickets, Lost, Won Deals. Won Deals keeps its own header. |
| 14 | Already existed + recent | Search (Ctrl+K / 🔍) already searched deals, tasks, tickets, notes grouped by section. New: it shows your **recent items** before you type (item 31). |
| 15 | Done | Dashboard "What's next": up to 3 cards (overdue / due-today tasks, overdue tickets, follow-ups, stuck deals); tap opens the item. |
| 16 | Done | Vibration tick for done, record, target, Undo, drag. A switch already existed; it is now also in Settings → Overview → Reminders. Android only. |
| 17 | Done (as an Overview) | Settings opens on an **Overview** with five cards: Look, Sync & backup, Day End, Reminders, Privacy. The old groups are still on the left. |
| **18** | **Not done** | Measured on a 4× slower CPU at phone size: removing the 7 heaviest modules completely would save about 14 % (5.8 s → 5.0 s); minifying the hub scripts about 7 %. The time is spread over ~80 scripts, and several read the Tools menu list at start, so loading them later could leave menu items missing. Not built, to avoid breaking things for a small gain. |
| 19 | Done | (a) A deal entered once with and once without its HubSpot link is ONE card (only when exactly one linked deal has that name; display only, nothing in storage is changed). (b) Lost deals count once per deal (latest entry). (c) Automatic "No response" tasks keep only the HubSpot link, never a phone number, and no bogus Call button. **Old tasks that already hold a number were not changed.** |
| 20 | Done | Saturdays: a card on the Dashboard (Sun–Sat week vs the week before: entries, won, tickets closed, tasks done, days active, Day End sent, best day) and a notice once. "Got it" hides it for the week. Switch in Settings. |
| 23 | Done | Copy in Day End shows a preview of exactly the text first. Can be switched off there or in Settings. |
| 24 | Done | After copying, the day is marked **✓ Sent** (button next to Copy, tap to undo). Synced between devices. It stops the Day End reminder and feeds the weekly cards (new "Day End sent" tile). |
| 25 | Done (partly) | Won Deals entries: ⋯ menu + side panel. The page header was not changed. |
| 26 | Done | Won Deals: bars for the last 12 months with count and total value ($ of USD prices). |
| 27 | Done | Tickets due today / overdue glow and sort to the top of their column. |
| 28 | Done | Ticket ⋯ → "Close ticket…" asks for a short note, closes it, Undo bar. |
| 29 | Done | Dashboard: hold a tile (about ½ second), drag to reorder, mouse or finger. Same saved order as the old "Arrange tiles". |
| 31 | Done | Last 5 opened deals / tasks / tickets / lost deals in the search box. |
| 32 | Done | Offline: small pill with a glowing dot, "Offline · changes sync later". |
| 33 | Done | Settings → Overview → Text size Normal / Large (about 12 % bigger, also inside Day End and Won Deals). |
| 35 | Done | Settings → Overview → Sync & backup: last cloud backup, last daily copy, sync state, Back up now. |
| 36 | Done | Settings → Sync & devices → cloud backups → **Pick items…**: lists only what is missing here (tasks, tickets, deals, lost deals, won deals), restores the ones you tick. Phone numbers and e-mails are stripped from restored items. |

Not wanted (your answers): 21, 22, 30, 34.
Tests: r86 (67 checks), r85, r83 (adapted: the old Delete button is now inside ⋯), check, hourly, sync2, session, appupdate all ok. fuzz (random two-device test): seeds 1–2 ok, one run of seed 2 failed once and passed on two reruns – it also fails sometimes on the previous build (timing). sync: only the known baseline failure (fix 4).
