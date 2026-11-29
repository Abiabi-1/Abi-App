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

## Status
(filled in after implementation)
