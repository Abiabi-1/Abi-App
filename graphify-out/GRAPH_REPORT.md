# Graph Report - Abi-App  (2026-12-02)

## Corpus Check
- 512 files · ~685,211 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: (none) 16, .base 4, .ico 1)

## Summary
- 593 nodes · 1247 edges · 37 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 43 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a08b3543`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Round 120 – calls, WhatsApp and tickets are listed as what they are
- script-10-cloud-sync.js
- script-02-day-main.js
- renderBlocks
- script-29-r126-rocket.js
- importExcel
- Round 122 – two kinds of box, Day End stage colours in Deals, rings in the header, themed Deals | Tickets pill
- Round 123 – copy deal name and HubSpot link from calls, WhatsApp and tickets
- Round 118 – one base for every box: cursor glow + glowing writing
- reportEntry
- Round 121 – no cursor glow in the Day End section
- Round 124 – deal merger check: finds all duplicates, merging never loses entries
- script-04-day-quick-add.js
- exportPeriodExcel
- addEntry
- Round 119 – plan details stay safe, and can be edited in Deals
- buildXlsx
- cycleMark
- pad
- parseTaskLine
- merge3
- script-96-r126.js
- manifest.json
- Round 125 – interactive boxes: only the writing glows
- Round 127 – no glowing pill when a button is pressed
- Round 126 – a little rocket lands on the moon when you add an entry
- hbUnionAny
- State (2 Dec 2026, Rounds 66–127)
- Day End Report + Deals Tracker → HubSpot-style CRM
- 1. Recommendation: app first, or add features to the HTML?
- 7. Tickets (new section)
- 3. Fix: task notes are not merged into Customers (becomes Contacts)
- 10. Decisions
- 5b. Won Deals (rename) and Lost Deals (new)
- Round 92 – our own date / time / drop-down pickers, more glow
- r126.test.cjs
- Round 117 – look and feel (the picks from the suggestion list)

## God Nodes (most connected - your core abstractions)
1. `Day End Report + Deals Tracker → HubSpot-style CRM` - 127 edges
2. `init()` - 33 edges
3. `lget()` - 29 edges
4. `renderBlocks()` - 22 edges
5. `http()` - 22 edges
6. `connect()` - 21 edges
7. `maybeApply()` - 20 edges
8. `importExcel()` - 17 edges
9. `applyImport()` - 16 edges
10. `lset()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `State (2 Dec 2026, Rounds 66–127)` --references--> `isTL()`  [INFERRED]
  CLAUDE.md → src/fDay/script-02-day-main.js
- `State (2 Dec 2026, Rounds 66–127)` --references--> `addEntry()`  [INFERRED]
  CLAUDE.md → src/fDay/script-02-day-main.js
- `State (2 Dec 2026, Rounds 66–127)` --references--> `hbRun()`  [INFERRED]
  CLAUDE.md → src/hub/script-10-cloud-sync.js
- `State (2 Dec 2026, Rounds 66–127)` --references--> `hbHtml()`  [INFERRED]
  CLAUDE.md → src/hub/script-10-cloud-sync.js
- `State (2 Dec 2026, Rounds 66–127)` --references--> `makeTask()`  [INFERRED]
  CLAUDE.md → src/fDay/script-02-day-main.js

## Import Cycles
- None detected.

## Communities (37 total, 0 thin omitted)

### Community 0 - "Round 120 – calls, WhatsApp and tickets are listed as what they are"
Cohesion: 0.40
Nodes (4): Cause, Fix, Round 120 – calls, WhatsApp and tickets are listed as what they are, Status

### Community 1 - "script-10-cloud-sync.js"
Cohesion: 0.06
Nodes (109): adoptNewer(), askChoice(), autoOff(), backupLocal(), banner(), bclear(), bget(), bget0() (+101 more)

### Community 2 - "script-02-day-main.js"
Cohesion: 0.06
Nodes (39): CAT_LABELS, cleanDay(), closePasteImport(), countdownLabel, countdownTime, countdownWrap, CYCLES, days (+31 more)

### Community 3 - "renderBlocks"
Cohesion: 0.13
Nodes (31): activityLines(), applyImport(), atDel(), captureUI(), clockLines(), dayBodyLines(), daysWithEntries(), defaultDay() (+23 more)

### Community 4 - "script-29-r126-rocket.js"
Cohesion: 0.17
Nodes (26): ac(), angDiff(), bez(), bezT(), buzz(), cfg(), colour(), dayOff() (+18 more)

### Community 5 - "importExcel"
Cohesion: 0.14
Nodes (25): cellStr(), cycleOf(), cycLine(), editFields(), fmtNum(), hasVal(), headKey(), importExcel() (+17 more)

### Community 6 - "Round 122 – two kinds of box, Day End stage colours in Deals, rings in the header, themed Deals | Tickets pill"
Cohesion: 0.40
Nodes (4): Changes, Round 122 – two kinds of box, Day End stage colours in Deals, rings in the header, themed Deals | Tickets pill, Status, Understanding

### Community 7 - "Round 123 – copy deal name and HubSpot link from calls, WhatsApp and tickets"
Cohesion: 0.40
Nodes (4): Cause, Change, Round 123 – copy deal name and HubSpot link from calls, WhatsApp and tickets, Status

### Community 8 - "Round 118 – one base for every box: cursor glow + glowing writing"
Cohesion: 0.40
Nodes (4): Analysis (what the two looks really are), Round 118 – one base for every box: cursor glow + glowing writing, Status, What changes

### Community 9 - "reportEntry"
Cohesion: 0.13
Nodes (21): atGet(), atSuffix(), buildSection(), clockCells(), entryHtml(), entryRows(), entrySig(), entryTags() (+13 more)

### Community 10 - "Round 121 – no cursor glow in the Day End section"
Cohesion: 0.50
Nodes (3): Change, Round 121 – no cursor glow in the Day End section, Status

### Community 11 - "Round 124 – deal merger check: finds all duplicates, merging never loses entries"
Cohesion: 0.50
Nodes (3): Round 124 – deal merger check: finds all duplicates, merging never loses entries, Status, What was checked (made-up deals, every kind of duplicate I could think of)

### Community 12 - "script-04-day-quick-add.js"
Cohesion: 0.23
Nodes (17): addPhone(), buildForm(), defaultHour(), defOf(), focusFirst(), nowHk(), readVals(), refresh() (+9 more)

### Community 13 - "exportPeriodExcel"
Cohesion: 0.21
Nodes (13): actStats(), downloadBlob(), downloadPeriodHtml(), exportDays(), exportPeriodExcel(), idKey(), periodDays(), periodPrefix() (+5 more)

### Community 14 - "addEntry"
Cohesion: 0.25
Nodes (11): addEntry(), addPhoneField(), atSet(), copyText(), hubTaskSaved(), importAny(), phCombined(), phFinalNotes() (+3 more)

### Community 15 - "Round 119 – plan details stay safe, and can be edited in Deals"
Cohesion: 0.40
Nodes (4): Round 119 – plan details stay safe, and can be edited in Deals, Status, What changes, What was checked (found in the code)

### Community 16 - "buildXlsx"
Cohesion: 0.38
Nodes (7): buildXlsx(), sheetXml(), colLetter(), crc32(), utf8(), xmlEsc(), zipStore()

### Community 17 - "cycleMark"
Cohesion: 0.38
Nodes (7): cycleMark(), entryText(), markBtns(), mkAuto(), mkOf(), taskFromString(), tkOf()

### Community 18 - "pad"
Cohesion: 0.33
Nodes (7): dayFromText(), fmtDur(), importReportText(), keyOf(), normHour(), pad(), shiftDayKey()

### Community 19 - "parseTaskLine"
Cohesion: 0.43
Nodes (7): fixMergedDays(), fixMergedEntry(), fixMergedObject(), parseTaskLine(), splitDealNotes(), splitPriceText(), splitStagedDeal()

### Community 20 - "merge3"
Cohesion: 0.47
Nodes (6): allIds(), eq(), idOf(), isCont(), isObj(), merge3()

### Community 21 - "script-96-r126.js"
Cohesion: 0.60
Nodes (5): cardHtml(), cfg(), place(), set(), sw()

### Community 22 - "manifest.json"
Cohesion: 0.33
Nodes (5): iframes, source_sha256, top, blocks, skeleton

### Community 23 - "Round 125 – interactive boxes: only the writing glows"
Cohesion: 0.40
Nodes (4): Cause, Fix, Round 125 – interactive boxes: only the writing glows, Status

### Community 24 - "Round 127 – no glowing pill when a button is pressed"
Cohesion: 0.40
Nodes (4): Cause, Fix, Round 127 – no glowing pill when a button is pressed, Status

### Community 25 - "Round 126 – a little rocket lands on the moon when you add an entry"
Cohesion: 0.50
Nodes (3): Look and motion (Day End section, phone and PC), Round 126 – a little rocket lands on the moon when you add an entry, Status

### Community 26 - "hbUnionAny"
Cohesion: 1.00
Nodes (3): hbUnionAny(), mg(), sig()

### Community 105 - "State (2 Dec 2026, Rounds 66–127)"
Cohesion: 0.15
Nodes (21): CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app), graphify, Standing rules (obey every round), State (2 Dec 2026, Rounds 66–127), Tests, What this is, calcPrice(), clearEditing() (+13 more)

### Community 160 - "Day End Report + Deals Tracker → HubSpot-style CRM"
Cohesion: 0.02
Nodes (122): 0. Ground rules (apply to every phase), 11. Build order and acceptance, 2. Current state (do not change; for reference), 4. Data model (HubSpot-style, relational), 5. Deals (replaces "Customers" as the main section), 6. Contacts (renamed from Customers), 8. More HubSpot-style features worth adding, 9. App-level requirements (needed once this becomes an app) (+114 more)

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

### Community 202 - "r126.test.cjs"
Cohesion: 0.14
Nodes (9): L(), pad(), seed(), ST, ymd(), open(), pad(), seed() (+1 more)

### Community 262 - "Round 117 – look and feel (the picks from the suggestion list)"
Cohesion: 0.50
Nodes (3): Round 117 – look and feel (the picks from the suggestion list), Status, What changes

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `State (2 Dec 2026, Rounds 66–127)` connect `State (2 Dec 2026, Rounds 66–127)` to `reportEntry`, `addEntry`, `script-10-cloud-sync.js`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Are the 20 inferred relationships involving `init()` (e.g. with `script-10-cloud-sync.js` and `devId()`) actually correct?**
  _`init()` has 20 INFERRED edges - model-reasoned connections that need verification._
- **Should `script-10-cloud-sync.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06163084702907712 - nodes in this community are weakly interconnected._
- **Why does `hbRun()` connect `script-10-cloud-sync.js` to `State (2 Dec 2026, Rounds 66–127)`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `script-02-day-main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.059233449477351915 - nodes in this community are weakly interconnected._
- **Why does `Day End Report + Deals Tracker → HubSpot-style CRM` connect `Day End Report + Deals Tracker → HubSpot-style CRM` to `1. Recommendation: app first, or add features to the HTML?`, `7. Tickets (new section)`, `3. Fix: task notes are not merged into Customers (becomes Contacts)`, `10. Decisions`, `5b. Won Deals (rename) and Lost Deals (new)`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `renderBlocks` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._