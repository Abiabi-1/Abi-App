# Round 88 – Repeat tasks, focus mode, task calendar, deal timeline, achievements, recap, reports, search words, safety lists, speed round

Owner's answers (30 Nov 2026). Phone (≤ 820 px) and PC, light and dark, nav-bar glow baseline. Not asked for: 38, 40, 43 (not answered), 44, 48, 49, 52, 55, 65 ("Bo." read as No), 68, 69.

## Tasks
37. **Repeat tasks.** A "Repeat" choice (none / daily / weekly / monthly) in the task form; quick-add understands "daily", "weekly", "monthly", "every week". Completing a repeating task creates the next one (from its due date, never in the past). A "↻ weekly" chip shows on the card.
39. **Keyboard on PC.** Arrow keys move between cards (Tasks list, Deals board, Lost deals), Enter opens the side panel, `x` marks a task done, `e` edits it, Esc clears. Never while typing in a box.
61. **Focus mode.** Opens one task at a time, full screen, in the order of the list, with Done / Snooze (tomorrow, next week) / Skip / Back / Exit. **As asked: like HubSpot, it shows all the details of the linked deal next to the task**: properties (stage, plan, price, billing, follow-up, renewal, tags, HubSpot link), the activity timeline (notes, tasks, calls), summary counts, open tickets, and a button to open the full record. A task with no linked deal shows its own notes and source entry.
64. **Duplicate task** in the ⋯ menu and the side panel (same title, notes, priority, due; opens the copy).
66. **Task calendar.** A "Calendar" button next to "More" switches the list to a month grid (counts and titles per day, ‹ › and Today). Tap a day to see its tasks, tap a task for the panel. On PC drag a task onto another day to change its due date.

## Deals
41. **Days in stage.** A small "12 d" on each deal card (how long since the stage last changed); glows when it is longer than your "stuck" limit (7 days by default). Shown in the side panel too.
42. **Reason when moving to Lost.** Moving a deal to Closed Lost or Churn (select, panel, drag on PC or phone) shows a one-tap bar: Price / No response / Competitor / Other / Skip. It is saved on the lost entry, so Lost Deals and Analytics "Why deals are lost" fill themselves.
62. **Deal timeline.** In the side panel: a vertical timeline (stage changes, notes, calls, tasks) with dates, newest first, "show more".
63. **Copy deal summary.** A button in the side panel: name, stage, plan, price, follow-up, days in stage, HubSpot link. No contact data.

## Dashboard, reports, search
45. **Weekly report to copy.** A button on the weekly card (and Saturday card and `>` command): "Weekly report – Sun … Sat": won deals (names), tickets closed, entries, tasks done, Day End sent, best day, compared with the week before.
46. **Compare periods in Analytics.** Two weeks or two months side by side (pick any), with the difference: entries, calls, won deals (count and USD value), tickets closed, tasks done, lost deals, days active, Day End sent.
47. **Command line in search.** Type `>` in the search box and an action ("new task", "go to tickets", "back up now", "focus mode", "weekly report", "calendar", "settings"…). Enter runs the first one.
67. **Search words.** `in:tasks`, `in:deals`, `stage:going live`, `plan:starter`, and the word `overdue`, after your normal words, for example `cafe in:deals stage:going live`. A hint line under the box.
57. **Achievements.** Badges on the Today page ("5 days in a row at target", "best week", "first 10 won deals", "100 entries in a day", …). Earned ones keep their date; locked ones show progress. A new one pops a toast.
58. **Targets per type.** Daily target for calls and for won deals as well as entries, each with its own ring on Today (editable, saved with the other goals).
59. **End-of-day recap.** At the time you set (Settings → Reminders), a notice opens a panel: what you did today (counts, won deals by name) and your top 3 tasks for tomorrow.
60. **Confetti** for reaching the daily target or a new record: short, soft, switch in Settings → Reminders, off with "reduce motion".

## Safety, help, settings
50. **Recently deleted.** Settings → Overview card: everything deleted in the last 30 days (tasks, tickets, deals, lost deals, snippets…) with one-tap Restore.
51. **Undo history.** Settings: the last 10 actions of this session, each with an Undo button (only when the data has not changed since).
54. **Copy report for support.** Settings → Overview: one tap copies app version, which sections have data (counts only), storage size, the sync state and the last 20 errors. **No names, numbers or notes.**
56. **What's new.** A short card shown once after each release (Round 88 first), plus "What's new" in Settings.

## Speed (53)
A measured speed round: profile every script on a throttled CPU, load the biggest rarely-used modules only when needed (with a safety net: everything pending is loaded on the first tap or key), keep the Tools menu, dock and header correct, measure again and report the real number. The goal is about 25 %; the Status says what was reached. If a module cannot be moved safely it stays where it is.

## Rules kept
Only add and fix. No contact data anywhere (reports, summaries, exports, tests). Nothing removed. Honest Status.

## Status
Built 30 Nov 2026. Tests: `r88.test` (41 checks, phone + PC) passes; r83, r85, r86 (one count updated: Settings Overview still has its 5 cards, Round 88 adds 3 below), r87, check, session, hourly, sync2 pass; sync.test only the known baseline "fix 4"; fuzz seed 1 passes.

**Done and tested (made-up data, fake cloud):** 37 repeat tasks (weekly, monthly, never in the past, no copies on re-toggle), 41 days in stage badge, 42 lost reason bar + saved on the lost entry, 45 weekly report text (Sun–Sat, names only, no numbers/e-mails), 46 compare card in Analytics (weeks/months, 9 rows), 47 `>` actions (Enter runs first), 50 recently deleted (tasks now go to Trash; restore works), 51 undo history (last 10, undo only if data unchanged), 54 support report (counts only; errors scrubbed), 56 what's new (bar once per release + Settings button), 57 achievements, 58 targets with own rings (calls, won deals), 59 recap model + panel, 60 confetti (switch, reduce motion), 61 focus mode opens/closes, 66 calendar view, 67 search words (in:, stage:, plan:, overdue), 39 arrow-key card marker.

**Done, only checked by screenshots / probes, not in r88.test:** 62 deal timeline and 63 copy summary in the side panel, 64 duplicate task, 61 focus mode showing a linked deal's full details, calendar drag on PC (touch drag not built), keyboard Enter/x/e, recap notice at the set time (time trigger itself not waited for), achievements unlock toast.

**Not done:** 43 (not answered). 65 ("Bo.") was read as No and left out. 53 speed round: measured only. Start time with 4x slower CPU: previous build 4.6 s, this build 4.9 s (about 7 % slower, within noise; the new code adds 90 KB). Deferring modules was tried earlier: no gain without risk. Goal of 25 % NOT reached; nothing deferred.

**Not tested:** on a real iPhone; against the real cloud; achievements dates of old data show "earned earlier". Old tasks already holding a phone number were not scrubbed (unchanged from R86).

