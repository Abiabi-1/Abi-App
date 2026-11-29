# Round 83 – Plan: bug fixes, nav-bar button design, Today section, backups, speed, checks

The owner approved suggestions 2–10 (and said no to 1) and added bugs and design wishes.
Order = what protects data first, then the bugs she sees every day, then design, then new features, then checks.

## Step 1 – Bugs she reported
1. **Tickets list view jumps around.** Switching tickets to the list format makes rows move / flicker. Find the cause (re-render loop, layout shift, sticky header, scroll restore) and fix it on phone and PC.
2. **Won deals count is wrong.** Won Deals shows 37 but other sections (dashboard, analytics, sales, insights…) say 66. Find where each section counts and make every place use the same source as the Won Deals page. Analytics won amount too.
3. **"No lost deals" blink.** Lost Deals (and other sections) flash an empty-state message ("No lost deals…") before the data is drawn. Show nothing until the data is ready; show the empty message only when the list really is empty.
4. **Tasks section is messy.** Copy-number and other small buttons overlap the Remove button. Re-lay out each task row so no button overlaps another on phone and PC; tidy spacing.
5. **Check for other bugs** (console errors, overflow, overlapping controls) while doing the above, and fix what is found. List them in Status.

## Step 2 – Smoother section switching
6. **Remove the skeleton loading boxes.** Switching sections shows a quick, smooth fade of the real content instead of grey placeholder bars.

## Step 3 – Buttons look like the top navigation bar
7. Most buttons (Automation, + Folders, filters, view toggles, toolbar buttons…) take the top nav bar design: borderless, soft, glowing when pressed / active.
8. **Kept as they are:** all Add buttons (New task, New deal, + Add …) – they stay the solid accent design.
9. Phone and PC, every section, light and moon mode.

## Step 4 – Today (new subsection of the Dashboard)
10. **Today** tab under Dashboard, focused on motivation for the day:
    - Target for the day (set by her) with progress ring/bar.
    - What she did today: tasks done, calls, deals won, tickets, messages, Day End.
    - Compare today with yesterday, or any day she picks.
    - Daily averages (tasks, calls, …).
    - All-time totals.
    - High scores (best day for each count) and a "new record" badge when today beats one.
    - Streak (days in a row with a Day End sent).

## Step 5 – Data safety / daily use
11. **Cloud backups kept as history** (suggestion 2): every time the app syncs (several times a day, like other apps) the newest full snapshot is also kept in the cloud as a dated backup; keep the last 14 days (one per day, the latest of that day replaces the earlier one). Restore any of them from Settings → Sync & devices. Uses the existing `kv` table, no new table.
12. **Undo bar** (3): after a delete or bulk change, a 10-second "Undo" bar.
13. **Weekly summary card** (8) on the dashboard: this week's won deals, tickets, Day End reports vs last week.
14. **Day End reminder** (9): at a time she sets, a notice if today's Day End is not sent yet.

## Step 6 – Speed
15. **Faster start** (4): measure cold start first; then the hub shows first and Day End / Won Deals load when opened (or right after start, in the background). Measure again and write both numbers here.

## Step 7 – Checks
16. **Security scan** (5) with the Claude Security plugin – report, fix only what she approves.
17. **Quality audit** (6) with Ponytail audit – report only.
18. **Phone-size check** (7) at 390 px in the test browser: cut-off text, overflow, popups covering the box being typed in. Not a real iPhone.

## Step 8 – Notes
19. **Vault** (10): fill `vault/` with one page per app section and a log of this round.

## Then
20. Ask her which existing designs she likes so they can be reused elsewhere.

## Rules kept
No phone numbers / e-mails / contact data stored anywhere. Nothing removed that she did not name. Never destroy data. Every feature on phone (≤ 820 px) and PC. Honest Status.

## Status (29 Nov 2026)
Deployed: yes (root files rebuilt, `main` updated → Vercel `abi-app`). Tested only in a test browser with made-up data and a fake cloud. **Not tested on a real iPhone, not tested against the real cloud, not tested on your real data.**

| # | Item | State | Tested |
|---|------|-------|--------|
| 1 | Tickets list jumping | **Done.** Cause: two "empty list" helpers did not see list rows; one counted its own message box, removed it, added it again every 0.5 s. | Yes – row position stays still for 3 s |
| 2 | Won deals 66 vs 37 | **Done.** Other sections counted every Day End task marked won (a deal won twice counted twice). Now Dashboard, Lost Deals win rate, Analytics (builder, "Closed this month", insights), workflow goals, weekly summary and Today all use the Won Deals page list. | Yes – same number everywhere on test data with repeat wins |
| 3 | "No lost deals" blink | **Done** (same cause as 1). | Yes |
| 4 | Tasks overlapping | **Done.** Copy icons now sit beside Edit / Move / Delete (above them on phones), never on them. Phones: the duplicate Filters button is hidden (the ⚙ Filters one opens the same panel); Owner box no longer cut off. | Yes (PC hover check, phone count) |
| 5 | Other bugs found | Light mode: new Today inputs were black → fixed. My own Undo could have overwritten a sync update that arrived within the 10 s → fixed (it now skips and says so). | Yes |
| 6 | Skeleton loading | **Done.** Replaced by a soft 0.22 s fade of the real content. | Yes – no skeleton seen on any switch |
| 7–9 | Nav-bar button look | **Done** in Dashboard, Analytics, Deals, Lost, Tickets, Tasks, Contacts and the Deals trail: borderless, glow on hover, glowing when pressed / chosen. All add buttons (+ New …, + Add …) keep the solid look. Dark and light mode. **Not done:** inside the Day End and Won Deals pages and inside pop-ups (not changed yet – tell me if you want them too). | Yes (styles checked, screenshots PC/phone, light/dark) |
| 10 | Dashboard › Today | **Done.** Overview / Today tabs. Today: target ring (daily target editable, same goal as Analytics), today vs yesterday or any day, high scores with "New record" badge, averages per active day, all-time totals, current and best streak. | Yes |
| 11 | Cloud backups | **Done.** The hourly cloud backup now holds everything that syncs (tickets, tasks, lost deals, notes…), and one copy per day is kept for the last 14 days ("Daily copy" in Settings → Sync & devices → restore). Restore only adds what is missing; nothing is removed. The copy kept on the device itself stays Day End + Won Deals (so it fits). Runs every hour while the app is open. | Yes, fake cloud only |
| 12 | Undo bar | **Done.** 10 s "Undo" after a delete or bulk change (hub sections and the two embedded pages). | Yes (task delete + undo) |
| 13 | Weekly summary card | **Done**, under the Dashboard title: won deals, tickets closed, Day End entries, days with entries, tasks done vs last week. "Day End reports sent" is not recorded anywhere in the app, so it shows days with entries instead. | Yes |
| 14 | Day End reminder | **Done** (Dashboard › Today, bottom): time + on/off; notice with Open Day End / In 30 min / Done for today. **Only while the app is open** – no phone notification when closed. | Yes |
| 15 | Faster start | **Tried, measured, taken out.** Building the Won Deals page later gave no gain: old 5.5–6.1 s, new 5.7–5.9 s (load on a 4× slower CPU, phone size, 3 runs each – inside the noise). The time goes into the hub's own 75 scripts. A real gain needs splitting those scripts – a bigger job, not done. | Measured |
| 16 | Security scan | **Not run.** The Claude Security plugin needs the "Workflow" tool, which this session does not have. To enable: `/config` → Dynamic workflows (or `enableWorkflows: true` in `.claude/settings.json`), then a new session. | – |
| 17 | Quality audit | **Done** – see below. Report only. | – |
| 18 | Phone-size check | **Done** at 390 px for Tasks, Today and Dashboard (no sideways overflow, one Filters button). Other sections only looked at, not measured. Not a real iPhone. | Partly |
| 19 | Vault notes | **Done**: `vault/Architecture/` (one note per section), `vault/Projects/Abi App.md`, `vault/Dev Logs/2026-11-29 Round 83.md`, index updated. | – |

Tests: `source/tests/node/r83.test.cjs` 26/26 ok. `check` 8/8, `hourly` all ok (updated for daily copies), `sync2` 11/11, `session` 5/5, `appupdate` ok, `fuzz` seeds 1–4 ok, `sync` only the known baseline failure (fix 4). `behaviour.test` times out on the old version too (outdated test, not from this round).

## Quality audit (report only, nothing changed)
What this repo does: a single-file web app (Day End Report, Won Deals, CRM, tickets, tasks, analytics) that keeps data in the browser and syncs it through one Supabase table. Load assumed: one person on two or three devices.

**Must fix**
1. **One deal shows as two on the Deals board** (`source/src/hub/script-13-deals.js` `deals()`). A deal is keyed by "HubSpot link digits | name", so "Cafe A" entered once with the link and once without becomes two deals with different stages. Won Deals matches by name OR link, so the two sections disagree (test data: 25 names → 45 deals). Fix: key by name when there is one; move notes/tags saved under the old keys. If skipped: Deals count and stages stay wrong.
2. **Lost deals are counted per entry, like won deals were** (`script-11-lost-deals.js` `entries()`). A deal marked lost in two Day End entries counts as two lost deals, so the win rate is too low. Fix: one per deal name (latest entry). If skipped: win rate stays off.
3. **Old phone numbers can be copied into tasks** (`script-06-tasks-and-scroll-nav.js` `dealOf()` / no-response tasks: `nums`). An entry from before the privacy rule with a number in its number box makes an automatic task that stores that number and syncs it. Fix: keep only HubSpot links in `nums`. If skipped: breaks the privacy rule for old data.

**Should fix**
4. **The deals badge re-reads the whole Day End every 1.5 s** (`script-03-hub-sync.js` `updateBadge` timer). With months of data that is constant work on the phone (battery). Fix: update on change instead of on a timer.
5. **Two helpers do the empty-list message** (`script-38-polish.js` and `script-60-workflow2.js`). They caused bug 1/3 this round. Fix: delete the script-60 one.
6. **Ten copies of the same stage list** (STAGES arrays in 10 files). Adding a stage means editing ten places. Fix: one list in `hubLib`.
7. **Two copies of the row list for copy icons** (`script-44-rowcopy.js`, `script-60-workflow2.js`). Fix: share one.
8. **`schema (1).sql` is an exact copy of `schema.sql`.** Fix: delete it.

Verdict: fix 1–3 first (counts and privacy). Lean: about −150 lines possible (5–8). Not checked: most of the 75 hub scripts line by line, the Day End / Won Deals pages, the HR section; security scan not run.
