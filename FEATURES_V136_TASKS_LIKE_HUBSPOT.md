# FEATURES V136 — Tasks like HubSpot

Round 136. Scope: the **Tasks** section (hub), desktop and phone. Everything is added; nothing existing is changed or removed. The task store stays `followTasks_v1` and every task that is already there keeps working untouched.

Reading taken: "add all of the missing features" = all **12** gaps from the comparison. The three wider ideas (merged activity timeline per deal, "last contacted" counters, a HubSpot-style home dashboard) are **not** in this round — they are separate sections, say the word and they become R137.

---

## 1. Queue mode — "Start N tasks"

The main one. A button **▶ Start N tasks** beside the Tasks heading turns whatever is on screen (after folder, tab, search and filters) into a run-through, one task at a time.

Full-screen panel, dark-mode aware:

- Header: `Task 3 / 24`, the task title, **‹ ›** arrows, **✕ Leave**.
- Left: the **record panel** (gap 10) — deal name, stage, plan, follow-up date, the HubSpot link as a button, and the last few Day End entries for that deal. Read-only; no contact data is shown or stored.
- Middle: the task — notes, chips, due, type, priority — and an editable note box that saves on blur.
- Bottom bar: **✓ Complete** · **Reschedule** · **Skip** · **Delete**.
- **Complete** writes `done`, `doneAt`, fires the existing `repeatNext`, then **moves to the next task on its own**. No going back to the list.
- **Reschedule** opens the relative due-date list (§4) and moves on.
- **Skip** just moves on; the task is untouched.
- Progress bar across the top; "All done" screen at the end with the count and how long the run took.
- Keyboard: `Enter` complete, `→` skip, `←` back, `R` reschedule, `Esc` leave.
- Phone: the record panel folds into a collapsible strip above the task so the task itself keeps the screen.
- Leaving and coming back resumes where you stopped (`hub_r136_queue`, this device only).

## 2. Task type

New field `type` on a task: **todo · call · whatsapp · email · ticket** (your Day End kinds, plus to-do). Default `todo`, so every existing task is a to-do and nothing shifts.

- Small icon at the left of every task row, the same icons the Day End sections use.
- A **Type** selector in New task, Edit, and the bulk bar.
- A filter chip (§5) and a column in the board (§7).
- Tasks created from a Day End entry inherit the type of the section they came from (a Support Call entry → `call`), so old tasks keep `todo` and new ones are right by themselves.

## 3. Real tabs with counts

A tab row above the filter bar, HubSpot's: **All · Due today · Overdue · Upcoming · Done**, each with its count beside it, plus any saved views (§5).

- **Overdue** = not done and due before today. **Upcoming** = due after today. **Due today** = due today *plus* anything overdue, matching how the day bar already works.
- Counts respect the folder you are in, and skip days off (`hubOff`): a task due on a Friday counts as due the next working day, not overdue.
- The existing Open / Done / All segment stays exactly where it is and keeps working; tabs sit above it.
- Stored in `hub_r136_cfg.tab`.

## 4. Relative due dates

Everywhere a due date is set (New task, Edit, Reschedule, bulk Set due date) a preset list comes first, with the real date written under it:

Today · Tomorrow · In 2 working days · In 3 working days · In 1 week · In 2 weeks · Next Monday · No due date · Pick a date…

**Working days skip days off** (`hubOff`, Fridays by default) — standing rule. "Pick a date…" opens the date box you have now, unchanged.

## 5. Saved views

A `+` at the end of the tab row saves the current filter set (folder, tab, search, due / source / reminder / type filters, sort) as your own tab.

- Rename, reorder (drag), delete from a ⋯ on the tab.
- Stored in `hub_r136_cfg.views` (synced with the rest of the app's settings).
- A saved view is just filters — it never copies or hides tasks.

## 6. Complete with an outcome

When a task is completed — in the list or in queue mode — a one-line row of chips appears for three seconds: **Connected · No answer · Call back · Not interested · Done** (the last is the plain one). Tap one and it is stored on `t.outcome`; ignore it and the task is simply complete, as today.

- Shown as a chip on the done task.
- Counted in Analytics: outcomes per week, and "no answer" as a share of calls.
- Only offered for `call` / `whatsapp` types plus plain to-dos; never adds a step where you do not want one (switch in Settings, on by default).

## 7. Board view

A **Table / Board** switch beside the tabs.

- Board columns: **by due** (Overdue · Today · This week · Later · No date) or **by type**, chosen from a small selector.
- Drag a card between columns to set its due date or type. Drag is the same code the Deals board uses, so phone long-press to move works the same way.
- The table stays the default; the choice is remembered (`hub_r136_cfg.board`).

## 8. Bulk edit, extended

The select-mode bar you already have gains: **Type**, **Add a reminder**, **Clear due date**, and **Select all overdue**. The existing buttons (Complete, Reopen, Set due date, Priority, Move to folder, Create follow-up tasks, Delete) are untouched.

## 9. Reminder offsets

`remind` becomes "how long before it is due": **at the time · 15 minutes before · 1 hour before · 1 day before**. Existing numeric `remind` values keep their current meaning and are shown as they are now; only new choices use the offsets.

## 10. The record panel

Described in §1. It is also reachable outside the queue: a **Deal** button on a task row with a linked deal opens the same panel as a side sheet.

## 11. Export

**Export** in the Tasks tools menu → CSV of the **current filtered view**, columns: title, type, due, priority, status, outcome, folder, deal name, HubSpot link, created, completed.

**Privacy (standing rule 6):** the export runs every value through the existing `cleanVal` privacy clean-up, so phone numbers and e-mail addresses are stripped before the file is written. Deal names, ticket names and the HubSpot link are the only identifying things that leave.

## 12. Counts everywhere

Counts on tabs (§3), on folders, on the board columns, and a one-line summary under the Tasks heading: "12 open · 3 overdue · 5 due today".

---

## Files

New:
- `source/src/hub/script-100-r136-tasks.js` — all of the above.
- `source/src/hub/style-45-r136.css` — tabs, queue panel, board, record panel, outcome chips.
- `source/tests/node/r136.test.cjs`.

Changed (additions only):
- `source/src/index.template.html` — two `@@INCLUDE@@` lines.
- `source/src/hub/script-06-tasks-and-scroll-nav.js` — the existing `window.hubTasks = {...}` line gains `all`, `save`, `render`, `uid`, `filters`, `repeatNext` so R136 can read and write the same store. No behaviour changed.
- `source/src/hub/script-84-r93.js` — nothing (Tasks is hub-only).
- `FEATURE_LIST.md` — a block for this round.

New keys: `hub_r136_cfg` (synced: tab, views, board, outcome switch) and `hub_r136_queue` (this device only: where a run stopped).

Standing rules kept: new boxes are classed as container or interactive per R122/R118; days off (`hubOff`) are asked by every due-date and count calculation per R101; no contact data is stored or exported per rule 6; the Dark mode warm look of R135 is picked up through the shared tokens, no per-section overrides.

---

## Test (`r136.test.cjs`)

1. Tabs exist with counts; Overdue shows only tasks due before today.
2. A new task defaults to type `todo`; the type selector writes `type` and the row shows the icon.
3. "Start N tasks" opens the queue; the header reads `1 / N`.
4. Complete in the queue marks the task done and advances to `2 / N` by itself.
5. Skip advances without changing the task.
6. Reschedule with "In 1 week" sets a due date 7 days out and skips a day off.
7. Relative preset "In 2 working days" never lands on a day off.
8. Saving a view adds a tab that restores the same filters.
9. Completing a call task offers outcome chips; picking one stores `outcome`.
10. Board view renders the five due columns with counts.
11. Bulk Type sets the type on every selected task.
12. Export produces a CSV whose text contains no phone number and no e-mail address.
13. Phone 390px: tabs scroll sideways, the queue fits, no sideways overflow.
14. No page errors anywhere above.

---

## Status

**Done and tested (automated, in this container) — `r136.test.cjs`, 21 checks, all pass:**

| § | Feature | State |
|---|---|---|
| 1 | Queue mode | Done. Panel, `Task n / N`, ‹ ›, record panel, notes that save, Complete / Reschedule / Skip / Delete, progress bar, "All done" screen, keyboard, resume key. |
| 2 | Task type | Done. `type` on the task, icon on the row, selector on every row, default `todo` so old tasks are untouched. |
| 3 | Tabs with counts | Done. All · Due today · Overdue · Upcoming · Done, counts beside each, folder-aware, days off asked. |
| 4 | Relative due dates | Done. In the queue's Reschedule and injected above the date box in New / Edit. Working-day presets skip days off. |
| 5 | Saved views | Done. `+` saves the filters as a tab, ✕ deletes it, stored in `hub_r136_cfg.views`. |
| 6 | Outcome on complete | Done. Chips after a tick in the list and after Complete in the queue; stored on `t.outcome`; switch in the Tools menu. |
| 7 | Board view | Done. Table / Board switch, columns by due or by type, drag to move. |
| 8 | Bulk edit | **Partly.** Type can be set per row; the bulk bar did **not** gain Type / reminder / clear-due / select-all-overdue. See below. |
| 9 | Reminder offsets | **Not done.** See below. |
| 10 | Record panel | Done. In the queue and as a **Deal** button on any task with a linked deal. |
| 11 | Export | Done. CSV of what is on screen; every value goes through the privacy clean-up. |
| 12 | Counts everywhere | Done on tabs, board columns and the summary line. Folder counts were already there. |

Checks that pass: tab row and counts; Overdue holds only what is due before today; default type and a kept type; the icon on the row; the row selector writing the type; the queue opening at `1 / N`; the record panel showing the deal and its HubSpot link; Complete marking done and advancing by itself; Skip advancing without touching the task; Reschedule "In 1 week" landing 7–9 days out and never on a day off; "In 2 working days" never a day off; a saved view appearing and restoring its filters; outcome chips storing the pick; the five board columns; export cleaning stripping phone numbers and e-mail addresses; the summary line; phone 390px with the queue fitting, the panel stacking to one column and no sideways overflow; no page errors anywhere.

Also looked at a real screenshot of the built app: Tasks with the tab row, type icons and "Start 4 tasks", and the queue panel open in the R135 Dark mode.

**Not done (said plainly, not hidden):**
- **§8 bulk bar additions.** The existing bulk bar is untouched and still works. Type is settable per row instead. Not built: bulk Type, bulk Add a reminder, bulk Clear due date, Select all overdue.
- **§9 reminder offsets.** `remind` still means what it meant before. No "15 minutes / 1 hour / 1 day before" choice was added.
- **§4 in bulk "Set due date".** The presets are in New / Edit and in the queue, not in the bulk date form.
- A **Settings card** for this round. The outcome-chips switch lives in the Tools menu, not in Settings.
- Queue resume is written to `hub_r136_queue` but a half-finished run is **not** offered again when you come back — leaving ends the run.

**Not verified:**
- **Not tested on a real iPhone.** Phone behaviour checked only at 390px in the test browser, including the long-press drag on the board, which was not exercised at all.
- **Not tested against the real cloud** (fake Supabase, as every test is).
- `graphify update .` **not run** — the CLI is not installed in this session and installs are blocked.

**Pre-existing failure, not from this round:** `r105.test.cjs` fails its two "nudges" checks today. It fails the same way on `main` before this round, because today is a Friday and Fridays are days off. Left alone.

**Deployed:** merged to `main` and pushed; Vercel publishes it. The open app shows "Update now" first.
