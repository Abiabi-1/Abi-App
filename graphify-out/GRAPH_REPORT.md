# Graph Report - Abi-App  (2026-12-02)

## Corpus Check
- 491 files · ~670,660 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: (none) 16, .base 4, .ico 1)

## Summary
- 390 nodes · 852 edges · 25 communities (21 shown, 4 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b130f8f4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- script-94-r117.js
- init
- script-10-cloud-sync.js
- connect
- http
- onSubmit
- cycle
- merge3
- Round 118 – one base for every box: cursor glow + glowing writing
- script-13-deals.js
- hbUnionAny
- script-95-r118.js
- starterOnly
- setupOnly
- CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)
- Day End Report + Deals Tracker → HubSpot-style CRM
- 1. Recommendation: app first, or add features to the HTML?
- 7. Tickets (new section)
- 3. Fix: task notes are not merged into Customers (becomes Contacts)
- 10. Decisions
- 5b. Won Deals (rename) and Lost Deals (new)
- Round 92 – our own date / time / drop-down pickers, more glow
- r117.test.cjs
- script-84-r93.js
- Round 117 – look and feel (the picks from the suggestion list)

## God Nodes (most connected - your core abstractions)
1. `Day End Report + Deals Tracker → HubSpot-style CRM` - 118 edges
2. `init()` - 33 edges
3. `lget()` - 29 edges
4. `init()` - 26 edges
5. `http()` - 22 edges
6. `connect()` - 21 edges
7. `openDeal()` - 21 edges
8. `maybeApply()` - 20 edges
9. `onClick()` - 20 edges
10. `render()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `State (2 Dec 2026, Rounds 66–118)` --references--> `hbRun()`  [INFERRED]
  CLAUDE.md → src/hub/script-10-cloud-sync.js
- `State (2 Dec 2026, Rounds 66–118)` --references--> `hbHtml()`  [INFERRED]
  CLAUDE.md → src/hub/script-10-cloud-sync.js

## Import Cycles
- None detected.

## Communities (25 total, 4 thin omitted)

### Community 0 - "script-94-r117.js"
Cohesion: 0.13
Nodes (20): alldocs(), applyDensity(), bump(), cfg(), esc(), fade(), frameDocs(), hookFrames() (+12 more)

### Community 1 - "init"
Cohesion: 0.19
Nodes (24): State (2 Dec 2026, Rounds 66–118), autoOff(), fixNow(), hbDownload(), hbHtml(), hbInfo(), hbMake(), hbReportText() (+16 more)

### Community 2 - "script-10-cloud-sync.js"
Cohesion: 0.14
Nodes (24): banner(), bclear(), bget0(), canon(), drafts(), dvRename(), dvStop(), frameDocs() (+16 more)

### Community 3 - "connect"
Cohesion: 0.17
Nodes (19): askChoice(), backupLocal(), bget(), bput(), cloudReload(), connect(), fetchRow(), fetchRows() (+11 more)

### Community 4 - "http"
Cohesion: 0.26
Nodes (15): devId(), devInfo(), dvBeat(), dvList(), dvMissing(), dvRegister(), dvRemove(), dvRemovedHere() (+7 more)

### Community 5 - "onSubmit"
Cohesion: 0.25
Nodes (14): adoptNewer(), closeLogin(), ensureToken(), onSubmit(), paint(), refresh(), rtToken(), saveSession() (+6 more)

### Community 6 - "cycle"
Cohesion: 0.27
Nodes (12): cycle(), esc(), hookWrites(), openMenu(), pill(), rtLabel(), rtStart(), rtWake() (+4 more)

### Community 7 - "merge3"
Cohesion: 0.47
Nodes (6): allIds(), eq(), idOf(), isCont(), isObj(), merge3()

### Community 8 - "Round 118 – one base for every box: cursor glow + glowing writing"
Cohesion: 0.40
Nodes (4): Analysis (what the two looks really are), Round 118 – one base for every box: cursor glow + glowing writing, Status, What changes

### Community 9 - "script-13-deals.js"
Cohesion: 0.10
Nodes (63): addManual(), addMonths(), ageH(), allTags(), buildQuick(), fillF(), paint(), cardH() (+55 more)

### Community 10 - "hbUnionAny"
Cohesion: 1.00
Nodes (3): hbUnionAny(), mg(), sig()

### Community 105 - "CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)"
Cohesion: 0.33
Nodes (5): CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app), graphify, Standing rules (obey every round), Tests, What this is

### Community 160 - "Day End Report + Deals Tracker → HubSpot-style CRM"
Cohesion: 0.02
Nodes (113): 0. Ground rules (apply to every phase), 11. Build order and acceptance, 2. Current state (do not change; for reference), 4. Data model (HubSpot-style, relational), 5. Deals (replaces "Customers" as the main section), 6. Contacts (renamed from Customers), 8. More HubSpot-style features worth adding, 9. App-level requirements (needed once this becomes an app) (+105 more)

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

### Community 202 - "r117.test.cjs"
Cohesion: 0.31
Nodes (4): pad(), seed(), won(), ymd()

### Community 262 - "Round 117 – look and feel (the picks from the suggestion list)"
Cohesion: 0.50
Nodes (3): Round 117 – look and feel (the picks from the suggestion list), Status, What changes

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Day End Report + Deals Tracker → HubSpot-style CRM` connect `Day End Report + Deals Tracker → HubSpot-style CRM` to `1. Recommendation: app first, or add features to the HTML?`, `7. Tickets (new section)`, `3. Fix: task notes are not merged into Customers (becomes Contacts)`, `10. Decisions`, `5b. Won Deals (rename) and Lost Deals (new)`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Are the 20 inferred relationships involving `init()` (e.g. with `script-10-cloud-sync.js` and `devId()`) actually correct?**
  _`init()` has 20 INFERRED edges - model-reasoned connections that need verification._
- **Should `script-94-r117.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1282051282051282 - nodes in this community are weakly interconnected._
- **Why does `State (2 Dec 2026, Rounds 66–118)` connect `init` to `CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `init()` (e.g. with `script-13-deals.js` and `deals()`) actually correct?**
  _`init()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `script-10-cloud-sync.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Why does `1. Recommendation: app first, or add features to the HTML?` connect `1. Recommendation: app first, or add features to the HTML?` to `Day End Report + Deals Tracker → HubSpot-style CRM`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._