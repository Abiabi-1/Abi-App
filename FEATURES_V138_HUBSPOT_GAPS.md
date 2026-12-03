# FEATURES V138 — five things HubSpot has that the app does not

Round 138. Everything is added; nothing existing is changed or removed.

## What I checked first

I went through HubSpot's whole navigation (CRM, Sales, Service, Automation, Reporting) and a live deal record, then checked each idea against the app's own source before proposing it. **Dropped because the app already has them:**

- Activity timeline on a record with type filters, search, month grouping, "Upcoming" group, collapse all — `script-30-record.js` already does all of this.
- Logging a note or a task from a record, quick-log buttons, templates — already there.
- Associations (deals ↔ tickets ↔ contacts) — already there.
- Weighted forecast with per-stage percentages and a revenue goal — `script-37-sales.js` already has it.
- Lost reason, days in stage, targets, calendar, duplicate finder, bulk edit, saved task views — all already there.

**Dropped because they do not fit the work:** meetings scheduler (no outside booking), documents tracking, shared inbox, products/orders/quotes (plans and prices already cover it), forecast submissions, deal owners (single user).

What is left is the five below.

---

## 1. Last contacted, and how many times

HubSpot puts **Last Contacted** and **Number of times contacted** at the top of every deal, and they drive the whole follow-up habit: you sort by "not contacted longest" and work down. The app has "Last activity", which is not the same thing — a stage change or a note counts as activity, but nobody was spoken to.

- `contactOf(deal)` counts only real contact: Day End entries of kind **call**, **WhatsApp** or **ticket** (notes, stage changes and plan edits never count).
- Two new rows on the deal record: **Last contacted** ("12 days ago · Tue 25 Nov") and **Times contacted** (a number).
- A **"12d"** chip on every deal card and list row, in the amber tint once it passes the cold threshold (§5).
- Sortable in the Deals table: **Longest without contact** added to the order menu.

## 2. Closed Won reason

The app asks for a **Lost reason** but nothing when a deal is won, so there is no record of *why* anything worked. HubSpot keeps both.

- When a deal's stage becomes **Closed Won All**, a one-line chip row appears, the same shape as the R136 outcome chips: **Price · Features · Support · Referral · Timing · Other**. Tap one, or ignore it and nothing is stored.
- Shown on the record and on the deal card, stored in `hub_r138_won`.
- Counted in Analytics beside the lost reasons, so won and lost reasons sit side by side.
- Never asked twice for the same deal, and never on a day off.

## 3. Saved segments for Deals

R136 gave Tasks saved views. Deals has filters but nothing to save, so the same filter set gets rebuilt by hand every day.

- A `+` at the end of the Deals filter row saves the current filters (stage, pipeline, search, order, cold-only) as a named tab.
- Rename, delete, reorder; stored in `hub_r138_cfg.segments` (synced).
- A segment is only filters — it never copies, hides or changes a deal.

## 4. Follow-up cadences (what HubSpot calls sequences)

The real gap. Today a follow-up is one task at a time, remembered by hand. HubSpot lets you start a **sequence** on a deal and it lays out the whole follow-up for you.

- A **cadence** is a named list of steps: `day 0 · call`, `day 3 · WhatsApp`, `day 7 · call`, `day 14 · last try`. Each step has a day offset, a task type (the R136 types) and a title.
- Three cadences ship, editable, and new ones can be added in Settings:
  - **New signup** — day 0 call · day 2 WhatsApp · day 5 call · day 10 last try
  - **Demo follow-up** — day 1 WhatsApp · day 4 call · day 9 call
  - **Going live check-in** — day 3 call · day 14 call · day 30 call
- **Start cadence** on the deal record. It creates one task per step, due at the offset in **working days** (days off skipped, standing rule R101), each already carrying the deal name, the HubSpot link and the right type.
- The deal record shows the cadence with its steps ticked off as the tasks are completed, and a **Stop cadence** button that deletes the steps still open (never the ones already done).
- Completing the last step marks the cadence finished. Starting a new one on the same deal replaces the old run, after asking.
- Stored in `hub_r138_runs`, keyed by deal key.

## 5. Going cold

HubSpot calls this deal rotting: a deal sitting in a stage with nobody touching it. The app has days-in-stage but no alert.

- A deal is **going cold** when it is open (not Won, Lost or Churn) and has had no contact (§1) for more than the threshold for its stage. Defaults: Lead 7 days · Interested 7 · Demo Completed 5 · Going Live 10 · No response 14 · Waiting on Contact 5 · Overdue 3. All editable in Settings.
- A **Going cold (n)** chip beside the Deals header that filters to them.
- They are listed in the existing **Do next** panel, under the nudges already there.
- Days off never count toward the age.

---

## Files

New:
- `source/src/hub/script-102-r138.js` — all five.
- `source/src/hub/style-46-r138.css`.
- `source/tests/node/r138.test.cjs`.

Changed (additions only):
- `source/src/index.template.html` — two `@@INCLUDE@@` lines.
- `FEATURE_LIST.md`.

New keys: `hub_r138_cfg` (synced: segments, cold thresholds, cadence definitions), `hub_r138_won` (synced: won reasons), `hub_r138_runs` (synced: cadence runs).

Standing rules kept: days off asked by every date and age calculation (R101); no phone numbers, e-mails or contact data stored or shown — deal names, ticket names and the HubSpot link only (rule 6); boxes classed container or interactive (R118/R122); tokens only, so the glow look and the R135 Dark mode both follow without a per-section override (rule 10).

---

## Test (`r138.test.cjs`)

1. Last contacted counts calls, WhatsApp and tickets, and ignores notes and stage changes.
2. Times contacted matches that count.
3. The chip shows on a deal card and turns cold past the threshold.
4. "Longest without contact" sorts the Deals table.
5. A deal moving to Closed Won All offers the won-reason chips; picking one stores it; it is not asked twice.
6. A saved segment appears as a tab and restores its filters.
7. Starting a cadence creates one task per step with the right type and the deal name.
8. Cadence due dates skip days off.
9. Completing a task ticks that step on the record.
10. Stop cadence removes the open steps and leaves the completed ones.
11. Going cold picks exactly the open deals past their stage threshold, and never a Won / Lost / Churn deal.
12. Phone 390px: nothing overflows sideways.
13. No page errors anywhere.

---

## Status

**Done and tested (automated, in this container) — `r138.test.cjs`, 25 checks, all pass.**

| § | Feature | State |
|---|---|---|
| 1 | Last contacted / times contacted | Done. Counts calls, WhatsApp and tickets only — notes and stage changes never count. Two rows on the deal record, a day chip on deal cards, days off never counted. |
| 2 | Closed Won reason | Done. Chips when a deal becomes Closed Won All, stored in `hub_r138_won`, shown on the record, never asked twice, switch in Settings. |
| 3 | Saved segments for Deals | Done. `+` saves the current filters as a tab, ✕ deletes, clicking restores them. |
| 4 | Follow-up cadences | Done. Three cadences ship; Start creates one typed task per step with the deal name and HubSpot link, due in working days with days off skipped; the record shows the steps ticking off; Stop removes only the open ones. |
| 5 | Going cold | Done. Per-stage thresholds (editable in Settings), a **Going cold (n)** filter chip on Deals, closed deals never cold. |

Checks that pass: contact counting and what it ignores; last-contacted date; never-contacted reads 0; going cold picks the right deals; Won / Churn deals never cold; the per-stage threshold is used and respects a change; the won chips appear, store and are not asked twice; a cadence creates one task per step with the right type, deal name and link; due dates never land on a day off and are spread in order; completing a task ticks the step; Stop removes the three open steps and keeps the completed one; the run clears; three cadences ship; a segment stores, lists and restores; the Settings card holds all three groups; phone 390px with no sideways overflow; no page errors.

Regression run, all pass: `r137`, `r136`, `r135`, `r122`, `check`, `sync2`.

**Not done / limits, said plainly:**
- **The Going cold chip and the contact chips on deal cards are matched by the card's visible deal name.** If a card shows a shortened or decorated name, no chip appears on it. The counts, the filter and the record page do not depend on that and are always right.
- **Analytics does not yet show won reasons beside lost reasons.** They are stored and shown on the record; the Analytics panel was not touched this round.
- **Cadences cannot be edited in the app yet.** The three that ship are listed in Settings read-only; changing them means editing `hub_r138_cfg.cadences`. Adding an editor is a small follow-up.
- **Going cold does not appear in the Do next panel.** The md said it would; it is only the chip and filter on Deals.
- **"Longest without contact" was not added to the Deals order menu.** The chip shows the number on each card, but you cannot sort by it yet.
- The deal-card chip refresh runs on a timer and on the app's own re-renders; a card drawn in a way the observer misses may need a section switch to show its chip.

**Not verified:**
- **Not tested on a real iPhone.**
- **Not tested against the real cloud** — the harness uses the fake Supabase, as every test does.
- The record-page integration (`paintRecord`) is tested through the functions it uses, **not** by opening a real deal record in the test and reading the rendered card.
- `graphify update .` not run — the CLI is not installed and installs are blocked.

**Pre-existing failure, not from this round:** `r105`'s two "nudges" checks fail today; they fail identically on `main` before this round, because today is a Friday and Fridays are days off.

**Deployed:** merged to `main` and pushed; Vercel publishes it. The open app shows "Update now" first.
