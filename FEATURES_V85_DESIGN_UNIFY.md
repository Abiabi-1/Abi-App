# Round 85 – One design everywhere (nav-bar glow baseline) + Today extras + phone comfort

The owner picked these from the suggestion lists (29 Nov 2026). Base look = the top navigation bar: borderless, soft glow on hover, glowing when pressed / chosen; pitch-black; moon (light mode) must work too. Phone (≤ 820 px) and PC, every section where it applies.

## Design – reuse what she likes
1. **Sliding glowing pill** (like the active nav tab) for every row of toggles: Board / List, Open / Done / All, the day chips, Overview / Today, pipeline and type tabs.
2. **Glowing coloured dots** on group headings: ticket and deal columns already have them → also Deals board / list groups and Tasks groups (Overdue, Today, …).
3. ~~Today-tile look for all number tiles~~ – **No** (owner).
4. **Nav-bar button look inside the Day End and Won Deals pages and in all pop-ups** (Round 83 did the hub sections only).
5. **Soft glow at the top of every section** (like behind the Today hero card).
6. **Glowing progress ring** also for the Analytics goals and the HR hours.
7. **Coloured left edge on cards** – also on task cards (by priority) and lost deal cards. **Colours: shades of the app colour only** (owner chose a): bright for good stages (won, going live), mid for in progress, dim for waiting, darkest for closed / lost. The existing stage colours on ticket and deal boards change to these shades too (she did not like the current colours). Follows the palette chosen in Colours.
8. **One search box everywhere** – rounded dark field, soft glow while typing.
9. **Glow scroll bars on sideways scrollers too** (day chips, type tabs, tile rows, boards).
10. **One empty-list style** – small icon, one line, one glowing action; no dashed boxes.
11. **Pop-ups like the Today card** – pitch-black card, soft glow at the edge, same header.
12. **Small messages like the Undo bar** – black pill, glowing edge, thin timer line ("Copied", "Saved", …).
13. **Same section header everywhere** – icon tile + title + count line on Analytics, Lost Deals, Contacts and Deals as on Tickets / Tasks.
14. **Phone bottom bar** – active item gets the nav glow and the sliding pill.
15. **Borderless input boxes** – dark, no grey border, glow ring when tapped into.
16. **One badge style** – every count bubble is the same small glowing pill.
17. **Numbers count up** on Today and the Dashboard when they change.
18. **New-record pulse** – a High scores / today tile glows once when a record is beaten.

## Phone comfort and daily use
19. ~~Swipe on cards~~ – **No**.
20. **Pull down to refresh** on the phone → runs a sync.
21. **Sticky section header on phone** – the section title and a search button stay reachable at the top while scrolling long lists.
22. Haptic tick – **not answered, not done** (ask again).
23. ~~Calmer stars~~ – **No**.
24. **Streak flame** on the Today streak chip, growing with the streak.
25. **Daily target celebration** – ring glow sweep + "Target reached" banner once a day.
26. **Week strip on Today** – 7 small bars, **Sunday to Saturday**.
27. **Keyboard shortcuts on PC** – `N` new item in the current section, `/` search, `1`–`6` jump to sections, `Esc` close pop-ups (never while typing in a box).
28. **One loading spinner** – a small glowing ring wherever the app shows a loading state.
29. **Bigger tap areas on phone** – at least 44 px for every small button.
30. **Tidy font sizes** – one size scale for section titles, headings, labels and numbers.

## Rules kept
Only add and fix; nothing removed that was not named (3, 19, 23 not done; 22 waits). No contact data. Data untouched by design changes. Honest Status.

## Status (29 Nov 2026)
Deployed: yes (root files rebuilt, `main` updated). Tested in a test browser with made-up data only – **not on a real iPhone, not on your real data, not against the real cloud.** Code: `source/src/hub/style-22-r85.css`, `source/src/hub/script-76-r85.js`. Test: `source/tests/node/r85.test.cjs` (25 checks, all ok).

| # | State | Notes |
|---|-------|-------|
| 1 | Done | Glowing pill slides to the chosen toggle: Board/List, pipelines, ticket types, Open/Done/All, day chips, Overview/Today, Lost Deals period, the Deals trail. Tested: pill sits under and moves with the choice. |
| 2 | Done | Glowing dots on Tasks groups (Overdue brightest). Deal and ticket columns already had them (now in the new shades). The Deals *list* view has no group headings, so nothing to add there. |
| 3 | Not done (you said no) | |
| 4 | Done | Nav-bar look inside the Day End and Won Deals pages (+ Add, Quick Add and the small link button stay solid) and inside all pop-ups. |
| 5 | Done | Soft red glow at the top of every section (blue-ish in light mode). |
| 6 | Done | Three glowing rings above the Analytics goal bars – they show exactly the bar numbers. A ring for hours worked vs your day length in the Time clock. |
| 7 | Done (a) | Shades of your app colour, worked out from the palette you pick in Colours: bright = won / going live, mid = in progress, dim = waiting, darkest = lost / churn / closed. Ticket and deal stage colours changed to these (no more green / blue / amber). Task cards: edge by priority. Lost cards: dim edge. Light mode uses shades of the light theme's colour. |
| 8 | Done | One rounded search box with a glow while typing. |
| 9 | Done | Thin glow scroll bars on sideways rows (day chips, type tabs, boards, tile rows). |
| 10 | Done | Empty lists: small glowing icon, one line, glowing action; no dashed boxes. |
| 11 | Done | Pop-ups: pitch-black card with a soft glow edge; same header size. |
| 12 | Done | Small messages: black pill, glowing edge, timer line (also inside Day End / Won Deals). |
| 13 | Done | Same icon tile size and title size on Dashboard, Analytics, Deals, Lost Deals, Tickets, Tasks; Lost Deals got a count line ("20 lost · 0 churned · all time"). **Contacts is hidden in the app since the privacy round, so it was not touched.** |
| 14 | Done | Phone bottom bar: sliding glow pill under the active section. |
| 15 | Done | Text boxes and drop-downs: dark, no grey border, glow ring when tapped. |
| 16 | Done | Count bubbles (tabs, task counts, ticket type counts) are the same small glowing pill. |
| 17 | Done | Numbers on Dashboard tiles, the weekly card, Today tiles and rings roll up to new values. Turned off if your phone is set to reduce motion. |
| 18 | Done | A tile pulses once when today sets a new record (once per day per tile). |
| 19 | Not done (you said no) | |
| 20 | Already existed (pull down on the phone to sync, since Round 41). Its message now has the glowing spinner. |
| 21 | Done | Phone: when you scroll past a section's title, a slim bar shows the title, a search button and "↑ Top". |
| 22 | Not done – not answered yet (haptic tick). |
| 23 | Not done (you said no) | |
| 24 | Done | Flame on the streak chip, bigger with longer streaks. |
| 25 | Done | Ring glows when the target is met + "Target reached!" banner once a day (anywhere in the app). |
| 26 | Done | Week strip Sun–Sat under the Today ring; today highlighted, days at target brighter. |
| 27 | Done | PC: `1`–`6` = Day End, Dashboard, Analytics, Deals, Tasks, Tickets; `Esc` closes the top pop-up. `/` (search) and `N` (Quick Add) already existed. Never while typing in a box. The shortcut help list (`?`) does not list 1–6 yet. |
| 28 | Done | One glowing spinner on "Loading…", "Syncing…", "Checking…", "Backing up…" etc. and on pull-to-sync. |
| 29 | Done | Phone: buttons in the sections are at least 44 px tall; the task tick circle has a bigger invisible touch area. |
| 30 | Done | One size scale for section titles, headings, tile numbers and labels (smaller on phone). |

Also fixed: the ticket pop-up's "Type" rows showed the tick above the name – now side by side (old bug).
Other tests: r83, check, hourly, sync2, session, appupdate, fuzz (seed 5) all ok; sync only the known baseline failure (fix 4).
