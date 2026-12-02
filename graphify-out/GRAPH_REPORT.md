# Graph Report - Abi-App  (2026-12-02)

## Corpus Check
- 525 files · ~701,210 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: (none) 16, .base 4, .ico 1)

## Summary
- 779 nodes · 1562 edges · 42 communities (40 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 82 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9f77e694`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Round 120 – calls, WhatsApp and tickets are listed as what they are
- script-10-cloud-sync.js
- script-02-day-main.js
- renderReport
- script-29-r126-rocket.js
- importExcel
- Round 122 – two kinds of box, Day End stage colours in Deals, rings in the header, themed Deals | Tickets pill
- Round 123 – copy deal name and HubSpot link from calls, WhatsApp and tickets
- Round 118 – one base for every box: cursor glow + glowing writing
- reportEntry
- Round 121 – no cursor glow in the Day End section
- Round 124 – deal merger check: finds all duplicates, merging never loses entries
- script-17-copy-emails.js
- exportPeriodExcel
- addEntry
- Round 119 – plan details stay safe, and can be edited in Deals
- script-30-r128-day.js
- script-94-r117.js
- renderBlocks
- parseTaskLine
- 2. Phone look – the big update (owner's picks, 2 Dec 2026)
- script-97-r128-dark.js
- manifest.json
- Round 125 – interactive boxes: only the writing glows
- Round 127 – no glowing pill when a button is pressed
- Round 126 – a little rocket lands on the moon when you add an entry
- hbUnionAny
- main
- build.py
- script-98-r128-undo.js
- script-84-r93.js
- State (2 Dec 2026, Rounds 66–127)
- Day End Report + Deals Tracker → HubSpot-style CRM
- 1. Recommendation: app first, or add features to the HTML?
- 7. Tickets (new section)
- 3. Fix: task notes are not merged into Customers (becomes Contacts)
- 10. Decisions
- 5b. Won Deals (rename) and Lost Deals (new)
- Round 92 – our own date / time / drop-down pickers, more glow
- r131.test.cjs
- Round 117 – look and feel (the picks from the suggestion list)

## God Nodes (most connected - your core abstractions)
1. `Day End Report + Deals Tracker → HubSpot-style CRM` - 130 edges
2. `init()` - 33 edges
3. `lget()` - 29 edges
4. `renderBlocks()` - 23 edges
5. `http()` - 22 edges
6. `connect()` - 21 edges
7. `maybeApply()` - 20 edges
8. `importExcel()` - 17 edges
9. `main()` - 17 edges
10. `applyImport()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `State (2 Dec 2026, Rounds 66–132)` --references--> `isTL()`  [INFERRED]
  CLAUDE.md → src/fDay/script-02-day-main.js
- `State (2 Dec 2026, Rounds 66–132)` --references--> `addEntry()`  [INFERRED]
  CLAUDE.md → src/fDay/script-02-day-main.js
- `State (2 Dec 2026, Rounds 66–132)` --references--> `syncStageRow()`  [INFERRED]
  CLAUDE.md → src/fDay/script-02-day-main.js
- `State (2 Dec 2026, Rounds 66–132)` --references--> `partsOf()`  [INFERRED]
  CLAUDE.md → src/fDay/script-17-copy-emails.js
- `State (2 Dec 2026, Rounds 66–132)` --references--> `chipsFor()`  [INFERRED]
  CLAUDE.md → src/fDay/script-17-copy-emails.js

## Import Cycles
- None detected.

## Communities (42 total, 2 thin omitted)

### Community 0 - "Round 120 – calls, WhatsApp and tickets are listed as what they are"
Cohesion: 0.40
Nodes (4): Cause, Fix, Round 120 – calls, WhatsApp and tickets are listed as what they are, Status

### Community 1 - "script-10-cloud-sync.js"
Cohesion: 0.06
Nodes (116): adoptNewer(), allIds(), askChoice(), autoOff(), backupLocal(), banner(), bclear(), bget() (+108 more)

### Community 2 - "script-02-day-main.js"
Cohesion: 0.06
Nodes (43): addPhoneField(), autoOpen, CAT_LABELS, cleanDay(), countdownLabel, countdownTime, countdownWrap, CYCLES (+35 more)

### Community 3 - "renderReport"
Cohesion: 0.12
Nodes (27): activityLines(), actStats(), clockLines(), cycLine(), dayBodyLines(), daysWithEntries(), entryCount(), fmt12() (+19 more)

### Community 4 - "script-29-r126-rocket.js"
Cohesion: 0.17
Nodes (26): ac(), angDiff(), bez(), bezT(), buzz(), cfg(), colour(), dayOff() (+18 more)

### Community 5 - "importExcel"
Cohesion: 0.19
Nodes (19): cellStr(), cycleOf(), editFields(), fmtNum(), hasVal(), headKey(), importExcel(), inferPricing() (+11 more)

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
Cohesion: 0.10
Nodes (29): atGet(), atSuffix(), buildSection(), clockCells(), cycleMark(), ensureHourSlot(), entryHtml(), entryRows() (+21 more)

### Community 10 - "Round 121 – no cursor glow in the Day End section"
Cohesion: 0.50
Nodes (3): Change, Round 121 – no cursor glow in the Day End section, Status

### Community 11 - "Round 124 – deal merger check: finds all duplicates, merging never loses entries"
Cohesion: 0.50
Nodes (3): Round 124 – deal merger check: finds all duplicates, merging never loses entries, Status, What was checked (made-up deals, every kind of duplicate I could think of)

### Community 12 - "script-17-copy-emails.js"
Cohesion: 0.07
Nodes (37): chips(), chipsFor(), copyText(), fb(), cpIco(), deals(), decorateAll(), decorateEntries() (+29 more)

### Community 13 - "exportPeriodExcel"
Cohesion: 0.21
Nodes (14): buildXlsx(), sheetXml(), colLetter(), crc32(), downloadBlob(), downloadPeriodHtml(), exportDays(), exportPeriodExcel() (+6 more)

### Community 14 - "addEntry"
Cohesion: 0.18
Nodes (15): addEntry(), atSet(), closePasteImport(), copyText(), dayFromText(), hubTaskSaved(), importAny(), importReportText() (+7 more)

### Community 15 - "Round 119 – plan details stay safe, and can be edited in Deals"
Cohesion: 0.40
Nodes (4): Round 119 – plan details stay safe, and can be edited in Deals, Status, What changes, What was checked (found in the code)

### Community 16 - "script-30-r128-day.js"
Cohesion: 0.14
Nodes (24): addUR(), bl(), buildSelectors(), closeSheet(), deals(), drawPager(), drawRecent(), el() (+16 more)

### Community 17 - "script-94-r117.js"
Cohesion: 0.13
Nodes (20): alldocs(), applyDensity(), bump(), cfg(), esc(), fade(), frameDocs(), hookFrames() (+12 more)

### Community 18 - "renderBlocks"
Cohesion: 0.16
Nodes (22): applyImport(), atDel(), clearEditing(), deAcc(), defaultDay(), ensureInShift(), fmtDur(), generateHours() (+14 more)

### Community 19 - "parseTaskLine"
Cohesion: 0.43
Nodes (7): fixMergedDays(), fixMergedEntry(), fixMergedObject(), parseTaskLine(), splitDealNotes(), splitPriceText(), splitStagedDeal()

### Community 20 - "2. Phone look – the big update (owner's picks, 2 Dec 2026)"
Cohesion: 0.11
Nodes (17): 1. Day End hour boxes (done), 2. Phone look – the big update (owner's picks, 2 Dec 2026), Also picked (fourth list, 35–55 answers), Audit of the phone screens today (screenshots of Day End, Dashboard, Tasks at 390 px) – why it feels complicated, Dark mode look (owner, 2 Dec 2026) – for desktop AND phone (the features 13–44 above are phone only), Everything decided so far, for the next sessions (kept in CLAUDE.md State and FEATURE_LIST.md as well), Fifth round answers (56–75), IMPLEMENTATION PLAN (R130 onward) – everything below is built, tested and deployed, in this order (+9 more)

### Community 21 - "script-97-r128-dark.js"
Cohesion: 0.27
Nodes (16): apply(), card(), cfg(), docs(), haptic(), lg(), ls(), mountFrame() (+8 more)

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

### Community 27 - "main"
Cohesion: 0.24
Nodes (15): main(), dash(), dock(), el(), focusBtn(), hap(), labels(), later() (+7 more)

### Community 28 - "build.py"
Cohesion: 0.27
Nodes (5): build(), build_iframe(), deploy(), esc(), read()

### Community 29 - "script-98-r128-undo.js"
Cohesion: 0.52
Nodes (6): doRedo(), notice(), record(), run(), snap(), undo()

### Community 105 - "State (2 Dec 2026, Rounds 66–127)"
Cohesion: 0.16
Nodes (18): CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app), graphify, Standing rules (obey every round), State (2 Dec 2026, Rounds 66–132), Tests, What this is, calcPrice(), captureUI() (+10 more)

### Community 160 - "Day End Report + Deals Tracker → HubSpot-style CRM"
Cohesion: 0.02
Nodes (125): 0. Ground rules (apply to every phase), 11. Build order and acceptance, 2. Current state (do not change; for reference), 4. Data model (HubSpot-style, relational), 5. Deals (replaces "Customers" as the main section), 6. Contacts (renamed from Customers), 8. More HubSpot-style features worth adding, 9. App-level requirements (needed once this becomes an app) (+117 more)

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

### Community 202 - "r131.test.cjs"
Cohesion: 0.07
Nodes (20): open(), pad(), seed(), ymd(), pad(), seed(), ymd(), LK() (+12 more)

### Community 262 - "Round 117 – look and feel (the picks from the suggestion list)"
Cohesion: 0.50
Nodes (3): Round 117 – look and feel (the picks from the suggestion list), Status, What changes

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `State (2 Dec 2026, Rounds 66–132)` connect `State (2 Dec 2026, Rounds 66–127)` to `script-10-cloud-sync.js`, `reportEntry`, `script-17-copy-emails.js`, `addEntry`, `script-94-r117.js`, `renderBlocks`?**
  _High betweenness centrality (0.223) - this node is a cross-community bridge._
- **Are the 20 inferred relationships involving `init()` (e.g. with `script-10-cloud-sync.js` and `devId()`) actually correct?**
  _`init()` has 20 INFERRED edges - model-reasoned connections that need verification._
- **Should `script-10-cloud-sync.js` be split into smaller, more focused modules?**
  _Cohesion score 0.056862745098039215 - nodes in this community are weakly interconnected._
- **Why does `hbRun()` connect `script-10-cloud-sync.js` to `State (2 Dec 2026, Rounds 66–127)`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `script-02-day-main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05603864734299517 - nodes in this community are weakly interconnected._
- **Why does `hbHtml()` connect `script-10-cloud-sync.js` to `State (2 Dec 2026, Rounds 66–127)`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `renderReport` be split into smaller, more focused modules?**
  _Cohesion score 0.1168091168091168 - nodes in this community are weakly interconnected._