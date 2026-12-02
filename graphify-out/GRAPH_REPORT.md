# Graph Report - Abi-App  (2026-12-02)

## Corpus Check
- 504 files · ~679,701 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: (none) 16, .base 4, .ico 1)

## Summary
- 522 nodes · 1000 edges · 24 communities (23 shown, 1 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 73 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `907f0e91`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- script-03-hub-sync.js
- script-17-copy-emails.js
- script-91-r105.js
- script-30-record.js
- script-76-r85.js
- script-94-r117.js
- Round 122 – two kinds of box, Day End stage colours in Deals, rings in the header, themed Deals | Tickets pill
- Round 123 – copy deal name and HubSpot link from calls, WhatsApp and tickets
- Round 118 – one base for every box: cursor glow + glowing writing
- script-13-deals.js
- Round 121 – no cursor glow in the Day End section
- Round 124 – deal merger check: finds all duplicates, merging never loses entries
- script-95-r118.js
- Round 119 – plan details stay safe, and can be edited in Deals
- CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)
- Day End Report + Deals Tracker → HubSpot-style CRM
- 1. Recommendation: app first, or add features to the HTML?
- 7. Tickets (new section)
- 3. Fix: task notes are not merged into Customers (becomes Contacts)
- 10. Decisions
- 5b. Won Deals (rename) and Lost Deals (new)
- Round 92 – our own date / time / drop-down pickers, more glow
- r122.test.cjs
- Round 117 – look and feel (the picks from the suggestion list)

## God Nodes (most connected - your core abstractions)
1. `Day End Report + Deals Tracker → HubSpot-style CRM` - 124 edges
2. `init()` - 26 edges
3. `openDeal()` - 23 edges
4. `deals()` - 20 edges
5. `onClick()` - 20 edges
6. `render()` - 19 edges
7. `initialMerge()` - 18 edges
8. `syncFromTracker()` - 16 edges
9. `load()` - 15 edges
10. `dmGroups()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `What changes` --references--> `dmGroups()`  [INFERRED]
  /home/user/Abi-App/FEATURES_V119_PLAN_SAFE.md → src/hub/script-03-hub-sync.js
- `What was checked (found in the code)` --references--> `deals()`  [INFERRED]
  /home/user/Abi-App/FEATURES_V119_PLAN_SAFE.md → src/hub/script-13-deals.js
- `State (2 Dec 2026, Rounds 66–124)` --references--> `partsOf()`  [INFERRED]
  CLAUDE.md → src/fDay/script-17-copy-emails.js
- `State (2 Dec 2026, Rounds 66–124)` --references--> `chipsFor()`  [INFERRED]
  CLAUDE.md → src/fDay/script-17-copy-emails.js
- `Cause` --references--> `eachTask()`  [INFERRED]
  FEATURES_V120_ACTIVITY_KINDS.md → src/hub/script-03-hub-sync.js

## Import Cycles
- None detected.

## Communities (24 total, 1 thin omitted)

### Community 0 - "script-03-hub-sync.js"
Cohesion: 0.11
Nodes (52): State (2 Dec 2026, Rounds 66–124), Cause, Fix, Round 120 – calls, WhatsApp and tickets are listed as what they are, Status, applyDeal(), deriveDeals(), dmAbsorb() (+44 more)

### Community 1 - "script-17-copy-emails.js"
Cohesion: 0.07
Nodes (37): chips(), chipsFor(), copyText(), fb(), cpIco(), deals(), decorateAll(), decorateEntries() (+29 more)

### Community 2 - "script-91-r105.js"
Cohesion: 0.11
Nodes (41): addWork(), buildQueue(), cardHtml(), cardRefresh(), cfg(), close(), dealOf(), dupGroups() (+33 more)

### Community 3 - "script-30-record.js"
Cohesion: 0.17
Nodes (30): actH(), actions(), b(), assocH(), box(), close(), compH(), contactModel() (+22 more)

### Community 4 - "script-76-r85.js"
Cohesion: 0.13
Nodes (29): addDay(), countUp(), curView(), esc(), frames(), frameStyles(), goalRings(), hookKeys() (+21 more)

### Community 5 - "script-94-r117.js"
Cohesion: 0.13
Nodes (20): alldocs(), applyDensity(), bump(), cfg(), esc(), fade(), frameDocs(), hookFrames() (+12 more)

### Community 6 - "Round 122 – two kinds of box, Day End stage colours in Deals, rings in the header, themed Deals | Tickets pill"
Cohesion: 0.40
Nodes (4): Changes, Round 122 – two kinds of box, Day End stage colours in Deals, rings in the header, themed Deals | Tickets pill, Status, Understanding

### Community 7 - "Round 123 – copy deal name and HubSpot link from calls, WhatsApp and tickets"
Cohesion: 0.40
Nodes (4): Cause, Change, Round 123 – copy deal name and HubSpot link from calls, WhatsApp and tickets, Status

### Community 8 - "Round 118 – one base for every box: cursor glow + glowing writing"
Cohesion: 0.40
Nodes (4): Analysis (what the two looks really are), Round 118 – one base for every box: cursor glow + glowing writing, Status, What changes

### Community 9 - "script-13-deals.js"
Cohesion: 0.10
Nodes (64): addManual(), addMonths(), ageH(), allTags(), buildQuick(), fillF(), paint(), cardH() (+56 more)

### Community 10 - "Round 121 – no cursor glow in the Day End section"
Cohesion: 0.50
Nodes (3): Change, Round 121 – no cursor glow in the Day End section, Status

### Community 11 - "Round 124 – deal merger check: finds all duplicates, merging never loses entries"
Cohesion: 0.50
Nodes (3): Round 124 – deal merger check: finds all duplicates, merging never loses entries, Status, What was checked (made-up deals, every kind of duplicate I could think of)

### Community 15 - "Round 119 – plan details stay safe, and can be edited in Deals"
Cohesion: 0.40
Nodes (4): Round 119 – plan details stay safe, and can be edited in Deals, Status, What changes, What was checked (found in the code)

### Community 105 - "CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)"
Cohesion: 0.33
Nodes (5): CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app), graphify, Standing rules (obey every round), Tests, What this is

### Community 160 - "Day End Report + Deals Tracker → HubSpot-style CRM"
Cohesion: 0.02
Nodes (119): 0. Ground rules (apply to every phase), 11. Build order and acceptance, 2. Current state (do not change; for reference), 4. Data model (HubSpot-style, relational), 5. Deals (replaces "Customers" as the main section), 6. Contacts (renamed from Customers), 8. More HubSpot-style features worth adding, 9. App-level requirements (needed once this becomes an app) (+111 more)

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

### Community 202 - "r122.test.cjs"
Cohesion: 0.09
Nodes (16): pad(), seed(), ymd(), L(), pad(), seed(), ST, ymd() (+8 more)

### Community 262 - "Round 117 – look and feel (the picks from the suggestion list)"
Cohesion: 0.50
Nodes (3): Round 117 – look and feel (the picks from the suggestion list), Status, What changes

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `State (2 Dec 2026, Rounds 66–124)` connect `script-03-hub-sync.js` to `script-17-copy-emails.js`, `script-91-r105.js`, `script-30-record.js`, `script-94-r117.js`, `CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)`, `script-13-deals.js`?**
  _High betweenness centrality (0.220) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `init()` (e.g. with `script-13-deals.js` and `deals()`) actually correct?**
  _`init()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `script-03-hub-sync.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11233766233766233 - nodes in this community are weakly interconnected._
- **Why does `Day End Report + Deals Tracker → HubSpot-style CRM` connect `Day End Report + Deals Tracker → HubSpot-style CRM` to `1. Recommendation: app first, or add features to the HTML?`, `7. Tickets (new section)`, `3. Fix: task notes are not merged into Customers (becomes Contacts)`, `10. Decisions`, `5b. Won Deals (rename) and Lost Deals (new)`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `deals()` (e.g. with `What was checked (found in the code)` and `dmNum()`) actually correct?**
  _`deals()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `script-17-copy-emails.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07439613526570048 - nodes in this community are weakly interconnected._
- **Why does `supportOf()` connect `script-13-deals.js` to `script-03-hub-sync.js`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._