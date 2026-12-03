# FEATURES V139 — the won-deals count, and the task queue

Round 139. Two fixes. Nothing is removed; the Won Deals page itself is not touched.

---

# Part A — the won-deals count disagrees with itself

## What is wrong

The app has **two different definitions of "won"** and shows both without saying which is which.

**Definition 1 — a row in the Won Deals tracker.** `hubLib.won()` reads `dealsTracker_v1` and returns every row that has a deal name. The Dashboard ("Won this month", "Won, last 7 days", the win rates) and Analytics (the `won` source in the report builder) both use it, through `hubLost.entries().won`.

**Definition 2 — a deal whose stage is Closed Won All.** `hubDeals.deals()` gives every deal its current stage. The Deals board, the stage rings and the MRR tile count this way.

They were close enough to look the same while every win went through a Day End task. They are not the same any more:

- A deal set to Closed Won All **on the Deals board** uses `hubDeals.appStage` (R103) and writes no Day End entry while "Also write to Day End" is off — which it is by default. No tracker row, so definition 1 never sees it.
- An entry marked `aw:1` ("already in Closed Won All", R111) deliberately never enters the tracker, by design.
- **R138 made the gap much wider, and that is on me.** Filling 166 missing stages from HubSpot used `hubDeals.appStage`, and a large number of those were Closed Won All. Every one of them moved definition 2 up and left definition 1 where it was. That is almost certainly why the number looks wrong *now*.

A third, smaller thing: the win rate divides a **per-deal** won count by a **per-entry** lost count (`hubLost.entries().list` is one row per Day End entry, so one deal lost over two entries counts twice). That is audit finding 2 from R83, still open.

## The fix

**A1 — one function, one meaning.** New `hubLib.wonDeals(from, to)`: one entry per **customer**, built from both sources and deduped:

1. every tracker row from `hubLib.won()`, keyed by the deal key;
2. plus every deal whose current stage is Closed Won All that has **no** tracker row, marked `stageOnly: true`;
3. merge chains resolved the way `deals()` resolves them (R124), so two rows merged into one customer count once.

`hubLib.won()` is **left exactly as it is** — the Won Deals page, the renewals and the money columns all read rows, and rows are right for them.

**A2 — the Dashboard and Analytics use it.** "Won this month", "Won, last 7 days", the win rates and the `won` source in the report builder switch to `wonDeals`. The drill-down list each tile opens shows the same entries, with a **"stage only"** chip on the ones that have no Won Deals row.

**A3 — the number explains itself.** The Won tiles get a tooltip: *"42 won · 31 from Won Deals · 11 stage only (no Won Deals row)"*. If the two ever drift again it is visible instead of mysterious.

**A4 — lost counted per deal too.** The win rate now divides deals by deals. The Lost Deals page keeps its own per-entry list; only the rate changes.

**Honest note:** this makes the Dashboard and Analytics agree with the **Deals board**, which is the bigger number. If you would rather they kept matching the **Won Deals page** instead, that is one switch and I will flip it — say which number you consider correct.

---

# Part B — bugs in the task queue

Five real faults, found by re-reading the R136 code I wrote.

**B1 — the deal's own history is missing from the record panel.** The R136 md promised "the last few Day End entries for that deal" in the queue's left panel. **It was never built**, and the Status section did not admit it. The panel shows the deal name, stage, due, type and priority only — so working a call in the queue you cannot see what was said last time, which is the whole point of HubSpot's version. Fixed: the panel now lists the deal's last five entries (what kind, when, the text), newest first, and the last contacted line from R138.

**B2 — notes typed in the queue can be lost.** The note box only saves when you move to the next task or leave. Close the tab, lock the phone, or let the app reload mid-task and what you typed is gone. The md said it "saves on blur"; there was no blur handler. Fixed: it saves on blur and 800 ms after you stop typing.

**B3 — outcome chip bars can stack.** `askOutcome` never checks whether a bar is already open, so completing two tasks quickly leaves two bars on top of each other and the first one's pick can land on the wrong task. Fixed: an open bar is closed before a new one opens.

**B4 — the queue cannot be started from the Done tab.** `shownIds()` filters out completed cards, so on the Done tab the button reads "Start 0 tasks" and does nothing. Fixed: the button counts what is actually on screen, and a run of completed tasks is allowed (useful for adding outcomes after the fact).

**B5 — on the phone the record panel pushes the task off the screen.** The md said it would fold into a collapsible strip; it does not — it sits above the task at full height. Fixed: on a phone the panel is a collapsible strip, closed by default, with the deal name and the last-contacted line showing on the closed strip.

---

## Files

Changed (fixes only):
- `source/src/hub/script-11a-lib.js` — `wonDeals` added beside `won`; `won` unchanged.
- `source/src/hub/script-17-dashboard.js` — won and win-rate use `wonDeals`; tooltips.
- `source/src/hub/script-20-dash-builder.js` — the `won` source uses `wonDeals`.
- `source/src/hub/script-100-r136-tasks.js` — B1–B5.
- `source/src/hub/style-45-r136.css` — the history list and the phone strip.

New:
- `source/tests/node/r139.test.cjs`.

---

## Test (`r139.test.cjs`)

1. `wonDeals` counts a tracker row and a stage-only deal once each.
2. A deal with both a tracker row and the Closed Won All stage counts **once**.
3. Two tracker rows merged into one customer count once.
4. `stageOnly` is set only on the deals with no tracker row.
5. `hubLib.won()` still returns exactly what it returned before (the page is untouched).
6. A date range filters `wonDeals`.
7. B1: the queue record panel lists the deal's recent entries.
8. B2: typing in the note box and blurring saves it without moving on.
9. B3: completing two tasks quickly leaves only one outcome bar.
10. B4: the Done tab offers a non-zero "Start n tasks".
11. B5: at 390px the record panel is a collapsible strip and the task is visible without scrolling.
12. No page errors.

---

## Status

### Measured on your real data (live app, 4 Dec 2026)

| | |
|---|---|
| Won Deals page / tracker rows | **46** (46 different customers, no duplicates) |
| Deals at stage Closed Won All | **93** |
| of those, with **no** Won Deals row | **47** |

46 + 47 = 93. So the Dashboard and Analytics were showing **46** while the Deals board showed **93**. That is the number you saw as wrong, and it is a real gap, not a rounding or a date bug.

**My share of it:** before R138 the stage count was 73, so 27 were stage-only. R138's HubSpot fill added 20 more. I made an existing gap about 75% wider, and the Status for R138 did not warn that it would.

### Done and tested — `r139.test.cjs`, 21 checks, all pass

Part A: `wonDeals` counts one entry per customer (a row + the stage counts once, two rows for one customer count once, stage-only deals are included and marked); `hubLib.won()` is byte-for-byte what it was; date ranges work; `lostDeals` dedupes; the Dashboard carries a split it can report.
Part B: B1 the record panel lists the deal's last five entries labelled by kind, with the last-contacted line; B2 the note box saves on blur and 800 ms after typing stops; B3 only one outcome bar can be open; B4 the Done tab offers a real count (script-06's own segment now follows the tab); B5 on a phone the record panel is a closed strip, the task is on screen without scrolling, and tapping the strip opens the record.

Regression run, all pass: `r138`, `r137`, `r136`, `r135`, `r122`, `r100`, `check`.

### The decision you still own

**After this change the Dashboard and Analytics will read 93, not 46.** I picked the deals-based number because it matches the Deals board and because a deal won on the board is genuinely won. If you would rather those two kept matching the **Won Deals page** (46), it is one line — say so and I will flip it. The tooltip shows the split either way.

### Not done / not verified
- The **Won Deals page itself is untouched** and still lists 46 rows. It is a log of rows and that is right for it, but it does mean the page and the Dashboard will now show different numbers on purpose, explained by the tooltip.
- The 47 stage-only deals have **no plan, billing or price**, so they add nothing to MRR or the revenue reports — only to the counts and the win rate.
- `stageOnly` deals take their date from the stage change time (`placeOf().ts`), which for the 20 that R138 filled is **4 Dec 2026**, not the day they were really won. So "Won this month" will be inflated this month and the earlier months will be short. Fixing that needs the real close dates from HubSpot — a separate job, say the word.
- **Not tested on a real iPhone.** B5 was checked at 390px in the test browser only.
- **Not tested against the real cloud.**
- `r83.test.cjs` fails its reminder check and then crashes. It fails identically on `main` before this round — pre-existing, left alone.
- `graphify update .` not run — CLI not installed, installs blocked.

**Deployed:** merged to `main` and pushed.
