# Day End Report + Deals Tracker → HubSpot-style CRM
### Feature list, fixes, and build plan

---

## 0. Ground rules (apply to every phase)

1. **Do not change anything that already exists.** Layout, colors, wording, buttons, report formats, export formats, copy formats, shortcuts and behavior stay exactly as they are today.
2. **Do not remove anything that already exists.** Nothing is deleted, hidden, merged away or replaced. Renames are the only exception, and only the ones requested below (Customers → Contacts, with Deals as the main record).
3. **Only add features and fix issues.** Every change is either a new capability or a fix for a listed issue.
4. **Existing data must survive.** All saved Day End days, deals, customers, tasks, notes, reminders and Smart text data must load unchanged. Any new fields are additive.
5. **Prove it, don't claim it.** After each phase, run a parity check: the same saved data must produce the same Final Report text, Deals report, Excel exports, Monthly/Yearly reports and Copy output as the current file.
6. Keep the original file untouched as a backup. All work happens on a copy.

---

## 1. Recommendation: app first, or add features to the HTML?

**Short answer: yes, turn it into a proper app first, but as a lossless conversion (no visible changes), and add the cloud part after that.** Don't do the cloud move and the new features in the same step.

### Why the single HTML file is the wrong place for this
- **Size.** The file is about 685 KB (roughly 8,100 lines). It is too big to read in one go, so every change means searching for the right spot, editing, and re-checking. That is where the usage goes.
- **Nested pages.** The Day End Report and Deals Tracker are stored as escaped text inside `iframe srcdoc` attributes. Every edit there needs special handling, which makes changes slower and easier to get wrong.
- **Risk to the "don't change anything" rule.** In one file, a small edit can touch something unrelated. In separate files, a change to Tickets can't affect the Day End Report.
- **HubSpot scope.** Tickets, multiple pipelines, associations between contacts, deals and tickets, saved views and reports would add several thousand lines to an already overloaded file.
- **Storage limits.** Everything lives in the browser's `localStorage`: one browser, one device, roughly 5 MB, and it is lost if browser data is cleared. Tickets with history and notes will grow this a lot.
- **File mode quirks.** Opened as a plain file, some browsers block storage (the page already shows a warning for this).

### Recommended order
| Phase | What | Visible change? |
|---|---|---|
| **A. Safety net** | Full backup export of all current data, snapshot of the current file, and automated parity tests (report text and exports compared before/after) | None |
| **B. Lossless conversion** | Split into a multi-file project (hub, Day End, Deals, Contacts, Tasks as separate modules). Same look, same data keys, same outputs. Installable as a PWA (works like an app on phone and desktop, works offline) | None |
| **C. Fix + core features** | Task-note merge fix, Contacts/Deals rename and Deals-as-main, Tickets, pipelines | Yes (the requested ones only) |
| **D. Cloud sync** | Login, database, multi-device sync, automatic backups. Local-first, so it still works offline | Adds a login and sync status only |
| **E. Reports and extras** | Dashboards, templates, automation, etc. (section 7) | Additive |

### Status
- **Phase A: done.** Original file kept untouched with its SHA-256, fixed test data, and golden outputs (day report, monthly/yearly/all-days reports, plan breakdown, Contacts list, Tasks) captured from the original.
- **Phase B: done.** The app is split into 28 small source files plus a build script. Rebuilding gives back **your current file byte for byte** (same SHA-256), and the browser parity check passes. The check was also confirmed to fail when a report title is altered.
- **Phase C-0: done.** Backup and Restore buttons in the top bar (section 8, Data management).
- **Phase C-1: done.** "Deals Tracker" renamed to **Won Deals** (visible labels only), and Day End task notes now show on Contacts (section 3).
- **Next:** Phase C-2, Lost Deals (section 5b).

### Cheaper alternative (not recommended for the full scope)
Keep the one file and add the new features as extra script blocks loaded alongside, which is how the recent polish and copy-button additions were done. That is fine for the task-note fix and the rename alone. For Tickets and pipelines it gets expensive and fragile quickly.

### Cloud notes
- Customer phone numbers and emails would be stored online, so the cloud database must require login and must never sit behind a public link.
- Suggested stack: **Supabase** (Postgres, which fits contacts ↔ deals ↔ tickets relationships, plus login and live sync) or **Firebase**. The current code already isolates data access so it can move to Firebase later. Either works; decision needed (section 9).
- I can build and test the project here. Creating the cloud account, project and hosting needs your own accounts, so you would do the sign-up steps and I would give exact instructions.

---

## 2. Current state (do not change; for reference)

**Hub / top bar:** Day End Report, Deals Tracker (with count badge), Customers, Tasks (with count badge), Smart text button, theme-synced light/dark, sliding tab pill and crossfade section switching, scroll-to-top/bottom shortcut.

**Day End Report:** hourly blocks with Tasks Completed, Support Calls, Whatsapp Inquiries, Tickets Attended, Other. Task entries hold number, deal, notes, stage, plan, billing, price (USD/MVR), registers, extra numbers with per-number notes, additional notes, WhatsApp/Email marks, Follow-up button. Quick Add panel, day/month/year views, Final Report, Copy, Download Report/HTML, Export day/all days (Excel), Import file, Paste report, Save App HTML, Reset, Edit.

**Deals Tracker:** deals are the Closed Won tasks, kept in sync with Day End. Add/edit deals, extra numbers with notes (Copy notes), Plan Breakdown by day/month/year/all time, Final Report, Monthly and Yearly reports, exports/imports, Quick Add.

**Customers:** contacts built automatically from deals and Day End tasks (one number + deal name pair), list and pipeline views, filters, duplicates review, import from deals, notes, activities, tasks, export, WhatsApp/Email marks.

**Tasks:** follow-ups, auto deal-stage tasks, "No response" folder, reminders and notifications, search, Open/Done/All.

---

## 3. Fix: task notes are not merged into Customers (becomes Contacts)

### What is wrong today
When Day End tasks are synced into customers, only the **number, extra numbers, email, deal name and time** are carried over. The task's **notes** are not. The customer profile only shows a deal's notes under its Deals tab, and only for Closed Won deals. So a task like "No response, will call tomorrow" or "Demo done, waiting on owner" never appears on the customer, even though it is the most useful context.

Also, only Closed Won tasks get a stable id. Other tasks are identified only by day, hour slot and position, which is not safe to link to if entries are later deleted or reordered.

### Required behavior
**Done (Phase C-1).** Implemented as below, with one design change: notes are read live from the Day End data instead of being copied, so nothing is stored twice and no ids are needed.

- Every Day End task, at any stage, appears on its contact's **timeline** as a "Day End task" entry showing: date and hour, stage, the full note text, per-number notes ("Number - Note" lines), additional notes, and plan/price when Closed Won.
- The contact's **Notes** tab gets a separate group, "From Day End tasks", shown read-only and clearly marked. Hand-written notes stay separate and are never touched.
- The contact gets a **Latest note** field (the newest task note) shown on the list, board cards and overview.
- Editing or deleting a task in Day End updates or removes its linked entry automatically. Nothing the user typed by hand is ever overwritten.
- Search on Contacts also searches these notes.
- No stored copies and no new ids. Reports, exports and copy text are unchanged (checked by the parity tests).

### Acceptance tests
1. Add a "No response" task with a note and extra numbers with notes: the note shows on the contact timeline and Notes tab.
2. Edit the note in Day End: the contact entry updates. Delete the task: the entry disappears.
3. A hand-written contact note stays exactly as typed after multiple syncs.
4. Existing saved data loads and its old tasks appear on contacts too.
5. Final Report, Deals report and all exports are byte-for-byte identical to before.

---

## 4. Data model (HubSpot-style, relational)

Three main records plus associations. Any record can be associated with any number of the others.

| Record | Role | Key fields |
|---|---|---|
| **Deal** (main record) | The center of the system. Today's Closed Won deals plus every other stage | Name, pipeline, stage, plan, billing, price USD/MVR, registers, owner, source, created, close date, notes, next follow-up |
| **Contact** | A person or business number linked to deals and tickets (today's "Customers") | Name, company, phones (primary first), emails, owner, type, tags, source, address, WhatsApp/Email marks, last contacted, latest note |
| **Ticket** | A support case linked to a contact and optionally a deal | Subject, description, pipeline, stage, priority, category, source (call/WhatsApp/email), owner, created, due, last activity, resolution notes |
| **Activity** | Notes, calls, WhatsApp, email, meetings, Day End task entries | Type, date/time, body, outcome, linked records |
| **Task** | Follow-ups and reminders | Title, due date/time, priority, status, reminder, linked records |

Associations: Deal ↔ Contacts, Deal ↔ Tickets, Contact ↔ Tickets, plus every record ↔ Activities and Tasks. The record page of each shows the others in a side panel.

---

## 5. Deals (replaces "Customers" as the main section)

The new pipeline section is named **Deals**. The existing "Deals Tracker" tab is now **Won Deals** and the cancellations tab is **Lost Deals** (see 5b). All Won Deals features stay exactly as they are.

- **Pipeline view (board)** and **List view**, switchable, like today's Customers views.
- **Multiple pipelines.** Add, rename, reorder and remove pipelines.
- **Editable stages** per pipeline: add, rename, reorder, recolor, remove. Removing a stage with deals in it forces a move-to-another-stage choice first. Nothing is lost.
- **Default pipeline matches today's stages** (Interested, Demo Completed, Going Live, Waiting on Contact, Closed Won All, Closed Lost All, No stage, etc.) so nothing changes on day one.
- Drag cards between stages; also a "Move to…" menu (already exists, keep it).
- Board card shows deal name, primary contact, number, plan/price, last activity, next task, ticket count, owner.
- **Deal record page** (three-column like HubSpot): properties on the left, activity timeline in the middle (notes, calls, WhatsApp, emails, Day End task notes, stage changes), associations on the right (contacts, tickets, tasks).
- **Associated contacts** with a "primary contact" flag. Add, create or unlink contacts from the deal page.
- **Associated tickets** shown on the deal with status; create a ticket from the deal.
- Stage history with date and time per change, and "time in stage".
- Totals per stage column (count and value), weighted value optional.
- Won/lost flow: close date, lost reason (dropdown, editable list).
- Filters: stage, owner, plan, billing, price range, created, close date, last contacted, has open tickets, has overdue tasks, tag, source. Save any filter set as a **saved view**.
- Bulk actions: move stage, assign owner, add tag, add task, export, archive.
- Existing features stay: WhatsApp/Email marks, duplicates review, import from deals, Import file, Paste report, Export Excel, Download Report, Copy.

## 5b. Won Deals (rename) and Lost Deals (new)

### Rename
- **Done.** The tab and page heading **Deals Tracker** are now **Won Deals**. Only visible labels changed (tab, page title, heading, the Customers shortcut button and a tooltip).
- Report text, export file names and saved-data keys stay as they are, because "Paste report" and "Import file" read those titles. Old reports and backups keep importing. If you want report titles renamed too, that is a separate, explicit step (see section 10).

### Lost Deals (cancellations), managed the same way as won deals
A new tab, **Lost Deals**, that mirrors Won Deals feature for feature:
- Fed automatically from Day End tasks with the stage **Closed Lost All**, the same way won deals come from "Closed Won All". Entries sync both ways.
- **Churn subsection:** Day End tasks with the stage **Churn** appear in their own subsection inside Lost Deals, with the same tools and reports, so customers who left are kept apart from deals that were never won.
- Add, edit and delete lost deals; extra numbers with notes and Copy notes; additional notes; day navigation and day chips; Quick Add panel.
- Fields: deal name, numbers, email, **cancel reason** (editable dropdown plus free text), plan they were on, billing cycle, **value lost** (USD/MVR), registers, cancel date, notes.
- Breakdown by plan and by reason, for All time / Day / Month / Year.
- Final Report, Monthly and Yearly reports, Copy, Download Report/HTML, Export Excel, Import file, Paste report, in the same format style as the won deals.
- Counts badge on the tab, like the won deals.
- Links to the contact and deal records, and an optional "win-back" task.
- Won vs lost summary: win rate, revenue won vs lost, per month.
- The Deals section (pipeline) shows the same records in its Closed Lost stage, so there is one source of truth.

**Decided:** Lost Deals is fed by **Closed Lost All** only, and **Churn** is a subsection of Lost Deals. No new stage is added and no existing stage changes.

---

## 6. Contacts (renamed from Customers)

- Same list and pipeline views and filters as today, under the name **Contacts**.
- Contact record page: properties, timeline (including merged Day End task notes), associated deals, associated tickets, tasks, notes.
- Multiple phones and emails with a primary one; phone numbers normalized for matching (+960 handling) without changing what the user typed.
- Companies are optional grouping (a business with several contact people).
- Duplicate detection with a merge that keeps all history, deals and tickets.
- Tags, lifecycle status (Active / Inactive / Archived), owner, source.
- Click-to-call (`tel:`) and click-to-WhatsApp (`wa.me`) links on every number.
- Everything existing on Customers stays.

---

## 7. Tickets (new section)

### Views
- **Pipeline (board)** and **List**, switchable, like HubSpot.
- **Multiple ticket pipelines**: add, rename, reorder and remove pipelines (for example Support, Onboarding, Billing).
- Stages are editable per pipeline: add, rename, reorder, recolor, remove (with move-to-stage prompt).

### Default pipeline (your list)
Pending · Today · Waiting on us · Waiting on contact · Closed this month · Closed all

**Decided: automatic.** **Pending, Waiting on us, Waiting on contact** and **Closed all** are real stages a ticket is moved between. **Today** (tickets due or touched today) and **Closed this month** (tickets closed in the current calendar month) fill themselves automatically, so they never go stale and you never drag a ticket into them. They appear as built-in smart columns and smart views, and can be shown or hidden. A ticket can appear in a smart column and in its real stage at the same time.

### Ticket record
- Subject, description, priority (Low/Medium/High/Urgent), category (editable list), source (Call / WhatsApp / Email / Walk-in / Day End), owner.
- Associated contact(s) and optional deal, shown on both sides.
- Created, last activity, due date/time, closed date, time to first response, time to close.
- Timeline with notes, status changes, linked tasks, and replies logged.
- Resolution notes, required (or prompted) when closing.

### Working with tickets
- Filters: pipeline, stage, priority, category, owner, contact, deal, source, created, due, overdue, closed this month.
- Search across subject, description, notes, contact name and number.
- Saved views (for example "My open tickets", "Overdue", "Waiting on contact over 3 days").
- Bulk actions: move stage, assign, set priority, close, export.
- Drag between stages; every move is logged with date and time.
- **Link from Day End:** the existing "Tickets Attended" entries stay exactly as they are; a button on each can create or link a ticket, and ticket activity can write back into the day's report. Nothing is removed from the Day End section.
- Create a ticket from a contact, a deal, a Day End entry, or a task.
- Reminders: ticket moved to "Waiting on contact" can auto-create a follow-up task after N days (configurable).
- Merge duplicate tickets, keeping history.
- Import and export (Excel/CSV), plus a Tickets report you can Copy or Download, in the same style as the other reports.

---

## 8. More HubSpot-style features worth adding

**Everywhere**
- Global search across contacts, deals, tickets, tasks and notes, with keyboard shortcut.
- Saved views, column picker and sortable columns on every list.
- Custom properties (add your own fields to contacts, deals and tickets).
- Activity logging: notes, calls, WhatsApp, email, meetings, with outcome.
- Undo for deletes and bulk actions; a Trash that keeps items 30 days.
- Full change history (who changed what and when) on every record.
- Message templates (WhatsApp and email) with merge fields, opened via `wa.me` / `mailto:`.
- Command palette and keyboard shortcuts.

**Tasks**
- Tasks linked to contacts, deals and tickets, with queues (Today, Overdue, Upcoming).
- Calendar view and recurring tasks.
- Existing reminders and notifications stay.

**Reports and dashboards**
- Deals: won/lost by month, revenue by plan and billing cycle, pipeline value by stage, conversion between stages, average time to close.
- Tickets: open by stage, created vs closed per day, average first response and resolution time, by category and source, SLA breaches.
- Activity: calls, WhatsApp, tickets, tasks per day or hour (builds on the Day End data already collected).
- Existing Final Report, Monthly and Yearly reports stay unchanged.

**Automation (light workflows)**
- Rules such as "when ticket is Waiting on contact for 3 days, create follow-up task".
- Auto-create a ticket when a Day End "Tickets Attended" entry is logged (optional).
- Auto-stage updates already exist for deal stages from task text; keep them.

**Data management**
- One-click full backup and restore (JSON), plus automatic backups.
- Import with column mapping and duplicate handling; export any list.
- Archive and restore, never hard-delete by accident.

---

## 9. App-level requirements (needed once this becomes an app)

- **Login and access control.** At minimum, a password-protected single user. If teammates will use it: roles, owner assignment and per-user views.
- **Cloud sync and backup.** Local-first: works offline, syncs when online, resolves conflicts predictably, with automatic daily backups.
- **Migration of existing data.** One-time, verified import of everything in the current localStorage (days, deals, customers, tasks, notes, reminders, Smart text) with a before/after count check.
- **PWA install.** Installable on phone and desktop, works offline, notifications for reminders.
- **Mobile layout.** Every new screen usable on a phone.
- **Performance.** Lists stay fast with thousands of contacts, deals and tickets.
- **Light/dark theme and the current look** preserved on every new screen, using the same styling as the Deals Tracker and Day End Report.
- **Automated tests.** Parity tests for reports and exports, plus tests for sync, associations and pipelines.
- **Error handling.** Clear message if storage or the network is unavailable, never silent data loss.
- **Privacy.** Customer data only behind login, encrypted in transit, no public links.

---

## 10. Decisions

### Made
1. **App-first:** yes. Phases A, B, C-0 and C-1 are done.
2. **Backend:** **Supabase** (Postgres, login, live sync).
3. **Users:** just you now, built so teammates can be added later. Every table carries a workspace id and an owner id with row-level security from day one, so inviting someone later means adding a row and a sign-in, not rebuilding. Roles and permissions screens are not built until needed.
4. **Names:** the old Deals Tracker is **Won Deals**; new **Lost Deals** tab; the pipeline section is **Deals**; Customers becomes **Contacts**; plus **Tickets**.
5. **Lost Deals source:** **Closed Lost All** only, with **Churn** as a subsection of Lost Deals.
6. **Report titles:** stay as they are for now ("Deals Report" etc.), so old imports keep working.
7. **Ticket smart columns:** automatic (Today, Closed this month).
8. **Ticket categories and priorities:** start with sensible defaults (categories: Billing, Setup, Training, Bug, Hardware, Feature request, Other; priorities: Low, Medium, High, Urgent), and you can add and remove your own.
9. **Attachments and screenshots on tickets:** not needed.

### Still open
None right now.

---

## 11. Build order and acceptance

1. Phase A: snapshot, parity tests, golden outputs. **Done.**
2. Phase B: lossless conversion, identical file and outputs. **Done.**
3. Phase C-0: Backup / Restore button (one-click JSON of all data). **Done.**
4. Phase C-1: rename to Won Deals, and the task-note merge fix (section 3) with its acceptance tests. **Done.**
5. Phase C-2: Lost Deals with the Churn subsection (section 5b).
6. Phase C-3: Contacts rename and Deals as the main record with associations.
7. Phase C-4: pipelines (add/remove/edit) for deals.
8. Phase C-5: Tickets with pipelines, Day End link, reports.
9. Phase D: Supabase login, cloud sync, backups, data migration.
10. Phase E: reports, automation, templates, custom properties.

**After every phase:** nothing existing changed, nothing existing removed, and the parity checks pass (the only allowed differences are the ones you asked for, listed by name). If a check fails, that phase is not finished.


## Phase C-1b — Cloud login + sync (done)
- Supabase email/password sign-in, local-first sync of Day End Report, Won Deals, Contacts, Tasks; installable (PWA); multi-user-ready schema (workspaces + RLS). Needs the Supabase URL + key: paste them with the top-bar **Sync** button (remembered per browser) or put them in `config.js`. See SETUP_CLOUD.md. Tests: tests/test_cloud.py (mock server, two devices). Smart text now syncs too (same phrase = same entry on every device); only the theme stays per-device.


## Phase C-2 / C-3 (part) / C-5 (first version) — done
- **Lost Deals tab** (Closed Lost All) with a **Churn** subsection: day/month/year/all filters, search, cancel reasons (editable list), notes, value lost, add/delete hand-added entries, reason and plan breakdowns, won-vs-lost rate, Copy report, Export Excel (CSV). Read live from Day End, stored in `lostDeals_v1`.
- **Contacts**: the Customers tab and header are now called Contacts (report titles unchanged so old imports still work).
- **Tickets tab**: pipelines (add/rename/delete), editable stages (add/rename/reorder/remove with move prompt, "closed" flag), board + list, automatic Today and Closed this month columns, priorities and categories you can edit, notes timeline with stage history, resolution required to close, search/filters/overdue, Copy report, Export CSV. Stored in `tickets_v1`.
- **Still to do:** Deals pipeline section (multiple deal pipelines, deal record page with associations), ticket links from Contacts/Day End, saved views, reports dashboards.
- Tests: tests/test_lost.py, tests/test_tickets.py, tests/test_cloud.py, tests/test_features.py, parity check (allowed changes: the Customers to Contacts rename).


## Round 2 (implemented, see FEATURES_V2.md)
- **Deals tab** (new, after Won Deals): one record per deal built live from Day End; Sales board/list + your own pipelines with editable stages; deal record with properties, timeline, associated contacts, tickets, notes; Quick Add; Excel / Download Report / Copy / Import file / Paste report.
- **Tickets** follow Day End "Tickets Attended" live; contact/number picker; Quick Add; all import/export ways.
- **Lost Deals**: selectable plan, billing, automatic price, extra registers (Professional), Quick Add, all import/export ways.
- **Smart text**: "Learn from existing data" + sync across devices.
- **Mobile**: labelled Smart text / Cloud / Backup / Restore row under the tabs, hover-only buttons always visible on touch, bigger tap targets, 16px inputs (no iOS zoom), bottom-sheet dialogs, snap-scrolling boards, safe-area spacing.


## Round 3 (implemented, see FEATURES_V3.md)
- **New app switcher**: tabs scroll in their own box with fade edges; Search + Tools buttons; nothing spills out at any width (tested at 320 to 1600 px). Small screens put Smart text, Cloud, Backup and Restore in the Tools menu.
- **Deals pipeline = Contacts pipeline** (same stage list, same order, same card look); a test compares them.
- **Dashboard** (new tab): today, deals per stage, win rates, won/lost, MRR, follow-ups due, renewals in 30 days, lost reasons (churn separate), daily and weekly report (Copy / Download / Excel).
- **Deals**: tags, saved filters, bulk select (move/tag/delete), follow-up date (also appears in Tasks), start/renewal dates, custom fields, click-to-call and click-to-WhatsApp, message templates, extra Excel columns.
- **Tools menu**: global search (Ctrl/Cmd+K), duplicate finder, Trash (30 days, Restore) and activity log, message templates, weekly backup reminder, follow-up notifications.
- Offline: the app opens from cache and works from local data; the Cloud pill shows offline status.

## Round 4 additions
- Won Deals: Revenue & Renewals panel (won this month, MRR, ARR, due in 30 days, overdue, 12-month chart; every box opens a list), per-deal Revenue line, Due chip, Activation date, Due date, Mark renewed (stored in `billing_v1`, synced + backed up). Reports list renewals.
- Dashboard: every tile, stage bar and lost reason opens a searchable list popup (Copy / Excel / Download).
- Deals board matches Contacts pipeline; compact filter popups; tab reorder + Customize sections; phone Quick "+" button.

## Round 5 additions (FEATURES_V5.md)
- Automations: rules scan Day End, Won Deals, Contacts notes, Tickets, Lost, Deals; phrase modes (similar meaning with typos/synonyms, contains, all words, exact, starts with, regex, NOT), filters (stage, plan, billing, price, age/no-update), schedule (weekdays, time window, how often), actions (folder, title/notes templates, due, reminder, priority, notify), Test rule, Run, templates, import/export, editable synonyms.
- Task folders: add / rename / recolor / icon / reorder / delete; Move to… on every task; No response time customisable (minutes/hours/days), own phrases, auto on/off.
- Dashboard builder: Customize, own widgets (any data, filters, measure, grouping, colour), hide/show tiles, period switch; all pressable.
- Tickets cards: Move to…; Day End style stage tones on Tickets / Deals / Contacts columns.

## Round 6 — one colour language (FEATURES_V6_COLORS.md)
Stripes, tiles, widgets, folders, chips and titles added in rounds 4–5 now use only the Day End headline look (theme accent gradient, soft accent-tinted cards). Day End Report unchanged.


## Round 7
Analytics section, navigation drawer, Deals·Contacts·Tickets sub-sections with automatic + manual associations (Manage), tickets board on the Contacts pipeline, 10 widget display types with drag-to-reorder, duplicate-merge fix, filters in Deals/Tickets/Lost, automation upgrades (built-in No response card, renewals, tag/ticket actions, undo, triggers). See FEATURES_V7.md.

## Round 8 (design) — see FEATURES_V8_DESIGN.md
Shared design-system layer, uniform page headers, Dashboard "Today / Needs attention", phone Kanban fix.

## Round 9 — see FEATURES_V9_NAV_VISUAL.md
Deals as parent section (Contacts, Tickets, Won, Lost beneath), side-menu drop-down, trail bar, premium visual refinement.

## Round 10
Pure-black redesign: transparent blended top bar, Quick-Add-style compressing nav panel, glyph tiles, Deals icon tiles. See FEATURES_V10_BLACKOUT_DESIGN.md

## Round 11
HubSpot-style boards, compact toolbars, rows pop-up, stage order/colours, auto stage, reach tiles, filigree, moon timer. See FEATURES_V11_HUBSPOT_MOON.md

## Round 12 – records as pages, one app, blood moon & night sky
Full-page Deal/Contact/Ticket records (Overview + Activities); Day End & Won Deals unified visually (texture, black boxes, shared theme); realistic blood moon without outline; night-sky shift card; moon light across tabs; new simple icon set. See FEATURES_V12_RECORDS_UNIFIED.md.

## Round 21 – Colour palettes + workflow
See FEATURES_V21_PALETTES_AND_WORKFLOW.md. 7 palettes for everything (moon, glow, textures included), calm mode, Today view, stuck deals, goals, quick log chips, keyboard shortcuts.

## Round 22 – Moon colour fix
See FEATURES_V22_MOON_PALETTE_FIX.md.

## Round 23 – Same headings, bulk select, HubSpot gaps
See FEATURES_V23_HEADINGS_BULK_HUBSPOT_GAPS.md.

## Round 24 – Everything remaining
See FEATURES_V24_EVERYTHING_REMAINING.md (templates, CSV import, bulk edit, undo/restore points, lists, reminders, workflows, forecast, empty states).

## Round 25 — Time clock, exact time, HR suite
Clock in/out + breaks with exact times, shown in Day End reports and exports; exact times on entries, notes, tasks and timelines; HR & Time overlay with 22 sections (attendance, timesheets, leave, holidays, shifts, pay & overtime, expenses, goals, reviews, learning, documents, people/org chart, on/offboarding, announcements, requests, mood/pulse, policies, hiring, analytics, audit, settings). See FEATURES_V25_HR_AND_TIME.md.

## Round 26 — HR gaps + remaining CRM features
Adjustable exact times in Day End, clock on the moon card, leave years/carry-over, full audit, time tracker, rota/swaps, review cycles/360, surveys, benefits/assets, document files, payroll extras, sortable tables, saved views, owners, call log, renewals board, speed reports, swipe-to-complete, duplicate warning. See FEATURES_V26_HR_GAPS_AND_REMAINING.md.

## Round 27 — Finish and consistency
Filigree surface on HR page/dialogs/clock strip in all palettes, moon above HR page, attached files in backup+sync, column picker on grid lists, owner filter + chips (Deals/Contacts/Tickets), goal roll-up, new full theme/monkey test.

## Round 28 — Cloud hardening, stars + moon everywhere, one heading design
Cloud request timeout/watchdog/IndexedDB fallback, stars + moon on Today panel and over Day End, three-level engraved heading contract across all sections and palettes, light-theme HR fixes, new test_v28 + stall test.

## Round 29 — Notes smart text, copy chips, pick-a-time clock, stage fix, Black palette, emails, phone format
Smart text in every note box; hover copy chips (number / deal / notes / email / all); 🕒 pick-a-time + double-click delete for clock entries; HR ☰ All tab menu + People → HR & Time in the left menu; moon shows live clock state; stage follows latest task/note only (⚑ flag instead of No response / Waiting); email/WhatsApp red only when the latest note says unable; optional emails per number linked to contacts; Black palette with white moon; Quick rule builder, folder rename/icon for all folders; +960 phone auto-format toggle. See FEATURES_V29_NOTES_COPY_CLOCK_BLACK_EMAIL.md.

## Round 30 — Scroll buttons, customizable menus, snippets, attendance fill
Hover ‹ › scroll buttons on every horizontal bar (press = next, hold = end); Customize pop-up for Side menu / Top bar / Tools menu with themed switches; HR & Time group with scrollable sub-sections in the side menu; Snippets text expander (76 starters, commands, manager, import/export, cloud sync); Attendance fill from Day End; count pills never leak; moon says clocked in; copy chips on Contacts/Tickets/Tasks/Lost rows. See FEATURES_V30_SCROLL_MENUS_SNIPPETS_ATTENDANCE.md.

## Round 31 — MDV format, clock strip, HR side menu, 4-icon copy group, theme icons, smart text, template categories
HR page scroll button fixed (was under the overlay); MDV toggle (tiny, hover-only, 7 digits → +960-777-7777, notes never formatted); 🕒 icons removed (long-press / right-click picks a time), clock strip has no box; ☰ side menu inside HR; copy chips → 4 small line icons inside each entry, invisible until hover; all colour-emoji icons drawn as line icons; smart text learns from all saved data continuously; message templates with separate name/message boxes and categories (add / rename / remove / move).

## Round 31b — MDV button moved next to Copy notes / + Note; turning it on reformats every number box; Tools menu switch


## Round 32
Moon time-left + clocked-in/break line (hub + Day End); bigger moon and layout; transparent Break; email linked to contact by number; Copy notes fix; automation folders hardened + 6 templates; deal stage auto-pick; faster hold-to-clear; darker Black palette with stars; Follow-ups & goals dashboard; weekly/daily summary; duplicate warning; smart paste; auto-backup + restore; new-version notice; offline pill; voice notes. See FEATURES_V32_MOON_EMAIL_AUTOMATION_STAGE_BLACK.md for honest status.


## Round 33
Today screen, call-back queue, deal timeline, health dots + next action, snooze presets, insights/charts/forecast, streaks, month report, CSV export, quick-note chips, use-last-details, time-aware notes, clock-out check, Alt shortcuts. See FEATURES_V33_EFFICIENCY_BATCH2.md.

## Round 34
Mobile starfield + moon double-tap, two-tap delete, weekly schedule/off days/shift edit, salary slips, HR mobile layout, funnel + conversion (Analytics > Insights), pipeline jump bar, quick-add button, round checkboxes, Black palette layers, command palette (Ctrl+K), bulk owner/follow-up/log, paste list, CSV import, recurring tasks, daily start screen, autocomplete, recents, entry templates, promise tracker, email composer, suggested messages. See FEATURES_V34_MOBILE_HR_PIPELINE_BLACK_EFFICIENCY3.md for honest status.

## Round 35
Call outcomes + best hours to call (per contact and average), time-based auto order of Tasks and Order-by menus everywhere, Smart rules (triggers/actions/templates/run history), moon echo behind dialogs, Deeper insights (weekly review, months with arrows and pacing, win/loss, plans and prices, productivity, objections, phrases, scripts, data quality), duplicate merge + undo, number cleaner, tap-a-number menu, calendar, app lock, haptics, share/save report. See FEATURES_V35 md for what is not done.

## Round 36
Edit history + restore, swipe actions, one-hand dock, focus mode, greetings + renewal messages, snooze with time of day, stuck-deal chips, open-ticket chips, objection tags, .xlsx import, smart paste in forms, Day End draft, invoices, shortcuts, styled chart tooltips, dashboard Your day + KPI arrows + arrange tiles, Tasks/Won Deals/Lost filters, tappable numbers on every list, touch copy chips, HR bar on phones, fixes (sections vanishing in Analytics, email draft restore).

## Round 37 – typing on phones, runaway rows, notes, quick-note editor
- Fixed the runaway duplicate "Templates" rows that made the Day End form jump and broke extra number / notes / copy / save.
- Typing preview bar above the keyboard (hub, Day End, Won Deals, Quick Add); typed box kept clear of the keyboard.
- No jump to top while typing (scroll guard, redraw keeps scroll, cloud sync never reloads while a box is focused).
- "Use last details" is now a popup in an empty part of the screen.
- ✎ editor for quick notes and templates (rename, remove, add, reset).

## Round 38 – contact filter, WhatsApp Today / Email Today tasks, long-text preview
- Day End filter chips: WhatsApped, Unable to WhatsApp, To WhatsApp, Emailed, Unable to email, To email (with counts).
- Tap-to-mark Contact row in every entry form; automatic tasks in "WhatsApp Today" and "Email Today" folders, closed when the contact is logged.
- Long-text preview popup beside the box when Smart Text has nothing to offer.

## Round 39 – moon hold, saved-entry copy format, feature parity
- Press and hold the moon for 1 second (Day End moon, hub moon in every section, moon tab) opens Day End Quick Add; a short tap still behaves as before.
- Saved Day End entries copy in the line-by-line / extra-number format.
- Quick notes, templates, ✎ editors and Contact row (auto WhatsApp Today / Email Today tasks) now in Won Deals form, Won Deals Quick Add and the hub record note box; contact filter bar over Won Deals.

## Round 40 – activity tiles scroller, glass scrollbars, design base
- Support Calls / Whatsapp / Tickets / Other tiles: equal size, scroll sideways like the Pipeline.
- Glass scrollbars (transparent, no lines) in every document; design base (`DESIGN_BASE.md`) and audit (`tests/test_v40_design.py`); fonts/borders aligned on new features.

## Round 41 – mobile/desktop speed pack + Message Templates page
- Templates page: scroll categories, copy, use, move, select mode, drag to category, category manager, favourites/recent.
- Bottom bar, comfort panel, installable app + shortcuts, pull to refresh, sent-check, voice quick add, saver/calm modes.
- Entry helpers: repeat-caller hint, suggestions, duplicate guard, one-tap follow-up, keyboard hints, pinned/sticky filters, Won Deals drafts.

## Round 42 – Go to entry + no auto light/dark
- Stage-breakdown pop-up (Day End and Won Deals): "Go to entry" button opens the day/hour and highlights where it was entered.
- Auto light/dark by time of day removed.

## Round 43 – Fast sync
- Saves in ~1 s, checks every 6 s, live push (Supabase Realtime, optional one SQL line), sync on change / leave / return, reload-loop guard.

## Round 44 – App logo
- Your clock artwork is now the home-screen icon (iPhone/Android), installed-app icon (incl. maskable), and browser tab icon.

## Round 45 – WhatsApp / Email message tasks + Automation Studio
- Message tasks: automatic tasks (from 23 Nov 2026) in WhatsApp, Email, WhatsApp – unable, Email – unable folders; "Messages by day" in Tasks (22 Nov onward); hover ✗/✓ buttons in Day End complete the task.
- Automation Studio (Automations → Studio): 11 sections, 36 templates, triggers (records, messages, quiet shift, tasks, schedules, Smart-rule triggers), conditions, actions (tasks, message tasks, complete/move/prioritise, deal changes, tickets, snapshot, clean-up, webhook), waits with skip-if-followed-up, test run, history, undo, limits, import/export.

## Round 46 – Sync fix, Devices, Quick Add customising, Settings hub
- Refreshing fixed at the root: updates from your other device are applied in place (no page reload), only after you pause, never over half-typed text; no-change updates are ignored; background records merge silently; the old "Sync paused" pop-up is gone.
- Devices & sessions: list of signed-in devices (online now / last seen), sign one out, sign out all others (one new SQL block in cloud/schema.sql).
- Quick Add: customise rows (Recent, Quick notes, Templates, Call outcome, Contact), edit/hide/reorder/rename call-outcome and contact shortcuts everywhere at once, compact one-line rows option, Recent as one scrolling line with live matches, no huge drop-down (3 modes), "Use last details" inline (3 positions), typing preview beside the box like Smart Text (2 modes), hold a type chip to jump to its section.
- Split double numbers (Day End + Won Deals): second number becomes an extra number of the same entry; preview, restore point, notice.
- Settings hub (Tools → Settings, Ctrl/Cmd+,): Quick Add, Features on/off (9 + message tasks), Tools menu (pin, hide, most used first, search box), Menus, Sync & devices, Automations, Appearance & phone, Data & safety.

## Round 47 – No contact data, HubSpot deal link, faster, search shortcut, theme
- **No phone numbers, e-mails or contacts are stored.** Contacts page removed (tab, menus, Go-to, Tools, associations, contact picker); phone/number/e-mail boxes removed from Day End, Quick Add, Won Deals, tickets, lost deals, manual deals, invoices; exports/imports/reports have no phone/e-mail columns; Copy numbers/emails, number formatting, Split double numbers and the "+960-" snippet are gone. Kept: deal and ticket names, notes, stages, plans, prices, call outcomes, WhatsApp/Email tracking marks, best time to contact, follow-ups, tasks, automations, HR.
- **HubSpot deal link** replaces the phone-number box (Day End Tasks, Won Deals form, Quick Add, manual deals, lost deals): paste the link, ↗ opens it; link chip on entries, deals, lost deals; "Include link in report" option (Settings → Privacy, default off).
- **Find and clear**: first start of this version scans every saved area (Day End, Won Deals, tickets, lost deals, tasks, notes, call log, templates reported, safety copies, restore points, sync base copy) and removes phone numbers/e-mails, keeps everything else; counts only are shown. Settings → Privacy: Scan now / Clear now, Block switch, link-in-report switch, "Remove from templates too".
- **Guard**: everything saved (also by imports and from the other device) goes through the same cleaner; typing a number in a note is cut out with a short message.
- **Templates row** inside the boxes is off by default; switch it on in Settings → Quick Add → Templates.
- **Ctrl/Cmd+K** opens only the normal search. The jump/command pop-up is Tools → "Jump to… commands" (Alt+J) and is fully themed.
- **Lag**: shared "calm watcher" (idle wake-ups 43/s → 0/s in the hub, 24/s → 0/s in Day End) and the big glass cards no longer re-blur on every key (typing delay with 120 entries 75 ms → 41 ms).
- **Theme**: pop-ups (.ef) use palette colours in every palette + light theme, ON switches were white-on-white in light theme (fixed), link chips, Black-palette Quick Add badges (number was invisible).


## Round 48
- **Web login / Sync button**: keys are remembered per browser; if none are known a **Sync** button (PC and phone) lets you paste them; the zip no longer ships `config.js` (the blank copy was overwriting your keys).
- **Calls & WhatsApp linked to deals**: entries that started with a known number (or a known contact's name) become "Deal name: what was said" before the number is cut; nothing removed. They show on the deal page timeline (Call / WhatsApp) and in deal search.
- **Contact names → deal names** (tickets, calls, WhatsApp). Numbers stay removed.
- **WhatsApp + Email icons** back on deal cards, rows and the deal page, and in Day End entries, each with one **✓ / ✗ / not toggled** button beneath (default not toggled).
- **Contact row** in Quick Add and the forms = the two icons with ✓ / ✗ beneath (written shortcuts via Settings → Quick Add → Contact buttons: Icons / Written / Both).
- **Quick Add settings**: one switch for call-outcome shortcuts everywhere (row + tile), per-row limit of shortcuts, row labels on/off, contact button style.

## Round 49
- **Day End filter** = three icon toggles (WhatsApp / Email / Tick: off → green → red) that combine; no written chips.
- **Tick from an entry completes the task** and makes none.
- **Tasks by day** (All days, ‹ ›, date picker, day chips) like Day End.
- **Moon hold 0.4 s**; Day End **Quick Add opens over any page**.
- **Use last details** under the deal stage (Quick Add) / above (entry); fills HubSpot link + stage; tasks for entries without a link; tickets linked to deals by name.
- **Ticket types**: Demo, Support, Product List, Setup, Hardware Delivery, Printer Setup, Training × Online / Physical / AnyDesk; multi-type tags; filters; add/remove types and sub-types; phrase automations; board = Deals board on phones.
- **Themed checkboxes** everywhere; **Settings** after Colours and in the side menu; Customize sections inside Settings.
- **Mobile**: customizable bottom dock (sections + tools, Quick Add and Search at the end; also for the desktop bar), compact sections, phone Quick Add sheet with Add button, Call outcome / Contact rows switchable per device, stars only inside the Day End box.

## Round 50
- **Phone bottom bar = the original top bar, moved**: every section tab in the same order (swipe to scroll, active one centred), Quick Add / Menu / Search pinned at the right end, still customizable.

## Round 51
- One original WhatsApp/Email icon set everywhere, with a separate Tick button under each (2×2) in Day End entries, Day End filter, Deals and the Tasks folder filter.
- WhatsApp Today / Email Today removed from the Day End report (folders stay in Tasks).
- Login on a new device needs only email + password (project URL and public key built in).
- Day End entries un-squeezed; shortcuts and quick-note chips only in Quick Add; none in Deals/Tickets.
- Deals/Tickets: one "Filters & more" pop-up; Tasks folder compact drop-down; smaller "Move to…"; "Copy notes" removed from Deals forms.

## Round 52
- Tickets: one scrolling tab per type + one-row sub-type strip; phone board = one stage per screen with a stage tab strip.
- Compact spacing across Deals, Tickets, Lost Deals (headers, chips, cards, rows, pop-ups).

## Round 53
- Fix: the "Seen N× · last … ago" line no longer squeezes the HubSpot link box (now on its own line under it).

## Round 54
- Quick notes and entry templates now activate Smart text: focus + caret at end + the Smart text list (continuations, or the best options for that box under "Smart text options"); picking one appends it.

## Round 55
- HubSpot links lose `?taskId=…` automatically (typing, paste, saves, saved data); "Use last details", "Already in Deals" and the "Seen N×" line recognise a deal by its HubSpot id; same-link duplicates and task-id-split deals merge. `hubLink` helper (`tools/links55.tpl.js`), test `tests/test_v55.py`. See `FEATURES_V55_*.md`. Not deployed.

## Round 66 – Back to the app in abi-deploy.zip; new bottom bar; sync hardening (see FEATURES_V66_BACK_TO_THE_ZIP_NEW_BOTTOM_BAR_SYNC_HARDENING.md)
- The repository is the app in the zip (byte-identical source in `source/`). The rebuild and Rounds 64/65 are on the branch `backup-before-round66`; their mds are in `docs/rebuild-history/`.
- Phone bottom bar = copy of the top bar (separate style block, phone only). PC unchanged (0 pixel difference).
- Sync: live connection refreshed token + reconnect on wake, safety record in localStorage, small saves finish while the app closes.

## Round 67 – Sync data-loss fix; hourly All days backup (see FEATURES_V67_SYNC_DATA_LOSS_FIX_AND_HOURLY_BACKUP.md)
- Sync: "Use the cloud data" no longer throws away this device's unsent data (both choices keep everything); a deleted day stays deleted in the merge; safety record of the last synced version; guard backup before an update would shrink the Day End; live connection token refresh; versions raised on every save.
- A device that was only opened (just the built-in starter days) is treated as empty when it first connects.
- Hourly backup: every hour the All days report + the data to rebuild it is saved on the device and in ONE replaced cloud row per device (plus a "fullest copy" row kept only when data shrinks). Settings → Sync & devices → Hourly backup: back up now, download .txt/.json, restore from a cloud backup (adds only what is missing). Normal sync never downloads these rows.
- Tests: `source/tests/node/fuzz.test.cjs` (random two-device stress), `hourly.test.cjs`.

## Round 68 – Sync check, Fix now, stuck updates (see FEATURES_V68_SYNC_CHECK_AND_STUCK_UPDATES.md)
- Pull a cloud row whenever its version differs (a re-created row has a lower version and was never pulled).
- The "Update ready" bar says why an update waits; Settings → Sync & devices → Sync check (per-part comparison, Account group code, Fix now, Copy report).

## Round 69 – The app notices a newer version (see FEATURES_V69_APP_UPDATES_ITSELF.md)
- Build stamp in the page; an open app checks the site (after 8 s, on return, every 10 min) and shows "A new version of the app is ready. [Update now]". `sw.js` (dayend-v5) always asks the site for the newest page.

## Round 69b – Vercel
- `vercel.json` at the root: the site is plain files (no build). In the Vercel project the Root Directory must be empty (it was `app`, a folder of the old rebuild that no longer exists, so every Vercel deploy failed).

## Round 70 – Glowing scroll bars; session fix (see FEATURES_V70_GLOWING_SCROLLBARS_AND_SESSION_FIX.md)
- All scroll bars: 11 px, glowing core in the secondary colour (accent2), fading to both sides; per-list "thin" bars removed so every list gets it.
- Sign-in: windows share the saved session safely (single-use refresh tokens): adopt the newer session, retry once, never delete a newer saved session.

## Round 71 – Soft moon-glow scroll bars (see FEATURES_V71_SOFT_MOON_GLOW_SCROLLBARS.md)
- Scroll bars: 14 px, faint radial glow in the secondary colour with no hard edge (like the active-tab glow); hover/drag a little stronger.

## Round 72 – Ponytail plugin (project-level)
- `.claude/settings.json` adds the public Ponytail marketplace (github.com/DietrichGebert/ponytail, MIT) and enables `ponytail@ponytail` for Claude Code sessions in this repository. No change to the app. Remove: delete `.claude/settings.json`, or run `/plugin remove ponytail`.

## Round 73 – Graphify plugin (project-level)
- `.claude/settings.json` also adds the Graphify marketplace (github.com/Graphify-Labs/graphify, Apache-2.0) and enables `graphify@graphify`. Its hooks and local MCP server run through `uvx` (package `graphifyy` 0.9.123 from PyPI). No change to the app. Remove: delete the two `graphify` lines in `.claude/settings.json`, or `/plugin remove graphify`.

## Round 74 – Graphify map of the repository
- `graphify-out/graph.json` + `GRAPH_REPORT.md`: code map of the project (3845 nodes, 9184 edges, 160 communities; code only, built offline, no LLM). `.graphifyignore` leaves out the generated root build files. Refresh after code changes: `graphify update .`.

## Round 75 – UI/UX Pro Max plugin (project-level); all three plugins checked
- `.claude/settings.json` adds the UI UX Pro Max marketplace (github.com/nextlevelbuilder/ui-ux-pro-max-skill, MIT) and enables `ui-ux-pro-max@ui-ux-pro-max-skill`. Together with Ponytail and Graphify, all three were installed with the Claude Code plugin command in a clean test home: each added and installed, version 5.3.3 / 0.9.123 / 2.15.0, status enabled. No change to the app.

## Round 76 – Claude Obsidian plugin (project-level)
- `.claude/settings.json` adds the Claude Obsidian marketplace (github.com/AgriciDaniel/claude-obsidian, MIT) and enables `claude-obsidian@agricidaniel-claude-obsidian` (v3.0.1). Its two hooks are silent unless an Obsidian vault is configured; no network in the core. Tested: marketplace added, plugin installed and enabled in a clean test home. No change to the app.

## Round 77 – Superpowers plugin (project-level)
- `.claude/settings.json` adds the Superpowers marketplace (github.com/obra/superpowers, MIT) and enables `superpowers@superpowers-dev` (v7.0.2): 15 skills (brainstorming, planning, test-first, debugging, code review, verification…) and one start-up hook that loads its intro skill; no network. Tested: marketplace added, plugin installed and enabled in a clean test home. `CLAUDE.md` says the owner's rules win over its "brainstorm / ask first" habit. No change to the app.

## Round 78 – Caveman plugin (project-level); plugin priority
- `.claude/settings.json` adds the Caveman marketplace (github.com/juliusbrussee/caveman) and enables `caveman@caveman` (v5.0.0): terse reply style + skills; start-up/session hooks run local Node scripts. Its separate CLI sends usage stats by default; the CLI is NOT installed. Tested: marketplace added, plugin installed and enabled in a clean test home.
- `CLAUDE.md`: the owner's instruction that the plugins' ways of working come first over her earlier style/process rules; honesty, privacy and data safety stay. No change to the app.

## Round 79 – Claude Code Setup plugin (official, project-level)
- `.claude/settings.json` adds Anthropic's official marketplace (`claude-plugins-official`) and enables `claude-code-setup@claude-plugins-official` (v1.0.0): one skill that analyses a codebase and recommends Claude Code automations (hooks, skills, MCP servers, subagents). Skills and reference notes only: no hooks, no scripts, no network. The official marketplace follows its main branch and cannot be pinned to the commit in the link. Tested: added, installed and enabled in a clean test home. No change to the app.

## Round 80 – Claude Security plugin (official, project-level)
- `.claude/settings.json` enables `claude-security@claude-plugins-official` (v0.13.1, Anthropic): scans the code for vulnerabilities with a team of agents, challenges each finding, proposes patches for review, builds a threat model. Runs in Claude Code and uses model tokens; its optional live scan view runs local code inside Claude Code. The hosted "Claude Security" product (Enterprise plan) is separate and not needed. Tested: installed and enabled in a clean test home. No scan has been run yet. No change to the app.

## Round 81 – Graphify set up fully
- Plugin (hooks + local MCP server) already enabled; added the graphify rules to `CLAUDE.md` (query the graph first, `graphify update .` after code changes) and refreshed `graphify-out/graph.json`. The command that writes hooks into `.claude/settings.json` was NOT used (the plugin already provides them; it would run twice). Not in the graph yet: the md notes and named clusters (need a model; run `/graphify .` in a session).

## Round 82 – RuFlo core plugin (project-level, owner's explicit choice)
- `.claude/settings.json` adds the RuFlo marketplace (github.com/ruvnet/ruflo, MIT) and enables only `ruflo-core@ruflo`: ruflo MCP server (300+ tools) and hooks on every Bash command and file edit that call `ruflo` / `npx ruflo@latest` (unpinned). Installed after the owner was told the risk. Tested: marketplace added, plugin installed and enabled in a clean test home. Not seen working in a session yet. No change to the app.

## Round 83 – Bug fixes, nav-bar buttons, Dashboard › Today, full daily cloud backups (see FEATURES_V83_PLAN_BUGS_DESIGN_TODAY.md)
- Fixed: tickets list jumping and "No lost deals" blinking (two empty-list helpers fighting); won deals counted the same as the Won Deals page everywhere (was 66 vs 37); Analytics "Closed this month"; task copy icons over the Delete button; duplicate Filters button and cut-off Owner box on phones.
- Skeleton bars replaced by a soft fade. Most buttons take the nav-bar look (borderless, glow); add buttons stay solid.
- New: Dashboard › Today (target ring, today vs any day, high scores, averages, totals, streaks), weekly summary card, Day End reminder (while the app is open), 10-second Undo after deletes / bulk changes.
- Cloud backup holds all synced data and keeps one copy per day for 14 days; restore only adds.
- Tried a faster start (later Won Deals page): no measurable gain, taken out. Security scan not run (needs the Workflow tool). Quality audit in the md.

## Round 84 – Perplexity MCP server (project-level)
- `.mcp.json` adds Perplexity's official MCP server (`@perplexity-ai/mcp-server@1.3.0`, pinned; tools: search, ask, research, reason). The API key is NOT in the repo: in cloud sessions it is saved as a network secret for api.perplexity.ai and added by the proxy; on a PC set the `PERPLEXITY_API_KEY` environment variable. No change to the app.

## Round 85 – One design everywhere + Today extras + phone comfort (see FEATURES_V85_DESIGN_UNIFY.md)
- Nav-bar glow baseline everywhere: sliding glow pill on toggle rows and the phone bottom bar, nav-look buttons inside Day End / Won Deals and pop-ups, pop-ups and small messages restyled, one search box, borderless inputs, one badge style, one empty-list style, one spinner, glow at the top of each section, thin glow scroll bars on sideways rows, one header and font scale.
- Card edges and stage colours = shades of the app colour (from the palette); task edge by priority; dots on task groups.
- Rings for Analytics goals (same numbers as the bars) and Time-clock hours; Today: streak flame, Sun–Sat week strip, target-reached glow + banner, record pulse; numbers count up.
- Phone: sticky title bar with search / Top, 44 px tap areas; PC: keys 1–6 and Esc. Fixed: ticket pop-up Type rows. Not done: 3, 19, 23 (no), 22 (not answered).

## Round 86 – Cleaner Tasks and Deals, one card design, Dashboard extras, safety (see FEATURES_V86_CLEAN_TASKS_DEALS.md)
- Tasks: one toolbar + ⚙ More, ⋯ menu per card, quick-add line, tap-circle with Undo, day chips + calendar icon. Deals: small cards (3 icons in a row, clock for best time), one header row, long-press drag on phone. Side panel (drawer / bottom sheet) for Task, Deal, Lost, Won Deals cards; recent items in search.
- Dashboard: What's next, Saturday check-in, hold-and-drag tiles. Settings Overview (5 cards), backup health, Pick items… restore, text size Large, offline dot.
- Day End: copy preview + ✓ Sent. Won Deals: monthly chart + ⋯ menu. Tickets: due glow, close with a note.
- Audit fixes: one deal per name+link, lost deals once per deal, no phone numbers copied into tasks. Not done: faster start (measured: ≤ 14 % possible, risky).

## Round 87 – Glow scroll bars everywhere, themed number boxes (see FEATURES_V87_SCROLLBARS_NUMBER_BOXES.md)
- Fixed my Round 85 mistake: `scrollbar-width: thin` on sideways scrollers switched the glow bar off (plain browser bar on the Deals / Tickets boards, type tabs, HR tabs, segment rows). Back to `auto`; an audit test checks every scroller in every section and pop-up.
- Number boxes: browser up/down arrows hidden everywhere; themed − / + pill under (phone: above) the box, hold to repeat, never covers the box; copy button not drawn on number boxes under 120 px. Check boxes / sliders use the app colour. Browser-drawn pop-ups (drop-down lists, calendar, keyboard) cannot be styled.

## Round 88 – Repeat tasks, focus mode, calendar, timeline, reports, achievements, safety lists (see FEATURES_V88_MORE_TOOLS.md)
- Tasks: repeat (daily/weekly/monthly), duplicate, month calendar (drag on PC), focus mode with the linked deal's full details, arrow-key navigation on PC.
- Deals: days in stage on the card, reason bar when moving to Lost, timeline and Copy summary in the side panel.
- Reports/search: weekly report to copy, compare weeks/months in Analytics, `>` actions, search words in:/stage:/plan:/overdue.
- Today: achievements, targets for calls and won deals with their own rings, end-of-day recap, confetti (switch).
- Safety/help: recently deleted (restore), undo history (last 10), support report (counts only), what's new. Not done: 43; speed round measured, no gain (see md).

## Round 89 – Section colours back as glows (see FEATURES_V89_SECTION_COLOURS.md)
- Tasks green, Calls blue, WhatsApp amber, Tickets purple, Other pink: glow on Quick Add types, Day End section icon/title/edge and hour counters. Colour only.
- Round 89 adjustment: no coloured box borders in Day End (name part only); Quick Add types neutral until selected, then glow in their colour.
- Round 89 adjustment 2: Calls red; glow without border.
- Round 89 adjustment 3: names back to original, icon-only colour, no borders on icons and Quick Add types.

## Round 90 – Light/dark button hidden (see FEATURES_V90_HIDE_LIGHT_BUTTON.md)
- `#themeToggle` hidden in both embedded pages; nothing removed. Owner: do not focus on light mode in any change.

## Round 91 – Glow look + small number stepper (see FEATURES_V91_GLOW_LOOK.md)
- Glow edges instead of lines (Day End boxes, tiles, pop-ups, toasts, menus, board columns), pulsing filled + Add, glowing count dots (numbers kept) and tags, breathing moon card on shift, title glow line, focus glow, empty-state icon, entry buttons glow on hover, current hour strongest, overdue chip pulse, ring glow, checkbox glow, scroll-end glow, nav overdue dots, press-and-hold ripple, Settings icon tiles.
- Fix: number stepper now tiny, glowing, always inside the box (no more jumping top/bottom).

## Round 92 – Own pickers + more glow (see FEATURES_V92_OWN_PICKERS_AND_GLOW.md)
- Own black-glass drop-down list, date, month and time pickers (hub + both pages); search glow, tab bars and day chips borderless, glowing list-header line, glass Filters/More panels, sticky header glow line, save flash, cloud chip ring, loading ring, scroll-to-top glow. Quick Add types: no borders.

## Atomic design note (see DESIGN_ATOMIC.md)
- Written down how new visuals are built (tokens, atoms, molecules, organisms). No app code changed.

## Round 93 – Edgeless glow, moon pulses on shift (see FEATURES_V93_EDGELESS_GLOW.md)
- Moon box plain; moon pulses on shift; digits pulse near the end. Edgeless chips, tabs, status chips; filled pulsing primary buttons; borderless inputs and cards; glowing overdue stripe, edit frame, progress bars, charts, Quick Add tab.

## Round 94 – Box look (see FEATURES_V94_BOX_LOOK.md)
- Text and date boxes: black, borderless, soft red glow (back to the pre-Round-93 feel).

## Round 95 – Today + Dashboard boxes get the black filigree surface (see FEATURES_V95_TODAY_DASHBOARD_TEXTURE.md)
- Same texture as the older cards, borderless with a soft red glow, on Today and Dashboard boxes and tiles.

## Round 96 – Calmer filigree (see FEATURES_V96_CALMER_FILIGREE.md)
- Red leaf tile with the face-like middle painted out (no duck faces); same colours and brightness.

## Round 97 – Changeable shortcuts, no white focus pill, default-browser looks on theme (see FEATURES_V97_SHORTCUTS_AND_THEME_SWEEP.md)
- Shortcut panel with rebindable keys; glow focus; glowing checkbox/radio/switch/slider/file/colour/progress/details; glass tooltips; themed caret + selection; tables, notice bars; section fade.

## Round 98 – Tidy deal cards, Quick Add look, moon sheet (see FEATURES_V98_DEALS_TIDY_QUICKADD_MOONSHEET.md)
- Deal cards on a fixed grid with the clock icon back; Deals / Tickets / Lost Quick Add in the Day End look; moon Quick Add leaves the page usable; focus ring blocked early.

## Round 99 – Quick Add docks (see FEATURES_V99_QUICKADD_DOCK.md)
- Quick Add (moon-hold and Deals/Tickets/Lost) shrinks the bar and page instead of overlaying; hold the moon again to close; pull tab in the Day End look.

## Round 100 – Achievements section, one Won count, fix deals from Tasks, speed (see FEATURES_V100_ACHIEVEMENTS_TASK_FIXES.md)
- Won count unified; ~70 achievements with times earned in their own section; Tasks smart folders to set a deal stage / HubSpot link; moon Quick Add vs Deals tab; idle CPU about halved.

## Round 101 – Days off (Fridays) everywhere, white pill (see FEATURES_V101_DAYS_OFF_AND_PILL.md)
- `hubOff` setting (Friday default): streaks, achievements, reminders, repeat tasks, scheduling, pacing, HR, markers; nav can never show a ring.

## Round 102 – quick-note bar, one Won number, grouped achievements
- Quick-note bar is replaced, never doubled (Day End forms/Quick Add, Won Deals, hub record note box).
- `hubLib.won()` = exactly the Won Deals page rows; Lost/Dashboard won no longer falls back to Day End tasks.
- Achievements: summary tiles, Next up, collapsible groups with unlocked x / y bars. Test `r102.test`.

## Round 103 – app changes out of Day End, HR day times
- Stage/link changes made in the app (Tasks fix lists, Deals board) stay in the app; Settings switch to also write to Day End (default off). Earlier app-written lines are moved out of Day End (stage/link kept, copy in `hub_r103_removed`).
- HR: "Edit times" sheet (in, break out, break in, out), step days, shift/previous-day fill, "Forgot to clock?" strip. Test `r103.test`.

## Round 104 – slow opening
- Service worker v6: page opens from the saved copy at once and refreshes it in the background (it used to download the whole 3.7 MB every open). Version check still goes to the network.
- Hidden add buttons no longer animate; R103 clean-up saves without redrawing per line.

## Round 105 – work-speed helpers
- Deal card tap = full-page record, ⋯ = pop-up. Call-back suggestion after unanswered calls. Do next + Call queue. Duplicate finder with real merge. Day End preview lists missing details. Wrap-up / clock-in / forgotten days / weekly-hours (Thursday) notices with Settings card. Bulk stage + follow-up date in the Deals table. Test `r105.test`.

## Round 106 – plan only (not built)
- Owner-approved list recorded in FEATURES_V106_PLAN.md (items 1–5, 8, 17, 19, 20, 22, 25, 26).

## Round 106–108 – plan items, more tools, optimization
- R106: Day End check fix list, fake-clock nudge test, select mode on deal cards, previous-stage undo, snooze + move tasks, best weekday, morning briefing (best hours), pace to goal, weekly shortfall, restore point before big actions, merge history.
- R107: Going Live tracker, Week plan, Save report as PDF, Week review, Storage check.
- R108: endless animations pause when idle/background; long card lists skip off-screen work. Tests `r106.test`.

## Round 109 – deal name + HubSpot link on Calls, WhatsApp, Tickets
- Two optional boxes (HubSpot deal link, Deal name) on all three sections in Day End and Quick Add; entries keep them, ↗ button on entries with a link, Edit loads them. Test `r109.test`.

## Round 110 – Deal / ticket name box removed from Calls and WhatsApp
- Calls: HubSpot link · Deal name · Reason. WhatsApp: HubSpot link · Deal name · Inquiry. Tickets unchanged. Old entries edit into the new boxes. Test `r109.test`.

## Round 111 – Calls / WhatsApp / Tickets like Tasks
- Link ↔ deal-name recognising and "Use last details" in Calls, WhatsApp, Tickets; stage row (stage, plan, price) on them; stage from them updates the deal, Lost list and Won Deals tracker like a task; "Already in Closed Won All" button (also on Tasks) keeps an entry out of the Won Deals tracker. Test `r111.test`.

## Round 112 – small Closed Won All toggle, glow on toggled buttons
- "Already in Closed Won All" is one small tile with a tooltip (all four sections, Day End + Quick Add). Toggled-on buttons glow everywhere (green/red ticks and marks, contact chips, filter toggles). Test `r112.test`.

## Round 113 – borderless WhatsApp / tick / e-mail icons
- Those icon buttons have no border, box or fill; they glow around the icon when toggled (green / red). Test `r113.test`.

## Round 114 – hourly HTML report of all days
- Checked: hourly backup already replaces in place (device + cloud). Added: HTML report (fixed file name download), optional hourly rewrite of one chosen file (computer Chrome/Edge, Allow notice if permission is asked again), Settings row, phone explanation. Test `r114.test`.

## Round 115 – storage protection + install
- Persistent-storage request, second copy in IndexedDB (latest + fullest), wipe detection with automatic restore (deliberate deletes are not restored), restored notice, Settings "Data protection & app" card with Install app. Test `r115.test`.

## Round 116 – deal merge and duplicate finder fixed
- Root cause: the privacy clean-up cut the digits out of the saved merge target / "Not duplicates" ids, so merges silently did nothing. Merges now saved as `{to}`; old damaged ones repaired; one finder (Tools + Analytics) with same link / same name / similar name; Undo list. Test `r116.test`.

## Round 118 – one base for every box
- Cursor spotlight + glowing writing (from Dashboard/Analytics/What's next) now on all newer boxes too (Settings, Achievements, Do next, Week plan, tasks, HR, Day End, Won Deals). New boxes: class `r118-box`. See FEATURES_V118_BOX_BASE.md.

## Round 117 – look and feel
- Hover/press lift, soft separators, section transition, popup grow, settle-in, sparklines, stage colour bar, header rings, tooltips, density + glow colour, scroll fades, bigger bottom bar, pull-to-refresh. See FEATURES_V117_LOOK.md.

## Round 119 – plan details stay safe
- Later tasks/calls/merges never override a deal's plan details (tracker + Deals overview); "already in Closed Won All" hides/clears/stores no plan details; Deals record page has Plan button + "Plan details" editor (undo). See FEATURES_V119_PLAN_SAFE.md.

## Round 120 – calls / WhatsApp / tickets keep their kind
- Deal record (All activities, counts, filters) and old pop-up list staged calls / WhatsApp / tickets as Call / WhatsApp / Ticket, not Task. See FEATURES_V120_ACTIVITY_KINDS.md.

## Round 121 – no cursor glow in Day End
- Day End page has no cursor-following glow (class `r118-nospot`, set by script-95-r118); other sections unchanged. See FEATURES_V121_NO_DAYEND_GLOW.md.

## Round 122 – box kinds, Deals colours, rings, pill
- Containers never light their writing; interactive boxes (and Day End entries / hour headers / tiles) light up like What's next, only the one hovered, with a much lighter cursor glow. Deals stage colours = Day End colours; rings in a row beside the Deals header; Deals | Tickets pill themed. See FEATURES_V122_BOX_KINDS.md.

## Round 123 – copy deal name / HubSpot link from calls, WhatsApp, tickets
- Entry copy buttons offer Deal name and HubSpot link for calls / WhatsApp / tickets like for tasks. See FEATURES_V123_COPY_SUPPORT.md.

## Round 124 – deal merger check
- Duplicate finder: link identity for all link forms; names ignore the/co/ltd/pvt..., swapped letters, long-name typos, word subsets; numbered shops not matched. Merge chains (A→B→C) keep every entry; merging into a merged deal goes to its final deal. See FEATURES_V124_MERGER_CHECK.md.

## Round 125 – interactive boxes: only the writing glows
- Hover/press on interactive boxes (incl. Day End entries, hour headers, stat tiles) makes only the writing glow; no fill, edge or outer glow; the R117 coloured hover-lift glow is removed (card still lifts). See FEATURES_V125_TEXT_ONLY_GLOW.md.

## Round 126 – rocket lands on the Day End moon
- Adding an entry (hour-block Add or Quick Add) sends a small rocket from that button to the moon (stars streak past, trail, landing ring + dust, moon glow in the section colour), small entries counter on the moon, soft sound + vibration, Settings → Rocket switches. See FEATURES_V126_MOON_ROCKET.md.

## Round 127 – no glowing pill when a button is pressed
- Removed the pressed-button inset glow (R117 item 2). See FEATURES_V127_NO_PRESS_GLOW.md.

## Round 128 (part 1) – Day End hour boxes stay closed until their hour
- Only the current hour opens at start and by the clock (closes again when it has passed); your own open / close is remembered per day and wins; hold-an-hour in Quick Add opens it. Fixed: a pre-drawn hour list in the page file opened 9am–7pm. See FEATURES_V128_PHONE_UI.md.

## Round 129 – clearing link / deal name stays cleared
- A cleared HubSpot link or deal name box is not refilled by the other box; "Use last details" puts the link and name back. See FEATURES_V128_PHONE_UI.md.

## Rounds 130–132 – phone UI update + Dark mode (see FEATURES_V128_PHONE_UI.md)
- Splash + update-before-open, Dark mode (desktop + phone), Quick Add selectors / recent deals / Undo-Redo / suggestions / bracket match, long-press move, phone Today card + hour pager, bottom bar 4+1, notices as dots, Deals swipe pages, Tasks two rows, Dashboard Today first, pagers, Settings list, swipe between sections, share target. Tests r130, r131, r132.

## R133 – Phone fixes (picker + Deals cards)
- Touch tap opens only the app picker (no native iPhone one); Deals phone page = fixed card that fits the screen, scroll inside. See FEATURES_V133_PHONE_FIXES.md. Test r133. Not tested on a real iPhone.

## R134 – One ticket over many hours + contact ticks in Quick Add
- Same ticket in several hours counts once per day (tid / link / text), badges + Continue button, all reports + Dashboard counters. Quick Add (Task): WhatsApp + Email icons with ticks in one line under the stage row; icons light from the note, tick saved as `tk`. See FEATURES_V134_TICKETS_CONTACT.md. Test r134. Not tested on a real iPhone.

## R147 – Data beyond 5 MB (IndexedDB spill)
- localStorage overflow goes to IndexedDB, same calls, start-up waits for it only when something is spilled. See FEATURES_V147_IDB_SPILL.md. Test r147. Not tested on a real iPhone.
## R135 – Dark mode gets the new look (warm grey, flat, orange accent)
- Dark mode is now warm grey (#0d0d0d page, #141414 cards) with a 1px hairline on every box, 8px cards / 6px buttons, one orange accent (#d34500) and a tighter type scale — desktop and phone, hub + both pages. New Settings switch "Warm look" (on by default) turns it off and gives back the R128 pure-black / pure-white Dark mode. The normal glow look is untouched. See FEATURES_V135_DARK_MODE_LOOK.md. Test r147. Not tested on a real iPhone.

## R136 – Tasks like HubSpot
- Queue mode ("Start N tasks": one task at a time, record panel with the HubSpot link, Complete / Reschedule / Skip, auto-advance, keyboard), task type (to-do / call / WhatsApp / e-mail / ticket) with icons and a row selector, real tabs with counts (All, Due today, Overdue, Upcoming, Done), relative due dates that skip days off, saved views, outcome chips on complete, board view with drag, a Deal record sheet, CSV export with phone numbers and e-mails stripped, and a summary line. See FEATURES_V136_TASKS_LIKE_HUBSPOT.md. Test r136. Not tested on a real iPhone.

## R137 – "Syncing…" that never finished, and the Tasks follow-up
- Sync: a dead sign-in used to leave the pill on "Syncing…" with the retry loop never started and no message — it now says "Sign in" and why. A hidden leftover pop-up no longer holds updates back for the rest of the session. A watchdog never lets the pill sit on Syncing… (forced retry at 90s, "Sync problem" at 180s). "Sync now" reconnects instead of doing nothing, and the pill menu says why an update is waiting with an Apply now button.
- Tasks: bulk Type / Add a reminder / Clear due date / Select all overdue, reminder offsets (at the time, 15 min, 1 hour, 1 day before), relative presets in the bulk date form, and a Tasks card in Settings. See FEATURES_V137_SYNC_STUCK_AND_TASK_FOLLOWUP.md. Test r137. Not tested on a real iPhone or against the real cloud.

## R138 – Five things HubSpot had that the app did not
- Last contacted and times contacted on every deal (calls, WhatsApp and tickets only — notes and stage changes do not count), with a day chip on deal cards. Closed Won reason to match the Lost reason. Saved segments for Deals. Follow-up cadences: start a named series of steps on a deal and it creates one typed task per step, due in working days with days off skipped, ticking off as you complete them. Going cold: per-stage thresholds and a Going cold filter on Deals. See FEATURES_V138_HUBSPOT_GAPS.md. Test r138. Not tested on a real iPhone or against the real cloud.

## R139 – The won-deals count, and five queue bugs
- Won count: the app had two meanings of "won" — rows on the Won Deals page (46) and deals at stage Closed Won All (93). New `hubLib.wonDeals()` gives one entry per customer from both, merges resolved; the Dashboard and Analytics use it and a tooltip shows the split. `hubLib.won()` and the Won Deals page are untouched. Win rate now divides deals by deals.
- Queue: the deal's recent entries now show in the record panel (promised in R136, never built); notes save on blur and while typing; outcome bars can no longer stack; the Done tab offers a real "Start n tasks"; on a phone the record panel is a collapsible strip. See FEATURES_V139_WON_COUNT_AND_QUEUE_FIXES.md. Test r139.

## R140 – Dark mode is Vercel, and the graphs were rebuilt
- Dark mode now uses Vercel's own measured palette and parts: black page, #0a0a0a cards at radius 12 with a #1f1f1f hairline, #ededed writing, a white primary button, no glow anywhere (the moon is greyed flat, hour rows are hairlines). Settings → Dark mode style: Vercel (default) · Plain black · Warm; nothing was removed.
- Charts (both themes, all through hubCharts): flat fills, 2px line with a hover marker instead of dots, 4 gridlines with abbreviated values, thinned x labels, 17.7K / 1.2M formatting, a real tooltip, Vercel's categorical palette, a useful empty state, Vercel row bars in lists, and delta chips on the Dashboard tiles. See FEATURES_V140_VERCEL_DARK_AND_CHARTS.md. Test r140.

## R141 – Speed and storage
- Storage: the four heavy keys (history 2.3 MB, backups, hourly, smart text) move out of localStorage into IndexedDB behind a getItem/setItem shim, with caps and an archive, a storage meter and a Tidy up button. localStorage was 4.7 MB of a 5 MB cap with ~400 KB left; Supabase and the sync path are untouched.
- Speed: the Deals board builds 40 cards per column instead of all 542 (the cards past the window are never created); hubBus replaces this round's page-wide watchers with one batched observer, hubSched replaces their timers with one scheduler; transitions narrowed from "all", list rows lose their shadow, off-screen columns get content-visibility.
- Fixes: the mini moon no longer floats over the Deals board, Won (month) and the rings read from wonDeals, going cold stops calling every never-contacted deal cold, card heights and the Quick Add overlap. See FEATURES_V141_SPEED_AND_STORAGE.md. Test r141.

## R142 – Four bugs, and one clock for the whole app
- Last contacted was dead: 850 of 878 deal entries are tasks, and R138 only counted calls, WhatsApp and tickets, so 399 of every 400 deals read "never" and every card showed "—". A task now counts as contact; the record breaks the kinds down. Going cold works again.
- Also fixed: the "showing 40 of 100" column label (wrong class), the Quick Add rail still covering the last column, and hubSched running only one job per tick (harmless at five jobs, a timing bomb at sixty).
- One clock and one watcher for the whole app: setInterval of 2000 ms or more is routed into hubSched (55 routed, 24 quick ones left native so the countdown clock keeps its own timer), and a page-wide MutationObserver whose callback ignores its records is routed into hubBus, batched per frame and throttled to 150 ms (16 routed, 33 left alone). Not a line inside those modules changed. Also: the cloud pill rewrote its label and title several times a second to say the same thing (36 of the ~90 idle DOM mutations in ten seconds) and now writes only on change. See FEATURES_V142_BUGS_AND_ONE_CLOCK.md. Test r142.

## R143 — the Day End section (4 Dec 2026)
`FEATURES_V143_DAY_END.md`
- **A closed hour is no longer laid out.** `content-visibility` on the inner body of a collapsed hour. A reflow of the Day End frame measured **50.4 ms with the fix vs 94.9 ms without** — about half. (`source/src/hub/style-51-r143.css`, injected into the fDay frame as `r143Fr`.)
- **Undo, Redo, Sent and the shift badge write only on change** — they were rewriting themselves about once a second. (`fDay/script-30-r128-day.js`, `hub/script-78-r86b.js`, new `setPhase()` in `fDay/script-02-day-main.js`.)
- **Day off fixed:** the badge no longer says "Day off" and "On Shift" at once. It reads "Day off", or "Day off · working" when a shift really is running. `setPhase()` consults `hubOff`, per the standing Friday rule.
- **Hour label made safe, not changed:** an `@supports` fallback so it can never render as nothing, and a solid `#ededed` in the Vercel dark mode. The glow gradient is untouched. My original "transparent text is a bug" diagnosis was wrong and is corrected in the md.
- Still not done: the 679 form controls are still *built* on an empty day (A1 only stops them being laid out); not tested on a real iPhone or against the real cloud.
- Test `r143.test.cjs` (12 checks). Regressions green: `r142`, `r141`, `r140`, `r136`, `check`, `sync2`.

## R144 — every section: privacy, the switch freeze, two data-loss paths (4 Dec 2026)
`FEATURES_V144_EVERY_SECTION.md`
- **URGENT, fixed and deployed: the shipped `index.html` carried 20 real customer phone numbers, 17 customer names and 12 product mentions** in a hardcoded `SEED`, readable with View Source on the public site and in the public repo. Seed replaced with same-shape, contact-free data; 59 test/golden fixtures scrubbed. Checks A1–A4 in `r144.test.cjs` assert the built file stays clean. **Left for the owner: the git history still holds the old copies, and `source/original/…html` (her own export, 92 numbers) is tracked in the public repo — making the repo private fixes both.**
- **The switch freeze, measured and cut 28–64% in all 8 sections** (4.6 s of stutter → 2.4 s). Causes: `hub_r101_off` was read and JSON-parsed **268,640 times** for one Deals-board switch, and `readDays()` re-parsed the whole ~900 KB history **148 times** per switch. Fixes: days-off setting cached (`script-00a-off.js`, with `drop()`, cleared by `set()`, another tab, and a cloud write via `lset`); `readDays` keeps its parse while the stored text is unchanged, with `readDaysFresh()` for the six mutating paths; memoised `tsOf`/`dmNum`/`dmName`/`stageKind`/`mkey` parts. Deals-board storage reads 273,511 → 4,377.
- **Data-loss path 1 fixed:** `loadLocal()` in fDeals dropped every tracker row without a `deal` field and `render()` wrote the filtered list back — 390 rows in an older shape vanished within half a second of opening the page. Unreadable rows are now set aside and written back byte for byte.
- **Data-loss path 2 fixed:** when both the day history and the tracker had changed, `syncNow()` picked one direction and the other side's data was deleted (reachable on any load before the first snapshot, and after a cloud pull). `mergeBothWays()` — the union `initialMerge()` already used — now runs instead. Possibly related to the 6 lost days; unproven.
- **Animations deliberately NOT changed.** 60 forever-running animations and 3 that animate `box-shadow` looked like the cause, but switching them off made no measurable difference (28.0 ms → 25.5/25.9, and both off = 26.4, i.e. noise). Only the glass blur shows a real cost (~26→22 ms/frame); offered as an optional "Reduce blur" switch rather than a default change.
- Still not done: cold start is 6.1 s with real data volumes (needs the file split); `hub_r138_cfg` still read 1,891 times per Deals-board switch; never tested on a real iPhone or against the real cloud.
- Test `r144.test.cjs` (18 checks). Regressions green individually: r143, r142, r141, r140, r136, r134, r128, r122, r119, r116, check, sync2, session, hourly.

## R145 — the file split, and a one-file backup copy (5 Dec 2026)
`FEATURES_V145_FILE_SPLIT.md`
- **The app is no longer one file.** `index.html` **3.92 MB → 1.56 MB** (−60%); the 113 inline `<script>` blocks are concatenated **in their existing order** into **23 content-hashed `app-NN.<hash>.js`** files. Blocks are grouped only where already adjacent, so nothing runs earlier or later than before; plain `<script src>` with no defer/async keeps the execution point; bodies joined with `\n;\n`; the build runs `node --check` on every bundle.
- **Why, honestly: not for speed.** The 6.1 s cold start I quoted three times was my own measurement error (a 4 s `sleep` in my script); the real cold start is ~2.0 s, first paint ~0.4 s. The round stands on two things that need no timing: every deploy currently re-downloads 3.92 MB to every device, and the boot sequence must be splittable before the data stores can move to IndexedDB.
- **First load got ~15% faster anyway**: app usable 1,989 → 1,691 ms (median of 5); first paint unchanged. Bytes on a first load unchanged (~4 MB).
- **What could not move:** the **16 `<style>` blocks `script-84-r93.js` copies into both frames by id** (`hubR93`, `hubR96`, `hubR97`, `hubFocusKill`, `hubR100`, `hubR101`, `hubR112`, `hubR117`, `hubR118`, `hubR128d`, `hubR135`, `hubR140s`, `hubR140c`, `hubR143s`, `hubR92`) — external files would make `getElementById(...).textContent` return nothing and both embedded pages would lose their styling. Guarded by checks B1 and E3. **No script block is read by id** (verified against every JS file; my first two checks of this were wrong). All styles stay inline anyway to protect the cascade; the two `srcdoc` frames (1.06 MB) stay too.
- **`index.full.html`** — the single-file copy, same build stamp, loads no bundles — is produced for emailing/backup (owner's choice), in the deploy folder and the repo root.
- `sw.js` **v7**: hashed bundles served cache-first with no background re-check. `vercel.json`: bundles `immutable` for a year, `index.html` never cached. The update bar still fires (`appupdate.test` green).
- **`CLAUDE.md`'s build instructions were corrected** — following the old ones would now ship a broken app with the 23 `app-*.js` files missing.
- Not verified: **the caching gain itself**, because service workers need HTTPS and the test server is plain HTTP — reasoning from the mechanism, not a measurement. Never tested on a real iPhone or against the real cloud. Old bundles are pruned each deploy (small staleness window). Storage move is still the next round.
- Test `r145.test.cjs` (17 checks). Regressions green: r144, r143, r142, r141, r140, r136, r134, r128, r122, r119, check, sync2, session, hourly, appupdate.

## R146 — Quick Add opening and closing (5 Dec 2026)
`FEATURES_V146_QUICK_ADD.md`
- **Cause found and fixed: one tap on Quick Add called `hubDeals.deals()` 15–19 times**, and each call rebuilds the deal list by walking every entry in the whole history. Opening cost 184–247 ms in `deals()`, closing 122–192 ms. **Now 1–5 ms** for both.
- **`deals()` is cached on its three inputs** (`script-13-deals.js`, `dealsFresh()` keeps the original body): the day history by **object identity** (R144 made `readDays()` return the same object while the stored text is unchanged, so this is exact and free) plus the raw text of `deals_v1` and `dealsTracker_v1`. Any write to any of them changes the key, so a stale list is impossible and there are no invalidation hooks to get wrong. Safe to share because `save()` is private to script-13 and a search for in-memory mutation of a deal's fields across every hub/fDay script found three hits, none on a `deals()` result.
- Felt result, 8 cycles: **blocking time per open+close 608 → 485 ms, worst frame 221 → 161 ms (about 20–27%)**. JS self-time across 4 cycles went from ~500 ms to **32 ms**. Helps the other ~50 `deals()` call sites too (not separately measured).
- **Three wrong guesses, recorded:** (1) the `MutationObserver` on the whole panel subtree in `fDay/script-30-r128-day.js` feeding itself via `syncSel()` — measured zero mutations and zero `deals()` calls while open, no loop; (2) the cost being spread over the open animation — it is all in the click burst; (3) **the glass blur** — one run showed 193→145 ms without it, a second showed it *worse* (172 vs 167, spread 130–305), so it is noise and **her design was left alone**.
- Still open: ~485 ms of blocking remains and is **not** JavaScript; style recalc + layout are only ~51 ms of it, so the rest is paint/compositing, unattributed. One real contributor found but not fixed: opening the panel narrows the Day End page **1100 → 890 px**, relaying out every hour block — making the panel overlay instead of resize would avoid it, but that changes behaviour and is the owner's call. Never tested on a real iPhone.
- Test `r146.test.cjs` (11 checks, including three staleness guards and a field-for-field comparison against a fresh computation).

## R148 – keys that never reached the cloud (sync)
- A key whose cloud row was gone is created again (was stuck for ever); one failing key no longer blocks the others.
- Failed keys retry with a growing wait (5 s up to 5 min) instead of every 3 s.
- Sync check says why a key could not be sent.
- Note: `FEATURES_V148_SYNC_PUSH.md`, test `r148.test`.

## R149 – sync storm guard
- A key pushed 4 times within 60 s is held back (60 s, 2 min, up to 5 min); Sync check says so; Fix now / leaving the app ignore the hold.
- Cause on the real data not found; note `FEATURES_V149_SYNC_STORM.md`, test `r149.test`.

## R150 – page kept refreshing
- Smart rules (`hub_auto2_v1`) are applied in place (no page reload) and re-read when another copy changes them.
- After 3 reloads in a minute the wait grows (20 s up to 5 min) instead of staying at 20 s.
- Note: `FEATURES_V150_RELOAD_LOOP.md`, test `r150.test`.

## R151 – moon loading animation
- The opening screen is an animated moon (full → shadow passes → full, glow pulse; still moon with reduce-motion) and stays until the app has really started (cap 45 s) instead of 2.2 s.
- Note: `FEATURES_V151_MOON_LOADING.md`, test `r151.test`.

## R152 – start-up freeze + Day End moon loader
- Faster start (deal matching indexed, text-learning cached and delayed). Opening screen = Day End moon on black that fills with real loading steps. See FEATURES_V152_START_FREEZE.md.

## R153 – open without waiting for the version check
- Version check at open skipped when done in the last 10 min (saved on device). See FEATURES_V153_LAG_CACHE.md.

## R154 – shared pool (invite only)
- Deal names, HubSpot links and autofill phrases shared between invited accounts; `schema_pool.sql` must be run in Supabase. See FEATURES_V154_SHARED_POOL.md.

## R155 – paste old Day End reports
- Old-format reports (number first, [TAG], [[TYPE] DEAL] tickets) import with deal name, HubSpot link and latest stage matched by deal name. See FEATURES_V155_OLD_REPORT_IMPORT.md.

## R156 – Settings cards redesign
- Icon + title heads, five labelled groups, even spacing, PC cards no longer stretch. See FEATURES_V156_SETTINGS_CARDS.md.

## R157 – shared pool: empty accounts, stage autofill, no Smart text
- Pool carries latest stage, pulls early and on focus, autofill matches name/link and fills stage; Smart text never shared. See FEATURES_V157_POOL_AUTOFILL.md.

## R158 – HubSpot No Response deals imported
- 530 missing No Response deals (name + HubSpot link + stage only) added to the Deals board after a dry run; 74 already there left alone. See FEATURES_V158_HUBSPOT_NO_RESPONSE.md.

## R159 – HubSpot Interested / Demo Completed / Going Live deals imported
- 58 missing deals (name + HubSpot link + stage only) added after a dry run; 318 already there left alone; synced to the cloud. See FEATURES_V159_HUBSPOT_ACTIVE_STAGES.md.

## R160 – HubSpot Closed Won All deals imported (data only)
- 1,953 missing Closed Won All deals added as manual Deals-board deals (name, HubSpot link, stage). Won Deals tracker untouched (129 rows, count 55). Cloud synced. See FEATURES_V160_HUBSPOT_CLOSED_WON.md.

## R161 – Audit: links, stages, Analytics, shared pool
- Pool cap 3,000 -> 20,000 (live pool 3,089 names); Analytics funnel / Missing info skip imported Closed Won All deals; test r161. Open items for the owner listed in FEATURES_V161_AUDIT_LINKS_STAGES_POOL.md.

## R162 – Duplicate finder fixed, merge works, obvious duplicates auto-merged
- Tags ignored, no chained groups (largest 4, was 2,242), 133 ms (was 13.5 s), keeps the most recent deal, auto-merge of obvious duplicates with Undo, `hubDeals.mergeMany`. 44 merged on live data. See FEATURES_V162_DUPLICATE_FINDER.md.

## R163 – Analytics shows true data only
- Imported deals undated (flag `imp`), Analytics entry counts = Dashboard, lost reasons fixed, best hours, missing info, funnel; full test sweep. See FEATURES_V163_ANALYTICS_TRUTH.md.

## R164 – Analytics period bar, December wins, best-hours filters
- Period bar incl. custom range, Won in <month>, best hours by type, entries by type, wins per weekday, win rate, stage-differences Excel. See FEATURES_V164_ANALYTICS_FILTERS.md.

## R165 – Reports section, speed
- 10 reports, any period, saved reports, Excel/CSV/PDF/copy/print; builder row cache; deals read cache. See FEATURES_V165_REPORTS.md.

## R166 – Reports second round
- Day End detailed, Deal history (search), Performance (weekday / hour), report search + topic groups, What-to-include and Download panel. See FEATURES_V166_REPORTS_2.md.

## R167 – Side menu
- Docked left menu on PC, icon rail, new groups, borderless glow; switch in Tools. See FEATURES_V167_SIDE_MENU.md.

## R168 - Quick Add at half screen, moon everywhere, loading sky, lag
See FEATURES_V168_QUICKADD_MOON_LAG.md. Quick Add keeps its side panel + tab when the page is narrow only because the menu is docked; menu folds while Quick Add is open; moon back in all sections; loading screen stars; livelier Day End sky; hubBus watcher throttle; Tasks timer no forced layout.

## R169 - palettes, pool admin
See FEATURES_V169_PALETTES_POOL_ADMIN.md. All 8 palettes checked (PC + phone); Day End moon card red leftovers fixed; shared pool admin: people list, add/remove without a code, automatic sign-up switch (SQL part 2 in schema_pool.sql).

## R170 - pool sync pop-up after paste import
See FEATURES_V170_POOL_SYNC_POPUP.md. Test r170.test.

## R170b - owner set-up as default for new sign-ups
See FEATURES_V170B_DEFAULTS.md. Test r170b.test.

## R171 - star twinkle
See FEATURES_V171_STAR_TWINKLE.md. Test r171.test.

## R172 - side menu top button, themed HR list, hover without pill, twitch fix
See FEATURES_V172_SIDE_MENU_TOP_BUTTON.md. Tests r172, r167, r168.

## R173 - quiet top button, per-area scroll bars, Dashboard box design as base
See FEATURES_V173_BASE_BOX_DESIGN.md. Test r173.

## R174 - Quick Add same at every width, borderless; Won Deals boxes; pulse lag
See FEATURES_V174_QUICK_ADD_SMALL.md. Test r174.

## R175 - no long Close bar, Already in Closed Won All written out, auto ticks
See FEATURES_V175_CLOSE_BAR_AWTEXT_AUTOTICKS.md. Test r175.

## R176 - Close tab back, grey bar gone
See FEATURES_V176_CLOSE_TAB_BACK_GREY_BAR.md. Tests r174, r175.

## R177 - icons auto, ticks by hand
See FEATURES_V177_ICONS_AUTO_TICKS_MANUAL.md. Test r175.

## R178 - four separate buttons
See FEATURES_V178_FOUR_BUTTONS.md. Test r175.

## R179 - auto toggle wordings
See FEATURES_V179_AUTO_TOGGLE_WORDINGS.md. Test r175.

## R180 - revert wordings, icon colour
See FEATURES_V180_REVERT_WORDINGS_ICON_COLOUR.md. Test r175.

## R181 - ticket timer + ticket type picker
See FEATURES_V181_TICKET_TIMER.md. Test r181.

## R182 - Ticket time in Analytics, Reports, Achievements; Analytics lag fix
See FEATURES_V182_TICKET_TIME_ANALYTICS.md. `hub/script-109-r182-tickettime.js` (`window.hubTT`), Analytics card (`ttCard`), report type `tt`, 24 achievements (group Ticket time), ticket pop-down restyled like r92, `wdM` cache in script-53. Test r182.

## R183 - Ticket start time and free time editing
See FEATURES_V183_TICKET_START_TIME.md. Test r183.

## R184 - Break stuck fix
See FEATURES_V184_BREAK_STUCK_FIX.md. calc() in hub/script-39-hr.js (orphanBe), adjust() order check. Test r184.

## R185 - Ticket fixes
See FEATURES_V185_TICKET_FIXES.md. Only fDay/script-31 + style-19. Test r185.

## R186 - Finish at a chosen time, time-only dialog
See FEATURES_V186_TICKET_FINISH_TIME.md. Only fDay/script-31. Test r186.

## R187 - Paste import: peer Day end report template
See FEATURES_V187_PEER_TEMPLATE_IMPORT.md. Template parsed into hours/sections, phone numbers dropped, deal name fuzzy-matched to HubSpot link + latest stage. Test r187.

## R188 - Shared pool for added accounts
See FEATURES_V188_POOL_FOR_ALL_USERS.md. Test r188.

## R189 - New sign-ups start with the owner settings
See FEATURES_V189_DEFAULT_SETTINGS.md. Test r189.

## R190 - New app icon
Compass-dial artwork from the owner = source/cloud/logo.png; build.py regenerates all icons from it (icon links now ?v=3). Needs reinstall / re-add to home screen to refresh the installed icon.

## R191 - Phone remake (moon top, night-sky bottom, glass Day End pager)
See FEATURES_V191_PHONE_REMAKE.md. Phone only. Hub: script-111-r191-phone.js + style-56; Day End: fDay script-32 + style-20. Test r191.

## R192 - Phone Day End full screen
Phone, Day End only: no bottom bar, search icon, bigger moon + more stars, time left on the moon, shift start/end in the moon pop-up, page titles in section colours, 7-page swipe cycle incl. Log, no Quick Add pop-ups, dark borderless boxes, fits without scrolling. Other sections keep the normal phone UI. Test r192.test. Not tested on a real iPhone.

## R193 - Phone Day End clean-up
Undo/Redo small above Add, Recent deals hidden, no bottom bar in any phone section (menu + search icons instead), plain clock text on the moon, moon glow line removed, Log page = day/hour selectors + that hour's entries, new Reports page, single Deal breakdown title. Test r192.test / r191.test. Not tested on a real iPhone.

## R194 - Phone fixes
Moon behind pages, dots removed, Undo/Redo hidden, copy hold-to-clear works on touch + iPhone haptic, Day End hour list look on all hour selects, phone skin for other sections (title row, glass), stage autofill after clearing / new deal, native iPhone picker blocked while touching our pickers. Test r194.test. Not tested on a real iPhone.

## R195 - HubSpot Waiting on Contact import
98 missing deals added to the Deals board (stage Waiting on Contact, HubSpot link). Data only, no code. See FEATURES_V195_HUBSPOT_WAITING_ON_CONTACT.md.

## R196 - Idle load
Moon redraw skipped when the moon is hidden (hub + Day End). Pool verified. See FEATURES_V196_IDLE_LOAD.md.

## R197 - Analytics blank on iPhone
Risky R194 rules removed, safe-area var in all phone sections, 5-tap error log on the section title. See FEATURES_V197_ANALYTICS_BLANK_AND_LOG.md.

## R198 - No double pickers on iPhone
App picker no longer focuses date/time/month boxes on phone, focus() is a no-op for them in phone mode, native boxes untouchable (pointer-events none), tap found by position. Test r198.test. See FEATURES_V198_NO_DOUBLE_PICKERS.md.

## R199 - phone moon, stars, palettes, Log layout
See FEATURES_V199_PHONE_MOON_STARS_PALETTE.md. Idle-load reduction only partly done.

## R200 - big phone moon, palette popup, glowing Add
See FEATURES_V200_BIG_MOON_PALETTE_BUTTON.md.

## R201 - borderless moon, darker sky, borderless Add
See FEATURES_V201_MOON_SKY_ADD.md.

## R202 - moon surface + sky quality
See FEATURES_V202_MOON_SKY_QUALITY.md.

## R203 - Deals stage pages
See FEATURES_V203_DEALS_PAGES.md.

## R204 Smooth moon, slow stars, copy button size
See FEATURES_V204_MOON_STARS_COPY.md. Chromium only; paste glitch not reproduced.

## R205 Deals/Tickets layout, separate sections, HR swipe
See FEATURES_V205_DEALS_TICKETS_LAYOUT.md.

## R206 Ticket link box, scroll fixes, HR top, Deals list overlap
See FEATURES_V206_TICKET_LINK_SCROLL_FIXES.md.

## R207 - Lag and freeze fixes (see FEATURES_V207_LAG_FIXES.md)
- Phone label scan checks each element once; Deals read paths use the cached copy; "days ago" and going-cold cached; card name index lazy; star sky slower frame gap.

## R208 - HR & Time redesign (see FEATURES_V208_HR_REDESIGN.md)
- Grouped HR navigation, new header, Calendar page (week / 2 weeks / month), new Dashboard, shared HR stylesheet; sky/moon pause while HR is open.

## R209 - Work sections restyle (Tasks, Deals, Tickets, Won Deals, Lost Deals, Reports)
- Shared toolbar pill row, two-line deal names, Lost tiles grid, Reports chips scroll, Tasks phone header, Won Deals compact header + phone jump chips. See FEATURES_V209_WORK_SECTIONS.md.

## R209 part 2 - moon photo, clock sheet, no Won reason pop-up, card design
- See FEATURES_V209_WORK_SECTIONS.md Part 2.

## R210 - Reports in reference-app style, Day End attendance in HR Calendar, phone suggestion list
- See FEATURES_V209_WORK_SECTIONS.md Part 4.

## R211 - phone layout only on phones
- See FEATURES_V209_WORK_SECTIONS.md Part 6.

## R212 - new sign-ups see all shared deal names in autofill
- See FEATURES_V209_WORK_SECTIONS.md Part 7.

## R213 - shared pool shares every link, new items shared by themselves
- See FEATURES_V209_WORK_SECTIONS.md Part 8.

## R214 - copied text pastes in the default font
- See FEATURES_V209_WORK_SECTIONS.md Part 9.

## R215 - Day End desktop: Needs you, hour chart, layout
- See FEATURES_V215_DAY_END_DESKTOP.md.

## R216 - copied text in the default font, second pass
- See FEATURES_V216_PLAIN_COPY.md.

## R217 Shared pool auto-join
See FEATURES_V217_POOL_AUTOJOIN.md. Test r217. Owner must re-run schema_pool.sql.

## R218 Day End: Needs you card removed (owner request). Test r215.

## R219 Shared pool autofill for new accounts (Compact + Recent off now keeps the list; Matches row includes shared names). Test r219.

## R220/R221 Account switch never uploads the other account data; Quick Add settings + deal list permanent for all accounts. Tests r220, r219.

## R222 – merged Calls / WhatsApp / Tickets lines
Stage + time merged into deal name and notes on pasted support lines are split back (stored data + paste import). See FEATURES_V222_MERGED_SUPPORT_LINES.md.

## R223 – one name list + all-days backups
Browser list removed (only the app list, black + glow, shared names included); Quick Add permanently Compact; every backup is an All days report. See FEATURES_V223_NAME_LIST_AND_BACKUPS.md.

## R224 – Update now button
Add-button look, instant Updating... / Updated feedback. See FEATURES_V224_UPDATE_BUTTON.md.

## R225 – black pop-downs
All `.r92-pop` pop-downs pure black; deal-name list = Deal stage selector design. See FEATURES_V225_DROPDOWN_BLACK.md.

## R226 – old template import match
`tplFind` (fDay/script-02) fuzzy match also covers deal names of 5 characters ("univia" finds "univa"). Ambiguous or unknown names stay unlinked. Test `r226`. See FEATURES_V226_TEMPLATE_IMPORT_MATCH.md.

## R227 – fixed shift overtime
HR setting `fixed` {on, s, e} (default off). When on, overtime = every second worked after the fixed end (breaks after it taken off) in HR, Day End exports (hour headers `· Overtime`), Reports Day End summary column and the moon countdown. Test `r227`. See FEATURES_V227_FIXED_SHIFT_OVERTIME.md.

## R228 – Time clock pop-up
Punch times in the Time clock pop-up are editable (pencil); the ring is a mini moon (`hubMoonDraw`). Test `r228`. See FEATURES_V228_TIME_CLOCK_POPUP.md.

## R229 – chat-app paste
Totals footer of one pasted part no longer stops the import; hours before the first date header take that date. Test `r229`. See FEATURES_V229_CHAT_PASTE.md.

## R230 – Clock out on Copy + overtime fix
See FEATURES_V230_AUTO_CLOCKOUT_OVERTIME.md. Worked weekdays outside the saved work week no longer count as all overtime; copying today's report clocks you out.

## R231 – Custom colour picker
See FEATURES_V231_CUSTOM_COLOUR.md. A Custom option (any colour, shade, optional second colour for a gradient) next to the 8 palettes; tested across all sections on PC and phone with lag budget.

## R232 – second colour as gradient with the first
See FEATURES_V232_SECOND_COLOUR_GRADIENT.md. Second colour never alone; override sheet `#r232g` built from the page CSS by hub/script-114. Test r232.

## R234 – Won Deals menu number
See FEATURES_V234_WON_BADGE.md. updateBadge uses hubLib.won(). Test r234.

## R235 – gradient colours, moons, sign-in
See FEATURES_V232_SECOND_COLOUR_GRADIENT.md (R235). Test r235.

## R236-R239 - second colour fixes
- R236 black/grey picks have no hue; R237 moon + own-colour items (Tasks/WhatsApp/Tickets/Other, deal stages) keep their colours; R238 moon glow carries the gradient; R239 moon glow no square + follows moon per frame, palette popup keeps its colours, Filter label on hover only. See FEATURES_V232_SECOND_COLOUR_GRADIENT.md and FEATURES_V239_MOON_FILTER_PALETTE.md.

## R240 - moon colours baked into the glow (no lag, no leak). See FEATURES_V239_MOON_FILTER_PALETTE.md.

## R241 - own-colour auto detection, soft holes, whole-moon gradient, leak detector. See FEATURES_V239_MOON_FILTER_PALETTE.md.

## R242 - No boxes round buttons and the moon
Tight soft holes (3 px) for own-colour items; moon edge blends into the page gradient. See FEATURES_V242_NO_BOXES.md.

## R243 - Soft elliptical holes, text-only holes, moon not an own-colour box
See FEATURES_V243_SOFT_HOLES.md.

## R244 - Seamless glows, moon glow with both colours
Only status colours keep their own colour; blue/cyan/violet/pink glows follow the gradient; moon hole covers the glow. See FEATURES_V244_SEAMLESS_GLOWS.md.

## R245 - No oval behind colour popup, borderless date pill
See FEATURES_V245_NO_OVAL_DATE_PILL.md.

## R246 - No circle round the hub moon
See FEATURES_V246_MOON_ABOVE_COLOUR_LAYER.md.

## R247 - Day End moon pulse carries both colours
See FEATURES_V247_MOON_PULSE.md.

## R248 - Second colour as bright as first; moon still, glow pulses
See FEATURES_V248_SECOND_COLOUR_BRIGHT_GLOW.md.

## R249 - Second colour toned down
See FEATURES_V249_SECOND_COLOUR_TONED_DOWN.md.

## R250 - Copy buttons paste in the chat font
Formatted + plain clipboard on all copy buttons (script-112). See FEATURES_V250_COPY_FONT.md.

## R251 - Entries by hour chart
Stacked by type, usual tick, shift/miss shading, goal line, week heat map. See FEATURES_V251_HOUR_CHART.md.

## R252 - Hour chart calmer look
One-colour bars with hover type colours, ghost usual + Show usual, faint goal line, simpler week map. See FEATURES_V252_HOUR_CHART_LOOK.md.

## R253 - Hour chart info line + glow
Hover details on the header line, round blended glow, goal glow line, numbers on the whole week map. See FEATURES_V253_HOUR_CHART_INFO.md.

## R254 - Hour chart glow only on the bar
No surrounding glow; goal bars glow themselves. See FEATURES_V254_HOUR_CHART_GLOW.md.

## R255 - Goal bars pulse
Whole bar pulses softly when the goal is reached. See FEATURES_V255_GOAL_PULSE.md.


## R256 - Rocket loading screen + stronger goal-bar glow
- Loading screen: bigger moon (150-280 px), medium red/white rocket circles the moon and lands on top while the app loads, stars in three layers turn with the rocket and slow down as it lands, dust + moon flash + lit window on touchdown, tap to skip, quick mode on reloads, still rocket under reduced motion.
- Hour chart: bars that reached the goal glow clearly more and breathe like the moon (`r256Goal`).
- Files: `source/tools/r256_loader.js`, `source/tools/build.py`, `source/src/fDay/style-21-r215-desktop.css`. Test `r256`. See `FEATURES_V256_ROCKET_LOADER.md`.

## R257 - Loading screen polish (FEATURES_V257_LOADER_POLISH.md)
Rocket flies under Reduce Motion, elliptical orbit behind/in front of the moon, exhaust sparks, landing hover/hop/antenna, brighter moon + landing pulse, rocket light on the moon, palette colours, shooting stars, warp streaks, big soft stars, hand-off into the Day End moon, haptic tap. Test r256.

## R258 - Orbit rocket (FEATURES_V258_ORBIT_ROCKET.md)
Hour goal reached: bar becomes a rocket, orbits the Day End moon, lands; same for every later entry. Add rocket redesigned (palette rocket, lap, landing). Shooting stars in the Day End sky. Test r258.

## R259 - Goal rocket tiers (FEATURES_V259_GOAL_TIERS.md)
Light trail ring, shockwave (goal hit + every 5th entry after it) with star wave, bar glow hand-off, rising tone + chime, day tiers T1-T5 by goal hours reached today (more rings, twin trail, bloom, halo, burst, shooting stars). Test r259.

## R260 - Goal rocket tier upgrades T1-T8 (FEATURES_V260_TIER_UPGRADES.md)
Rocket upgrades (flame, boosters, halo, bigger), escort rockets from the bars of earlier goal hours, one moon ring per goal hour, figure-eight / double-loop orbits, constellation, comet, moon colour wash (second colour, or white-hot tint on one-colour palettes), counter burst, tiers 6-8, day-end finale, rising chord, tier bell. Test r260.

## R261 - Scroll to the moon on goal (FEATURES_V261_REVEAL_MOON.md)
When an entry reaches the hourly goal and the moon is not in view, the page scrolls up to the moon first, then the show plays. Leak and lag check done. Test r261.

## R262 - Gothic rocket + rocket sounds (FEATURES_V262_GOTHIC_ROCKET_SOUNDS.md)
Cathedral hull, buttress fins, ember flame, tier pinnacles / shards / crown, T8 ghost twin. Bell and chime replaced by launch roar, retro hiss, touch-down thud, shockwave boom and a ring twinkle. Test r262.

## R263 - Rockets on theme
Original silhouette, dark tinted borderless hull with blind gothic tracery in the orbit engine, loading screen and Add flight; spikes, crown, halo, porthole and windows removed. See FEATURES_V263_THEME_ROCKET.md.

## R264 - Ticket goal
Tickets mode goal is at least 1; 15+ minutes of ticket time in an hour counts as 1 ticket. See FEATURES_V264_TICKET_GOAL.md.

## R265 - Ticket hour bar
Faint purple pulsing bar at the goal line for hours with a ticket (or 15+ min ticket time); counts as goal met and as an upgrade. See FEATURES_V265_TICKET_BAR.md.

## R266/R267 - Ticket time pop-up, finish rocket, copy-button font
Time pop-up on ticket Start/Pause/Finish (setting, default on), rocket tier per finished ticket, copy buttons give formatted font without size. See FEATURES_V266_TICKET_TIME_POPUP_ROCKET.md.

## R268 - Moon counter hover card + meteor
- Hover (tap on phone) card on the moon counter with Tasks / Calls / WhatsApp / Tickets / Other counts; after a 0.5 s+ look the pill turns into a meteor that circles and crashes into the moon. Switch: Settings > Rocket > Counter meteor. Files: fDay/script-29, script-34, style-17, hub/script-96; test r268. See FEATURES_V268_COUNTER_HOVER_METEOR.md.

## R269 - Phone: Hours page, half-moon rings, asteroid counter, show on the header moon
- Phone only. Hours page in the Day End pager; rings girdle the header moon cap (one per goal hour); entry counter = orbiting asteroid with tap card and crash; orbit engine draws on a hub canvas over the header moon. Files: fDay/script-32/33/34, style-20, hub/script-111/115, style-65; test r269. See FEATURES_V269_PHONE_HOURS_AND_HALF_MOON_SHOW.md.


## R270 - phone orbit path, moonlets, roomy Hours page, star twinkle + shooting stars
Phone only. Asteroid and shows go behind the header moon and over the screen; one moonlet per goal hour instead of rings; Hours page = rows with tiles and tap breakdown; stars twinkle faster with flares and shooting stars (sizes untouched). See FEATURES_V270_PHONE_ORBIT_MOONLETS_HOURS_STARS.md. Test r270.


## R271 - phone asteroid redesign (rough stone)
Canvas rock with lumpy shape, craters, fixed light from the moon, rim light, dust trail. Phone only. See FEATURES_V271_PHONE_ASTEROID_REDESIGN.md.


## R272 - phone moonlet and asteroid interactions
Flick (speed + direction), throw at the moon, rim swipe spins moonlets, near miss + chain reaction, asteroid heat and cracks, moonlet capture + goal wave, haptics + sounds; all work with Reduce Motion. See FEATURES_V272_PHONE_MOONLET_ASTEROID_INTERACTIONS.md. Test r272.


## R273 - phone free drag, slingshot, big moon hit, moonlet hits, bigger realistic asteroid
Drag and flick the asteroid / moonlets anywhere, gravity, bounce, return; hold + pull = slingshot (brighter, smoke, fire); 3-tier moon hit with freeze, rings, scar, orbiting chips; moonlets knocked, chained, thrown, hour label, overload; combo; 44 px tumbling rock. Phone only, works with Reduce Motion. See FEATURES_V273_PHONE_FREE_DRAG_SLINGSHOT_BIG_ASTEROID.md. Test r273.

## R274 - phone: round meteor, bigger, hold no longer copies the number
See FEATURES_V274_PHONE_METEOR_AND_HOLD_FIX.md. Phone only. Not tested on a real iPhone.

## R275 - phone: effects round 2 (48-58) + meteor shape
See FEATURES_V275_PHONE_EFFECTS_ROUND2.md. Phone only. Not tested on a real iPhone.

## R276 - phone: hold arms the slingshot + haptic
See FEATURES_V276_PHONE_HOLD_SLINGSHOT.md. Phone only. Not tested on a real iPhone.

## R277 - phone: double tap = slingshot, tap on moved asteroid, picks noted
See FEATURES_V277_PHONE_DOUBLE_TAP_AND_NOTES.md. Phone only. Not tested on a real iPhone.

## R278 - phone: hold arms the slingshot, no swipe out of Day End
See FEATURES_V278_PHONE_HOLD_AND_NO_DAY_SWIPE.md. Phone only. Not tested on a real iPhone.

## R279 - phone loading screen to Day End moon hand-over
Loading moon starts bigger on phone, grows into the Day End moon (bottom half aligned), rocket takes off and laps it, glow pulse on arrival. Phone only. See FEATURES_V279_PHONE_LOADING_HANDOVER.md. Test r279. Not tested on a real iPhone.

## R280 - manual Website -> Signup merge
Duplicate deals > Website -> Signup: row per [WEBSITE] deal, best [SIGNUP] matches (short names too), search, one-tap merge keeping the Signup deal, undo. Never automatic. See FEATURES_V280_WEBSITE_SIGNUP_MERGE.md. Test r280.

## R281 - copy font
Copied text carries the app font (Sora) instead of Segoe UI. Font name only, no size. Tests r214, r216, r123.

## R282 - Asteroid tiers (phone only)
Asteroid look, size, sounds, hit thresholds, trails and chains change with the tier (hours at goal today, 0-8); level-up flash, tier badge, card shows next tier. See FEATURES_V282_ASTEROID_TIERS.md. Test r282.

## R283 - Moonlet upgrades (phone only)
Gold / purple-blink moonlets, own craters, edge light, trails, spring-back bell, chips, lane swaps, alignment chord, perfect-day ring, Reports Moonlets line. See FEATURES_V283_MOONLETS.md. Test r283.

## R284 - Swipe-back fix, Hours scroll hardening, moonlet texture (phone)
See FEATURES_V284_SWIPE_BACK_AND_HOURS_SCROLL.md. Tests r284, r283.

## R285 - Asteroid and moonlets on the computer
Desktop Day End moon box: asteroid + moonlets, drag/flick/hold-slingshot, box edge cracks and breaks (10 s heal), Quick Add and typed boxes are walls, 7 s idle = meteor, Ctrl sends them home, Settings switch (on). Copy text bolder (600). See FEATURES_V285_DESKTOP_ASTEROID.md. Tests r285, r285perf.

## R286 - Smaller asteroid on computer, impact sounds
Asteroid x0.62 on computer only; hit sounds = rock impacts instead of bell pings (computer and phone). See FEATURES_V286_SMALLER_ASTEROID_IMPACT_SOUNDS.md.

## R287 - Android scroll fix
Day End phone pages: overflow-x clip instead of hidden on html + body (Android Chrome dead-scroll). Cause not reproduced; see FEATURES_V287_ANDROID_SCROLL.md.

## R288 - Copy text not bold
Copy weight back to 400 (was 600 from R285). See FEATURES_V288_COPY_NOT_BOLD.md.

## R289 - Scroll glitch with the meteor on the computer (suggestions only)
- Cause found: the Day End top / bottom wall adds the scroll speed to the meteor, so the tail becomes a long fan of rays. Suggestions 1-13 in `FEATURES_V289_SCROLL_METEOR_SUGGESTIONS.md`. Nothing built.

## R290 - Approved scroll picks + tier ideas (noted only)
- Approved: 1-6, 8 (with the ceiling break-through note), 9, 10, 11, 13. Not 7. Tier ideas 14-32 for meteor and moonlets, phone + computer, in `FEATURES_V290_SCROLL_PICKS_AND_TIER_IDEAS.md`. Nothing built.

## R291 - Approved picks round 2 + pick 8 plan (noted only)
- Approved: 12, 14-24, 26, 28, 29 (plus V290 list). No: 27, 30, 32. 25 unanswered. 31 = ideas. Pick 8 plan and ideas 33-46 in `FEATURES_V291_APPROVED_PICKS_AND_MORE_IDEAS.md`. Nothing built.

## R292 - Approved picks round 3, rocket tiers, milestones, break-through per tier (noted only)
- Approved: pick 8 steps 1-6, 31, 33-35, 37-40, 42. No: 36, 41, 43, 46. Unanswered: 25, 44, 45. Ideas 47-71 in `FEATURES_V292_ROCKET_TIERS_MILESTONES_BREAKTHROUGH.md`. Nothing built.

## R293 - Scroll break-through, tier upgrades, milestones (built)
- Scroll fix (bounce once, break through, ride with the page, no kick, Settings switch + size), meteor + moonlet tier upgrades, rocket tier extras, entry milestones 50 / 100 / every 10, break-through per tier. See `FEATURES_V293_SCROLL_TIERS_MILESTONES_BUILD.md` for what is done and not done. Test `r293`. Not tested on a real iPhone / PC mouse.

## R294 - Crash per tier + crash sounds (built)
- Crash into the moon grows and changes per tier; bell-like tones replaced by crash/debris sounds. See `FEATURES_V294_CRASH_PER_TIER.md`. Test `r293`. Not tested on real devices.

## R295 - Loop, chain crash, scroll debris and rocket visibility fixes
- T8 flight no longer repeats (twin flag), pushed moonlets pass through (chain depth), crash limit for knocked asteroid, debris cooldown, rocket halo. Suggestions 1-12 in FEATURES_V295_LOOP_CHAIN_SCROLL_FIXES_AND_SUGGESTIONS.md (not built). Test r295.

## R296 - Asteroid stays on screen while scrolling
- Ceiling pushes the free asteroid down, floor pushes it up; no break-through by scrolling. See FEATURES_V296_SCROLL_PUSH_AND_DESKTOP_APP.md. Test r293 updated.

## R298 - Picks noted and plan (no code)
- See FEATURES_V298_APPROVED_PICKS_AND_PLAN.md.

## R299 - Picks noted and plan (no code)
- See FEATURES_V299_PICKS_POWER_SECTIONS_CURRENCY_PLAN.md.

## R300 - Power, points, fire, section damage, stacking (built)
- See FEATURES_V300_POWER_POINTS_FIRE_DAMAGE_BUILD.md.

## R301 - LobbyMind analysis and smoothness suggestions (no code)
- See FEATURES_V301_LOBBYMIND_SMOOTHNESS_SUGGESTIONS.md.

## R302 - Numbered suggestions 21-50 (LobbyMind pass 2 + UI Pro Max)
Suggestions only, nothing built. See `FEATURES_V302_NUMBERED_SUGGESTIONS_LOBBYMIND_UIPRO.md`.

## R303 - Picks on V301/V302 + ideas 51-70
Noted only, nothing built. See `FEATURES_V303_PICKS_AND_IMPROVEMENTS.md`.

## R304 - Picks on ideas 51-70
Noted only. See `FEATURES_V304_PICKS_ON_51_70.md`.

## R305 - Picks on D1-D24 + shop suggestions
Noted only. See `FEATURES_V305_SHOP_AND_UPDATE_PICKS.md`.

## R306 - Shop picks S1-S24
Noted only. See `FEATURES_V306_SHOP_PICKS_AND_DISCUSSION.md`.

## R307 - Tree / themes / crates picks
Noted only. See `FEATURES_V307_TREE_THEMES_CRATES_PICKS.md`.

## R308 - Skill tree redesign picks
Noted only. See `FEATURES_V308_SKILL_TREE_REDESIGN_PICKS.md`.

## R309 - Tree picks + crate discussion
Noted only. See `FEATURES_V309_TREE_PICKS_AND_CRATE_DISCUSSION.md`.

## R310 - Answers Y/Z + special upgrades
Noted only. See `FEATURES_V310_ANSWERS_Z_AND_SPECIAL_UPGRADES.md`.

## R311 - Picks P/TS/SH/TH/CR
Noted only. See `FEATURES_V311_PICKS_P_TS_SH_TH_CR.md`.

## R312 stage 1 - economy core + shop
Shop in top bar and side menu, balance from points, skill points, 14 items, preview, wishlist, weekly deal, undo. See FEATURES_V313_STAGE1_SHOP_ECONOMY.md.

## R313 stage 2 - skill tree + asteroid skills (Split, Multiply, Shatter)
See FEATURES_V314_STAGE2_TREE_ASTEROID.md.

## R315 stage 5 - crates core
See FEATURES_V315_STAGE5_CRATES.md.

## R316 stage 9 - desktop app shell (not built)
See FEATURES_V316_STAGE9_DESKTOP_APP.md.

## R317 stage 4 - portal gun
See FEATURES_V317_STAGE4_PORTAL_GUN.md.

## R318 smoothness (part) + tiers tab
See FEATURES_V318_SMOOTH_AND_TIERS.md.

## R319 – Themes, first four
Minimal, Crystal, Art Deco, Gothic as shop items (shapes only). See FEATURES_V319_THEMES_FIRST_FOUR.md.

## R320 – Meteor call, Exit shower, Crate luck, Theme discount, Longer undo
See FEATURES_V320_TREE_ECONOMY_METEORS.md.

## R321 – Shard forge, reroll, layaway, shelf, loadouts, Pin orbit
See FEATURES_V321_TREE_SHOP_EXTRAS_PIN.md.

## R322 – More themes, tier timeline in Analytics
See FEATURES_V322_THEMES_AND_TIER_TIMELINE.md.

## R323 – Rocket extras, ability items, pull skills, desktop app extras
See FEATURES_V323_ROCKET_ABILITIES_PULL_DESKTOP.md.

## R324 – Fix: tier data read the Day End days correctly
See CLAUDE.md R324.

## R325 – Tree complete, collection, walls, tier specials, catalogue, smoothness round 2
See FEATURES_V325_TREE_COMPLETE_WORLD_SMOOTH.md.

## R328 - Shop box design, section cracks removed
See FEATURES_V328_SHOP_LOOK_REMOVE_CRACKS.md

## R329 - Shop organised, rarity glow
See FEATURES_V329_SHOP_ORGANISED_RARITY_GLOW.md

## R330 - Skill tree sky, prices, daily skill points
See FEATURES_V330_SKILL_TREE_SKY_AND_COSTS.md

## R331 - Skill tree new nodes and joints (suggestions only)
See FEATURES_V331_SKILL_TREE_NEW_NODES_AND_JOINTS.md

## R332 - Search: Notes only filter
See FEATURES_V332_NOTES_SEARCH.md

## R333 - Skill tree picks and feature-level plan (noted only)
See FEATURES_V333_TREE_PICKS_AND_NEW_FEATURE_PLAN.md

### R334 - Skill tree picks round 2 (noted only)
Picks on V333 proposals, existing-skill fixes E1-E31, points per level. Nothing built. See `FEATURES_V334_TREE_ANSWERS_ROUND2.md`.

### R335 - Prices by place, goal shards, asteroid card
Skill price = place in branch + 1 (II = 1, III = 2, portal gun 10), 0.25 point per goal hour, card rows fixed. New skills not built. See `FEATURES_V335_PRICES_SHARDS_CARD.md`.

### R336 - Daily shop, ticket-hour shards
Daily tab (9:00 reset, rarity by day, crates for sale), ticket hours give 0.25 skill points, suggestions U1/U3/U4/U8/U10 and questions. See `FEATURES_V336_DAILY_SHOP_SHARDS_AND_SUGGESTIONS.md`.

## R337 – Shop layout, skill order, portal gun upgrades, daily shop prices
See FEATURES_V337_SHOP_LAYOUT_TREE_ORDER_PORTALS.md. Built: shop rail + categories + rarity filter + small cards, moving legendary/mythic icons, working View, full-size skill tree, skill order, portal colour replace + Shift+1 + side-menu tool, Stable portals / Portal chain / Mothership ring / Collapse, daily shop prices by average day. Test r337.

## R338 – Windows app local file storage
Data of the Windows app is kept in files (userData/store) with a daily copy; see FEATURES_V338_DESKTOP_LOCAL_STORAGE.md. Not tested on a real Electron build.

## R339 – Windows app offline
Pages bundled + downloaded updates, cloud sync when online; see FEATURES_V339_DESKTOP_OFFLINE.md. Not tested on real Electron.

## R340 – answers D1-D11, rare item suggestions, installer workflow
See FEATURES_V340_DISCUSSION_ANSWERS_AND_RARE_UPGRADES.md. Workflow not run yet.


## R341 (21 Dec 2026)
Portal gun visible + dotted aim line + bolt, Reverse flow and Mirror (tree p10 / p11), shop Sky tab: Singularity (live collapse + badge), Day replay (30 s film), Expedition (50 points, 30 min), Raid defence (n + n x n foes). Details and not-built list: FEATURES_V341_PORTAL_GUN_AIM_SKY_RAIDS.md. Test r341.


## R342 (21 Dec 2026)
NOTED ONLY: gun look options 1-4 + improvements G1-G10, explanations of R9 / R14 / R15, open discussions. FEATURES_V342_GUN_LOOKS_IMPROVEMENTS_AND_NOTES.md.

## R343 - Portal repair plan + gun image (notes only)
Read-only check of the portal code against her repair plan; findings, conflicts and build order A-D in `FEATURES_V343_PORTAL_REPAIR_PLAN_AND_GUN_IMAGE_NOTES.md`. Nothing built.

## R344 - Portal repair, new gun, G5, mythics (built)
Swept both-sided directional portals, Event Horizon rings, original black gun, G5 colour switch, Pulsar / Seed moonlet / Mirror gate. See `FEATURES_V344_PORTAL_REPAIR_GUN_MYTHICS.md`.

## R345 - Codex + Claude working together (docs only)
`AGENTS.md` (rules for Codex, points to CLAUDE.md), `CODEX_SETUP.md`, `CODEX_FIRST_TASK.md`. Branch rules: Codex only on `codex/*`, never `main`; only Claude builds and deploys. No app code changed.

## R346 - Quick Add keeps its normal size in a narrow PC window (built, PC only)
Windows of 820 px or less on a PC keep the 350 px side Quick Add (own panel and the sheet over other sections) instead of the stretched phone sheet. Phone unchanged. See `FEATURES_V346_PC_NARROW_QUICK_ADD.md`.

## R347 stage 1 - approved UI: card press, saved tick, menu glow, menu groups
`hub/script-141-r347-ui.js`, `hub/style-70-r347-ui.css`, test `r347`. See `FEATURES_V347_APPROVED_UI_IMPROVEMENTS.md`. Stages 2-3 pending.

## R347 stages 2-3 - approved UI: toolbar More, phone mini header, section strip, card open/close/rearrange, transitions, swipe follows finger, tab streak, stars, rocket loader
`hub/script-142`, `script-143`, `style-71`, `style-72`, `fDay/script-37`, tests `r347b`, `r347c`. See `FEATURES_V347_APPROVED_UI_IMPROVEMENTS.md`.

## R348 - crash net + idle load (`FEATURES_V348_CRASH_NET_AND_IDLE_LOAD.md`)
- `geo()` / `lw()` / `lh()` cached (no per-frame forced style recalculation); lighter mode after a detected crash (`hub_r348_log`, `hubR348`); test `r348`. Crash cause not confirmed; not tested on a real iPhone.

## R349 - Shop showroom + 20 new looks
Showroom screen (starfield, big item view, real-item cards, Compare, rotate, Try effect, equip transition, Collection markers), 6 Common / 7 Rare / 7 Epic looks (asteroids, rockets, moonlets, portal skins) drawn by one shared painter library and used in the app (asteroid / moonlet overlay, rocket hull / flame / trail, portal surface) with impact / launch / traversal reactions. Details and honest status: `FEATURES_V349_SHOP_SHOWROOM.md`. Tests `r349`, `r349rt`. Not tested on a real device.

## R351 - Shop and rarity improvements (part 1)
See FEATURES_V351_SHOP_EFFECTS_IMPROVEMENTS.md: Stormheart alignment fix, preview Pause / +10 s / Back, sort, zoom / pause / slow / reset, descriptions, Daily countdown, remembered selection, frame-budget tests. 120 of 170 items not built.

## R351b - Legendary / Mythic part 1
See FEATURES_V351_LEGENDARY_MYTHIC_PART1.md: stage system + 3 asteroids; unlock economy undecided; most of the brief not built.

- R351 part 3: first slice of items 201-280 (Solar shutters, Abyssal sequence + fragments, World cutaway, locked unlock label). See FEATURES_V351_ITEM_QUALITY_201_280.md. Most of 201-280 NOT built.

- R352: owner decisions recorded (remodel 1-165, entry-based stages, Crescent cannon gun). Nothing built yet. See OWNER_DECISIONS_SHOP_REMODEL_AND_PORTAL_GUN.md

## R352 (Round 352)
- Remodel of all old asteroid / rocket / moonlet / portal / title / ability / theme looks, 8 new looks, entry-based stage progress, Crescent cannon + skins. See FEATURES_V352_REMODEL_PROGRESS_GUN.md (status lists what is not done).

## R353 - New default looks (asteroid, moonlets, rocket)
Built behind switch `hub_r352_def` (Settings > Rocket). Default portal not switched. See `FEATURES_V353_DEFAULT_LOOKS.md`.

## R354 skin tiers
Per-skin T0-T8 engine (`hubR354`), default looks switch removed, default portal new look, showroom tier preview. See FEATURES_V354_SKIN_TIERS.md. Not tested on a real device.

## R355 skill tree remodel (first slice)
Per-skill on/off, rebindable Magnet key, skill guide + overview + history, practice window (30 skills), skin-wearing pieces, Boost III wake. Most of items 1-250 not built; see FEATURES_V355_SKILL_TREE_REMODEL.md.

## R356 – remaining 23 Legendary / Mythic items
Items 3-5, 7-10, 19-34 as staged crate items (3 / 5 stages), next-stage text, stage compare, Collection line, item sounds. Script `hub/script-155-r356-legendary2.js`, test `r356`. Stage unlock price undecided (stages 2+ locked). Not tested on a real device. See `FEATURES_V356_LEGENDARY_MYTHIC_REST.md`.

## R358 – skill tree Economy / Collection previews
Read-only panels in the tree for e1-e6, f1-f4 (odds, prices, undo list, forge, reroll, layaway, slots, shelf, loadout names + preview). `hub/script-156-r358-tree-info.js`, test `r358`. Most live-engine skill items still not built. See `FEATURES_V358_TREE_ECONOMY_COLLECTION_PREVIEWS.md`.

## R359 – Legendary / Mythic items visible in the shop
Looks tab no longer hides crate-only items (`co = true` in `hub/script-116`): all Legendary / Mythic items show with a "Crate only" label and can be previewed. The "Crate only" button still toggles them off. Test `r337` updated on purpose.

## R360 – Collection set map, shelf arrange, showcase picture
`hub/script-157-r360-collection.js`, test `r360`. See `FEATURES_V360_COLLECTION_SET_MAP_SHELF_SHOWCASE.md`.

## R361 – active layer choice per skill + tree panel fix
`hub/script-158-r361-layers.js`, test `r361`. See `FEATURES_V361_SKILL_LAYER_CHOICE.md`.

## R362 – compare with default look, crate-only items openable
`hub/script-159-r362-default-compare.js`, test `r362`. See `FEATURES_V362_DEFAULT_COMPARE_AND_CRATE_VIEW.md`.

## R363 – portal pair manager + map
`hub/script-160-r363-pair-manager.js`, test `r363`. See `FEATURES_V363_PORTAL_PAIR_MANAGER.md`.

## R364 – wingmen formation + missile side
`hub/script-161-r364-rocket-choices.js`, test `r364`. See `FEATURES_V364_WINGMEN_FORMATION_MISSILE_SIDE.md`.

## R365 - Legendary / Mythic audit
Audit + test r365; tier overlays for moonlet/rocket/portal not built.

## R365b-R366
R365b mythic stages (script-163), R365c item details (164), R365d item motion (165), R366 exact parts for Phoenix / Starbreaker / Eclipse / Titan / Crown (166). See FEATURES_V365_LEGENDARY_MYTHIC_AUDIT.md.

## R367
Engine choices (route, dock side, storm focus, chain order) + timed item sounds, script-167. See FEATURES_V367_ENGINE_CHOICES_AND_SOUND.md.


## R368 - Jointed parts + Cosmos exit direction
- `hub/script-168-r368-joints.js` (`hubR368`): two-segment jointed parts for Harrier, Weaver, Sovereign (rockets), Forge, Garden, Clockwork (bodies); Cosmos shards fly along the real exit direction. See `FEATURES_V368_JOINTS_AND_COSMOS_EXIT.md`.

## R369 - Narrow PC bar + Quick Add
- Bottom bar slides with whole labels, Quick Add full width <= 620 px in a PC window. See `FEATURES_V369_NARROW_PC_BAR_AND_PANEL.md`.


## R370 - Mythic depth layer
New `hub/script-170-r370-mythic-depth.js`: extra per-part brief items for all 14 Mythic looks. See `FEATURES_V370_MYTHIC_DEPTH.md`. Test `r370`.


## R371 - Legendary depth + R343 Mythics
New `hub/script-171-r371-legendary-depth.js`. See `FEATURES_V371_LEGENDARY_DEPTH_AND_R343.md`. Test `r371`.


## R372 - Item quality 201-280: card stage chip + status
New `hub/script-172-r372-card-stage.js`. See `FEATURES_V372_ITEM_QUALITY_201_280_STATUS.md`. Test `r372`.


## R373 - Item quality 201-280 round 2: card states, default-look line, full names
New `hub/script-173-r373-card-states.js`. See `FEATURES_V373_ITEM_QUALITY_ROUND2.md`. Test `r373`.


## R374 - Showroom stage buttons fix (item quality round 3)
Stage chips / Use / Open shell in the Legendary and Mythic showroom did nothing on a real click (handler only accepted `r349_`); now accepts `r349_` and `r351_` in `hub/script-145-r349-showroom.js`. See `FEATURES_V374_SHOWROOM_STAGE_BUTTONS_FIX.md`. Test `r374`.


## R375 - Real-click check of the shop + kind in card labels
Test `r375` clicks every main shop button with a real mouse; card title now includes the kind. See `FEATURES_V375_SHOP_REAL_CLICK_CHECK.md`.

## R376: shop real-click check part 2 + palette contrast
Test r376 (Daily, crates, tier chips, skill tree by real clicks, no dead buttons) and r376b (text contrast on all palettes). Fixed the invisible wishlist star on the Black palette. See FEATURES_V376_SHOP_CLICKS_AND_CONTRAST.md.

## R377: shared sound limiter
Item 244: all hub sounds that go straight to the speakers pass one soft limiter (`hub/script-174`). Test r377. See FEATURES_V377_SOUND_LIMITER.md.

## R378: lean-mode icon check
Item 275: all 122 shop looks keep shape and colour in lean mode (test r378, no code change). See FEATURES_V378_LEAN_ICON_CHECK.md.

## R379: lag and freeze fixes
Looks tab freeze 2.9 s -> 0.6 s at 4x slowdown (card animation + content-visibility), Daily 1.6 -> 0.3 s, hub sky pauses while the shop is open, one resize per section switch. Test r379. Section switches to Tickets / Analytics still about 1.2 s (page layout). See FEATURES_V379_LAG_AND_FREEZE_FIXES.md.

## R380: invisible asteroids fixed
About 64 older asteroid looks (Aurora, Ice, Basalt ...) vanished in the app when equipped since R352 (runtime lookup missed them). Fixed in `hub/script-146`; 22 very dark rocks get a faint rim light (`hub/script-175`). Test r380. See FEATURES_V380_INVISIBLE_ASTEROIDS_AND_LAG.md.

## R381: not-done list + Mythic card effects
Full not-done list and build order in `FEATURES_V381_NOT_DONE_LIST_AND_ORDER.md`. All 17 Mythic shop cards get their own moving effect (`hub/script-176`). Test `r381`.

## R382: Mythic trails + Legendary card effects
5 Mythic asteroids get their own flight trail (`hub/script-177`, hook `ST.fn` in `script-146`); 13 Legendary shop cards get their own effect (`hub/script-178`). Tests `r382`, `r382l`. See `FEATURES_V382_MYTHIC_TRAILS.md`.


## R383 – Mythic completion
- Every one of the 17 Mythics now shows something new at every stage 2-5 (checked by pixel comparison in several states); Mythic rocket and gate cards show their stage layers; flight forms for the five Mythic asteroids; Pulsar, Seed and Mirror have five stages; Infinite Observatory entry and exit waves. Details and honest not-done list: `FEATURES_V383_MYTHIC_COMPLETION.md`.


## R384 – Mythic fold and travel
- Mythic rockets fold back at flight end (stage 5); Mythic moonlets have stage 4 travel forms. See `FEATURES_V384_MYTHIC_FOLD_AND_TRAVEL.md`.

## R385 – Mythic layers: remaining parts (22 Dec 2026)
New `hub/script-181-r385-mythic-remaining.js` (`hubR385`): World day / night band + atmosphere, Void front / behind shards + idle streaks + rim pulse + impact hold, Forge cooling edge, Garden base-to-tip light + varied branches + returning particles, Crown jewel + curved paths, Timekeeper hands, themed showroom scene for all 17 Mythics. Test `r385`. See `FEATURES_V385_MYTHIC_REMAINING_PARTS.md`. Not tested on a real device.

## R386 – Mythic showroom tools (22 Dec 2026)
New `hub/script-182-r386-mythic-tools.js` (`hubR386`): replay single moments, spotlights, stage strip, showcase, themed-lighting switch, sound button for the 17 Mythics, plus Sleeping Titan plate lift. Test `r386`. See `FEATURES_V386_MYTHIC_SHOWROOM_TOOLS.md`. Not tested on a real device.

## R387 – Legendary completion (first slice)
Legendary rockets and gates drawn through the layered painters; Ember Phoenix stage 2 flame; stage 3 flight forms for 4 Legendary asteroids + 2 moonlets. See FEATURES_V387_LEGENDARY_COMPLETION.md. Not tested on a real device.

## R388 – Legendary layers part 2
Rocket flight / flight-end parts, Frost / Ashen crossing, entrance assembly for the 12 Legendaries. See FEATURES_V388_LEGENDARY_LAYERS_2.md. Not tested on a real device.

## R389 – Legendary engine items
Contact-point waves, Gilded entry/exit side, Phoenix rocket 3 stages. See FEATURES_V389_LEGENDARY_ENGINES.md. Not tested on a real device.

## R390 - the rest of the Legendary items
The last 13 Legendary-rarity items (6 rocks, Violet livery, Solar cannon, Crown fall, Hard hitter, Gothic theme, 2 titles) now have 3 stages with own layers. See FEATURES_V390_LEGENDARY_REST.md. Test r390.

## R391 - item quality brief: real-app check
Real-app look at 10 Legendary asteroids; Nova / Solar / Pulsar rocks got a glowing core or rim. See FEATURES_V391_ITEM_REAL_APP_CHECK.md. Test r391.

## R392 - portal colour rim
Orange / blue rim on every non-default gate skin so portal pairs can be told apart; Ashen Door visible. See FEATURES_V392_PORTAL_GATE_COLOUR.md. Test r392.

## R393 - item quality brief: rockets, moonlets, phone check
Real-app look at 7 Legendary / Mythic rockets in flight, 6 moonlets in orbit and the shop at 390 px; nothing needed fixing, docs only. See FEATURES_V393_ROCKETS_MOONLETS_PHONE_CHECK.md.

## R394 - shop effects brief, round 1
Truthful buy / equip / undo / wishlist feedback, reasons next to locked actions, Wishlist and Daily marks, Show in Collection, gentle grid change. See FEATURES_V394_SHOP_ACTIONS_AND_STATES.md. Test r394.

## R395 - Shop effects brief round 2: showroom and inspection
`hub/script-190-r395-showroom-tools.js` (`hubR395`), accessors `turn` / `view` on `hubR349s` (script-145). Details line, named comparison, backdrops, replays, momentum, full screen. Test `r395`. See `FEATURES_V395_SHOWROOM_INSPECTION.md`. Not tested on a real device.

## R396 - Shop effects brief round 3: showroom keys, strip, reset
`hub/script-191-r396-showroom-keys.js` (`hubR396`). Test `r396`. See `FEATURES_V396_SHOWROOM_KEYS_STRIP.md`. Not tested on a real device.

## R397 - Item art and motion overlays (round 4 of shop effects brief)
Overlays for 9 asteroid looks, 3 rocket looks, Tidal / Horizon gates and a crossing-point glow. `hub/script-192-r397-item-art.js`. Test `r397`. See FEATURES_V397_ITEM_ART_ROUND4.md. Not tested on a real device.

## R398 - Showroom polish (round 5 of shop effects brief)
Long names fit on small screens, loading indicator in the showroom display, Collection inspection and phone-size tier review checked. `hub/script-193-r398-showroom-polish.js`. Test `r398`. See FEATURES_V398_SHOWROOM_POLISH.md.

## R399 - Meeting glow (round 6 of shop effects brief)
Item 86 plus an `A.post` hook in script-146. `hub/script-194-r399-meeting-glow.js`. Test `r399`. See FEATURES_V399_MEETING_GLOW.md.

## R400 - Edge light and moonlet pips (round 7 of shop effects brief)
Items 56 and 85 through the A.post hook. `hub/script-195-r400-edge-and-pips.js`. Test `r400`. See FEATURES_V400_EDGE_LIGHT_PIPS.md.

## R401 - Rock dust and readable badge (round 8 of shop effects brief)
Items 80, 57, 58. `hub/script-196-r401-dust-and-badge.js`. Test `r401`. See FEATURES_V401_DUST_AND_BADGE.md.

## R402 - Trail settle on return / clear while aiming
Brief items 81, 82. `hub/script-197-r402-trail-settle.js`. See `FEATURES_V402_TRAIL_SETTLE.md`. Not tested on a real device.

## R403 - Orbit polish
Brief 55, 79, 84, 87, 109, 110, 156. `hub/script-200-r403-orbit-polish.js`. See `FEATURES_V403_ORBIT_POLISH.md`. Not tested on a real device.

## R404 – skill-tree batch 1 markers
Ricochet bounce markers, Pin brackets, Meteor call hold ring + landing mark (`script-202`, `hubR404`). See `FEATURES_V404_SKILL_MARKS.md`. Test `r404`.

## R404b-f – Link marks, Gravity / Magnet field, Deflector marks, portal chain + Collapse marks, Boost timing arc
Scripts 203-207 (`hubR404l/p/d/o/b`). See `FEATURES_V404_SKILL_MARKS.md` and `SKILL_TREE_CHECKLIST_1_250.md`. Tests `r404l`, `r404p`, `r404d`, `r404o`, `r404b`.

## R404g-R404k (23 Dec 2026): skill tree marks, batches 6-11
- R404g `script-208` cross-section labels, Mirror bar, Reverse flow lines, Mothership ring, Lasso rings, Twin links (test `r404w`).
- R404h `script-209` Dock arc, flag ring, missile crosshairs, wingmen lines (test `r404r`).
- R404i `script-210` piece rings + Shatter III chain hint (test `r404c`).
- R404j `script-211` Pin orbit choice, real mechanic (test `r404n`).
- R404k `script-212` Link III tap pulse + direction choice (test `r404t`).
Details and honest status: `FEATURES_V404_SKILL_MARKS.md`. Automated checks only; not tested on a real device.

## R404l-R404ab (skill-tree marks and choices, batches 12-28)
Meteor call III chained landing choice (R404l), flight route preview + library (m), Boost origin ring + glow (n), Split / Multiply patterns (o), Gravity field shape (p), Lasso III aim (q), Deflector prediction (r), Portal gun pair selector (s), Storm III view (t), Exit shower formation (u), pair labels + saved arrangements (v), chain order editing (w), Collapse burst preview (x), wingmen / missile visuals (y), pin choice in loadouts (z), set unlocks preview (aa), audit + baseline (ab). Details and honest status per batch in `FEATURES_V404_SKILL_MARKS.md`. Automated checks only; no recording watched, no real device, fake cloud only.

## Meteor trail portal marks

- Fixed false portal-exit marks during large ordinary asteroid movements and stale post-effect pixels outside the default moonlet overlay's partial clear. Real same-section asteroid portal exits retain their streak.
- Headless browser checks passed for `r403`, `r312portal` and `r343`. The performance check failed on both baseline and changed builds under load. The reported photo has not been reproduced on a real device.
- Details and limitations are recorded in `FEATURES_V405_METEOR_PORTAL_MARKS.md`.

## R405 (23 Dec 2026)
- R405: meteor false portal-exit ring fix + full-canvas clear (codex branch, deployed).
- R405b-d: Link I/II tap pulse, missile tap target + spread, wingmen in-flight formation, pinned moonlet placement. See FEATURES_V406_LINK_WING_MISSILE_PIN.md.

## R406 Portal gun phone aiming and invalid-target line
See FEATURES_V407_GUN_PHONE_AIM_AND_INVALID_TARGET.md.

## R406 Tether skill
See FEATURES_V408_TETHER.md.

## R406 Gravity well, Home gate, Echo
See FEATURES_V409_WELL_GATE_ECHO.md.

## R406 Bounty board and Time capsule
See FEATURES_V410_BOUNTY_CAPSULE.md.

## R407
Wingmen wear the rocket trail; Split and reform; loadouts keep dragged pin places; rocket skills draw on phones.

## R408
White-hot streak, ricochet boost, orbit sparks, idle wobble, gold/ice meteor, light screen shake (R277 picks).

## R409
Five skills: Wish pledge, Contract, Mining, Album, Collection quests.

## R410
Supernova, Observatory, Museum, Rarity market.

## R411
Second rock, Black hole, Fusion.

## R412
Cargo bay, Pilot, Gravity assist.

## R413
Set bonus, Expedition, Zenith.
## R415
Day End report: Ticket time also lists tickets that had no timer.
Day End reports end with "Total Entries: N".

## R416
Day End report: Ticket Breakdown with start, end and total time per ticket.

## R417
Fixed: ticket start / finish times were thrown away on every app start.

## R418: Market day, Display room, Grand orrery
See `FEATURES_V418_MARKET_DAY_DISPLAY_ORRERY.md`.

## R419: Assist add-ons, Singularity, Orbit lanes
See `FEATURES_V419_ASSIST_SINGULARITY_LANES.md`.

## R420: Portal window, Rocket garage, Trait stones
See `FEATURES_V420_WINDOW_GARAGE_TRAITS.md`.

## R421: Rare item rules R1, R4, R7, R8, R13
See `FEATURES_V421_RARE_ITEM_RULES.md`.

## R422: Rare item rules R2, R3, R5, R6, R11
See `FEATURES_V422_RARE_ROCKET_RULES.md`.

## R423: Hyperjump and Warp travel
See `FEATURES_V423_HYPERJUMP_WARP.md`.

## R424: Shard asteroid, Origami rocket, Mythic opening scenes
See `FEATURES_V424_ITEMS_AND_OPENING_SCENES.md`.

## R425: Elite and Legend day ladders
See `FEATURES_V425_ELITE_LEGEND_LADDERS.md`.

## R426: rocket types, mythic asteroids and moonlets
See `FEATURES_V426_ROCKETS_MYTHICS.md`.

## R427: older skill and shop extras
See `FEATURES_V427_SKILL_AND_SHOP_EXTRAS.md`.

## R428: nine traits
See `FEATURES_V428_NINE_TRAITS.md`.

## R429: older leftovers
See `FEATURES_V429_OLDER_LEFTOVERS.md`.

## R430: skill check 1-250, gaps, Mythic asteroid art fix
See `FEATURES_V430_SKILL_CHECK_1_250.md`.

## R431: level III ideas (noted only)
See `FEATURES_V431_LEVEL3_IDEAS_NOTED.md`.

## R432: Codex Mythic motion, reviewed and merged
See `FEATURES_V432_CODEX_MYTHIC_MOTION_REVIEW.md`.

## R430 development notes and R433 premium evolution
See `FEATURES_V430_MYTHIC_MOTION.md` and `FEATURES_V433_PREMIUM.md`.

## R434: Codex premium looks, reviewed and merged
See `FEATURES_V434_CODEX_PREMIUM_REVIEW.md`.

## R435: 3D art for Mythics and Legendaries (proposal only)
See `FEATURES_V435_3D_ART_PROPOSAL.md`.

## R436: stage and day-tier details for the 3D art (proposal only)
See `FEATURES_V436_STAGE_AND_TIER_DETAILS.md`.

## R437: 3D art for 65 Mythic and Legendary looks
See `FEATURES_V437_3D_ART_BUILD.md`.

## R438: Phoenix refinements and the list of everything approved
See `FEATURES_V438_EVERYTHING_APPROVED.md`.

## R439: entries reach the other device on time, and "Synced" is true, and a page no longer erases newer data
See `FEATURES_V439_SYNC_ARRIVES_ON_TIME.md`.

## R440: The World Within: new stages, its own day tiers, aurora tail, new looks show at once
See `FEATURES_V440_THE_WORLD_WITHIN.md`.

## R441: The World Within always shows its own tiers, also without 3D
See `FEATURES_V441_OWN_TIERS_ALWAYS.md`.

## R442: Revontulet (was Aurora rock)
- Same item, now Mythic: five stages from a black ice stone to a running fox of northern light, nine day tiers of its own, fox-tail trail, paw prints, ice chips and crack sound, matching set with the Aurora rockets and ability. Owners keep it; new owners get it from crates. See `FEATURES_V442_REVONTULET.md`.

## R443: Hati, the wolf (was Revontulet / Aurora rock)
- The fox is now a real 3D wolf. It looks at the finger, yawns in an empty hour, leaps ahead on a hard throw, howls, sleeps when nothing happens, leaves its shape in the snow after a hard hit, tints the moon, and has two young wolves behind it at T8. See `FEATURES_V443_HATI_THE_WOLF.md`.

## Round 444 and 445: Hati as a real wolf, Heart of the Void
- Hati: real fur, night-dark coat, burning blue eyes, crown of ice; breath, distant howl (own switch), snow, running, young wolves, silver at full moon. `FEATURES_V444_HATI_REAL_WOLF.md`.
- Heart of the Void: five new stages and nine own day tiers, light really bends. `FEATURES_V445_HEART_OF_THE_VOID.md`.

## Round 446: Hati's painted trail, Heart of the Void and The World Within refined
- Painted northern-light whirls follow Hati from T5 on. The World Within has a wind of clouds and sea spray instead.
- Heart of the Void: darker and softer, finer glass cracks, trail and hit sparks fall into the hole, the moon's edge bends, deep hum with a switch, the number is stretched when the hour changes.
- Soft dark halo behind the number on these three looks.
- The painted wolf (picture 2) is built but not live: the repository must be private first. Details: `FEATURES_V446_HATI_REFINEMENT_PLAN.md`, test `r446`.

## Round 447: Hati's crystals, rock, sky and snow
- Uneven clear ice crystals in clusters that chip and grow back, rough dark stone with snow, icicles and glowing cracks, black star-filled ice at stage 1, thick broken ice at stage 4, mist, broken halo, real snowfall. Live since R448. `FEATURES_V447_HATI_ICE_AND_ROCK.md`, test `r447`.

## Round 448: Hati's stage change and living ice
- A new stage breaks out of the old one: cracks, pieces, light, and the new form grows from the pieces. More ice for every goal hour, frost on the cards he passes, frozen breath, prints in the snow, warm light in the last hour of the shift, a deep ice creak with its own switch. `FEATURES_V448_HATI_STAGE_CHANGE_AND_ICE_LIFE.md`, test `r448`.

## Round 449: Hati as a see-through spirit
- At stages 4 and 5 the wolf is made of northern light: the sky, rock and crystals show through him, eyes and bright edges stay. `FEATURES_V449_HATI_SPIRIT_WOLF.md`, test `r449`.

## Round 450: seven transition ideas
- Hati: own break per stage, light wolf, leap, sound, moonlight, frost ring on a new day tier, arrival from snowfall. Heart of the Void and The World Within: own stage changes. `FEATURES_V450_TRANSITIONS_53_59.md`, test `r450`.

## Round 451
- No. 59 taken out on request: Heart of the Void and The World Within have no stage change animation again. Nos. 53-58 stay.

## Round 452
- Painted wolf prepared with the owner's picture and a stronger yawn. Not live: waits for the private repository.

## R453 - crash guard and safe start page
- `safe.html` opens without the app (light or full art, crash report without contents). A crash is remembered after the tab is closed. See FEATURES_V453_CRASH_GUARD_AND_SAFE_START.md.

## R454 - no 3D on phones
- Phones and tablets use the 2D art and finished pictures; PC keeps 3D. See FEATURES_V454_NO_3D_ON_PHONES.md.

## R455: phone 2D models and lag check
- Phones show the PC artwork as moving 2D pictures.
- Quicker section switches (stars, message tasks).
- Windows app: a change made just before closing is kept.
