# Graph Report - Abi-App  (2026-12-02)

## Corpus Check
- 493 files · ~673,318 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: (none) 16, .base 4, .ico 1)

## Summary
- 507 nodes · 1148 edges · 26 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 40 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `67ade5da`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- script-03-hub-sync.js
- script-02-day-main.js
- importExcel
- script-30-record.js
- renderReport
- renderBlocks
- syncStageRow
- reportEntry
- Round 118 – one base for every box: cursor glow + glowing writing
- script-13-deals.js
- exportPeriodExcel
- addEntry
- buildXlsx
- cycleMark
- pad
- Round 119 – plan details stay safe, and can be edited in Deals
- CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)
- Day End Report + Deals Tracker → HubSpot-style CRM
- 1. Recommendation: app first, or add features to the HTML?
- 7. Tickets (new section)
- 3. Fix: task notes are not merged into Customers (becomes Contacts)
- 10. Decisions
- 5b. Won Deals (rename) and Lost Deals (new)
- Round 92 – our own date / time / drop-down pickers, more glow
- r119.test.cjs
- Round 117 – look and feel (the picks from the suggestion list)

## God Nodes (most connected - your core abstractions)
1. `Day End Report + Deals Tracker → HubSpot-style CRM` - 119 edges
2. `init()` - 26 edges
3. `openDeal()` - 23 edges
4. `renderBlocks()` - 22 edges
5. `deals()` - 21 edges
6. `onClick()` - 20 edges
7. `render()` - 19 edges
8. `initialMerge()` - 18 edges
9. `importExcel()` - 17 edges
10. `applyImport()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Status` --references--> `makeTask()`  [INFERRED]
  FEATURES_V119_PLAN_SAFE.md → src/fDay/script-02-day-main.js
- `What changes` --references--> `dmGroups()`  [INFERRED]
  FEATURES_V119_PLAN_SAFE.md → src/hub/script-03-hub-sync.js
- `What was checked (found in the code)` --references--> `deals()`  [INFERRED]
  FEATURES_V119_PLAN_SAFE.md → src/hub/script-13-deals.js
- `State (2 Dec 2026, Rounds 66–119)` --references--> `isTL()`  [INFERRED]
  CLAUDE.md → src/fDay/script-02-day-main.js
- `State (2 Dec 2026, Rounds 66–119)` --references--> `makeTask()`  [INFERRED]
  CLAUDE.md → src/fDay/script-02-day-main.js

## Import Cycles
- None detected.

## Communities (26 total, 0 thin omitted)

### Community 0 - "script-03-hub-sync.js"
Cohesion: 0.13
Nodes (48): State (2 Dec 2026, Rounds 66–119), applyDeal(), deriveDeals(), dmAbsorb(), dmGroups(), dmHas(), dmKeys(), dmMatch() (+40 more)

### Community 1 - "script-02-day-main.js"
Cohesion: 0.06
Nodes (33): CAT_LABELS, cleanDay(), closePasteImport(), countdownLabel, countdownTime, countdownWrap, CYCLES, days (+25 more)

### Community 2 - "importExcel"
Cohesion: 0.11
Nodes (32): cellStr(), cycleOf(), editFields(), fixMergedDays(), fixMergedEntry(), fixMergedObject(), fmtNum(), hasVal() (+24 more)

### Community 3 - "script-30-record.js"
Cohesion: 0.17
Nodes (30): actH(), actions(), b(), assocH(), box(), close(), compH(), contactModel() (+22 more)

### Community 4 - "renderReport"
Cohesion: 0.13
Nodes (25): activityLines(), actStats(), clockLines(), cycLine(), dayBodyLines(), daysWithEntries(), entryCount(), fmt12() (+17 more)

### Community 5 - "renderBlocks"
Cohesion: 0.17
Nodes (20): applyImport(), atDel(), buildSection(), captureUI(), defaultDay(), ensureHourSlot(), ensureInShift(), fmtDur() (+12 more)

### Community 6 - "syncStageRow"
Cohesion: 0.23
Nodes (15): calcPrice(), clearEditing(), deAcc(), hasRegs(), isPaid(), makeSupport(), makeTask(), numStr() (+7 more)

### Community 7 - "reportEntry"
Cohesion: 0.20
Nodes (14): entryHtml(), entrySig(), entryTags(), escapeHtml(), isTL(), linkOf(), planLabel(), privBlock() (+6 more)

### Community 8 - "Round 118 – one base for every box: cursor glow + glowing writing"
Cohesion: 0.40
Nodes (4): Analysis (what the two looks really are), Round 118 – one base for every box: cursor glow + glowing writing, Status, What changes

### Community 9 - "script-13-deals.js"
Cohesion: 0.10
Nodes (64): addManual(), addMonths(), ageH(), allTags(), buildQuick(), fillF(), paint(), cardH() (+56 more)

### Community 10 - "exportPeriodExcel"
Cohesion: 0.22
Nodes (13): atGet(), atSuffix(), clockCells(), downloadBlob(), downloadPeriodHtml(), entryRows(), exportDays(), exportPeriodExcel() (+5 more)

### Community 11 - "addEntry"
Cohesion: 0.29
Nodes (10): addEntry(), addPhoneField(), atSet(), copyText(), hubTaskSaved(), phCombined(), phFinalNotes(), phNoteTools() (+2 more)

### Community 12 - "buildXlsx"
Cohesion: 0.38
Nodes (7): buildXlsx(), sheetXml(), colLetter(), crc32(), utf8(), xmlEsc(), zipStore()

### Community 13 - "cycleMark"
Cohesion: 0.38
Nodes (7): cycleMark(), entryText(), markBtns(), mkAuto(), mkOf(), taskFromString(), tkOf()

### Community 14 - "pad"
Cohesion: 0.33
Nodes (7): dayFromText(), importAny(), importReportText(), keyOf(), normHour(), pad(), shiftDayKey()

### Community 15 - "Round 119 – plan details stay safe, and can be edited in Deals"
Cohesion: 0.40
Nodes (4): Round 119 – plan details stay safe, and can be edited in Deals, Status, What changes, What was checked (found in the code)

### Community 105 - "CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)"
Cohesion: 0.33
Nodes (5): CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app), graphify, Standing rules (obey every round), Tests, What this is

### Community 160 - "Day End Report + Deals Tracker → HubSpot-style CRM"
Cohesion: 0.02
Nodes (114): 0. Ground rules (apply to every phase), 11. Build order and acceptance, 2. Current state (do not change; for reference), 4. Data model (HubSpot-style, relational), 5. Deals (replaces "Customers" as the main section), 6. Contacts (renamed from Customers), 8. More HubSpot-style features worth adding, 9. App-level requirements (needed once this becomes an app) (+106 more)

### Community 171 - "1. Recommendation: app first, or add features to the HTML?"
Cohesion: 0.33
Nodes (6): 1. Recommendation: app first, or add features to the HTML?, Cheaper alternative (not recommended for the full scope), Cloud notes, Recommended order, Status, Why the single HTML file is the wrong place for this

### Community 172 - "7. Tickets (new section)"
Cohesion: 0.40
Nodes (5): 7. Tickets (new section), Default pipeline (your list), Ticket record, Views, Working with tickets

### Community 173 - "3. Fix: task notes are not merged into Customers (becomes Contacts)"
Cohesion: 0.50
Nodes (4): 3. Fix: task notes are not merged into Customers (becomes Contacts), Acceptance tests, Required behavior, What is wrong today

### Community 174 - "10. Decisions"
Cohesion: 0.67
Nodes (3): 10. Decisions, Made, Still open

### Community 175 - "5b. Won Deals (rename) and Lost Deals (new)"
Cohesion: 0.67
Nodes (3): 5b. Won Deals (rename) and Lost Deals (new), Lost Deals (cancellations), managed the same way as won deals, Rename

### Community 199 - "Round 92 – our own date / time / drop-down pickers, more glow"
Cohesion: 0.33
Nodes (5): Fix, Owner's answers (30 Nov 2026), Round 92 – our own date / time / drop-down pickers, more glow, Status, Why

### Community 202 - "r119.test.cjs"
Cohesion: 0.39
Nodes (5): dayN(), mk(), pad(), seed(), ymd()

### Community 262 - "Round 117 – look and feel (the picks from the suggestion list)"
Cohesion: 0.50
Nodes (3): Round 117 – look and feel (the picks from the suggestion list), Status, What changes

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `State (2 Dec 2026, Rounds 66–119)` connect `script-03-hub-sync.js` to `CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)`, `script-13-deals.js`, `syncStageRow`, `reportEntry`?**
  _High betweenness centrality (0.198) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `init()` (e.g. with `script-13-deals.js` and `deals()`) actually correct?**
  _`init()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `script-03-hub-sync.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13098039215686275 - nodes in this community are weakly interconnected._
- **Why does `deals()` connect `script-13-deals.js` to `script-03-hub-sync.js`, `Round 119 – plan details stay safe, and can be edited in Deals`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `deals()` (e.g. with `State (2 Dec 2026, Rounds 66–119)` and `What was checked (found in the code)`) actually correct?**
  _`deals()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `script-02-day-main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06031746031746032 - nodes in this community are weakly interconnected._
- **Why does `Day End Report + Deals Tracker → HubSpot-style CRM` connect `Day End Report + Deals Tracker → HubSpot-style CRM` to `1. Recommendation: app first, or add features to the HTML?`, `7. Tickets (new section)`, `3. Fix: task notes are not merged into Customers (becomes Contacts)`, `10. Decisions`, `5b. Won Deals (rename) and Lost Deals (new)`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._