# Round 100 – Achievements section, one Won count, fix deals from Tasks, moon Quick Add in Deals, speed check

Dark only. Phone (≤ 820 px) and PC. Atoms styled once (see `DESIGN_ATOMIC.md`).

## 1. Won count is the same everywhere
One source: the Won Deals list. Fixed: Analytics "Lead → Closed Won" (funnel) and its percentage (max 100 %), "Winning plans", the Patterns tab "won" and win rate. Already on the list: Goals / rings ("Closed this month"), Dashboard, Today, weekly card, achievements totals (now also counting won rows without a date in the all-time total).

## 2. Achievements – a whole section
- Opens from: Tools menu → Achievements, the Today page ("See all ›"), the `>` search command, and the shortcut panel.
- About 70 achievements in groups: Day End (entries per day, daily / weekly target, streaks, early bird, night owl, full week, record days), Calls, Won deals (day / week / month, totals, win streaks, won value), Tickets, Tasks, Day End sent, Consistency, Lessons (lost deals with a reason).
- **Each shows how many times you earned it** ("×14"), the last time, your best, and progress to the next level while locked. Counts are worked out from your whole history, so old achievements show up with their real count.
- Filters: All / Earned / Locked and by group. A new "×" triggers the toast and confetti (Round 88 settings).

## 3. Fix deals straight from Tasks
- Two smart folders in the Tasks folder row, computed from your tasks (nothing stored): **No deal stage** and **No HubSpot link**, each with a count.
- Each opens a fix list: one row per deal (with how many open tasks it has): a stage picker, or a HubSpot link box (paste; a proper HubSpot deal link is required). One tap saves, the row leaves the list, Undo is offered.
- Stage change is logged as a Day End task, exactly like moving a card on the Deals board; the link is added the same way (a Day End note with the link), so every section stays in step.
- Links cannot be guessed; "Copy name" helps you search HubSpot. No contact data is ever stored.

## 4. Moon Quick Add in Deals
The Deals page has its own Quick Add tab; it showed on top of the moon Quick Add panel and both could open together. Now the Deals tab hides while the moon Quick Add is open, and opening either closes the other.

## 5. Bugs and lag (measured)
- Idle CPU over 6 s (Chrome task time, a heavy test account): Day End 2311 → 1078 ms, Dashboard 822 → 376, Tasks 972 → 441, Deals 1750 → 836, Tickets 1320 → 619, Analytics 1216 → 422. Script time on Deals / Tickets / Analytics 340–500 → 70–80 ms.
- Causes fixed: (a) the Round 85 sliding-pill code woke itself up about 20 times a second (its own class toggles re-triggered it) and re-scanned a 34 000-element page each time; (b) about 100 stars twinkled at once (one in five twinkles now); (c) every pulsing + Add button re-painted a shadow 60 times a second (now only a glow layer's opacity changes); (d) the ticking moon clock and the top bar no longer wake the placement code; (e) the Quick Add dock timer does no work when nothing is open.
- Also fixed: with the moon Quick Add and a Deals / Tickets / Lost Quick Add open together, the newest one stays and the other closes.

## Status
Built 30 Nov 2026: `hub/script-88-r100.js`, `hub/style-34-r100.css`, edits in `script-53-insights.js`, `script-58-insights2.js`, `script-76-r85.js`, `script-81-r88b.js`, `script-86-r97.js`, `script-87-r99.js`. Test `r100.test` (PC + phone, 24 checks) passes; all older suites pass (r88 / r91 / r93 / r98 tests updated for the new pulse layer and a hash-digits fluke in the support-report check).
**Tested:** Won count on Analytics = Won Deals list; ~70 achievements with real counts (first win, winning days, streaks, best values), the section opens full screen with "×N", filters work, Esc closes; Tasks smart folders + strip with counts, stage fix (Day End entry, row leaves), link fix (refuses non-HubSpot text, saves a proper link), Done restores the list; the Deals tab steps aside for the moon Quick Add; idle CPU numbers above.
**Not tested:** a real iPhone; achievements over a very long real history (the engine runs over all days, about 70 passes – fine on a 40-day test account, not timed on years of data); Tasks fix lists with hundreds of deals (30 rows at a time, "Show more"). The "No deal stage / No HubSpot link" folders are smart (computed) folders, not stored ones. Links cannot be guessed, only pasted. Remaining idle cost is mostly animation (stars, moon glow, pulsing buttons).
