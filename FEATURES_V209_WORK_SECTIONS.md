# R209 – Work sections redesign (Tasks, Deals, Tickets, Won Deals, Lost Deals, Reports)

Owner request (12 Dec 2026): research HubSpot, LobbyMind, Vercel and the reference POS in the owner's Chrome, then improve Tasks, Deals, Tickets, Won Deals, Lost Deals and Reports in the Analytics look, phone and PC. Nothing else may change. Then check lags.

## Research (read-only, owner's Chrome)
- HubSpot: saved-view tabs, one search + Filter + Sort row, stage totals in column header, sticky list header, pager with total count.
- LobbyMind: filter chip row, sortable headers, quiet toolbars.
- Vercel: monochrome, thin lines, search + view toggle on one row, cards with one summary line.
- Reference POS: title + one sentence subtitle, primary button + "More", search + Filter on one row, two-line cells, pager "1–20 of N".

## Problems found in the current app
1. Tasks / Deals / Lost: "Saved views / Owner" bar sits as a loose row above the title and overlaps on phone.
2. Tasks phone header: buttons, counter and day label float at random positions.
3. Deal cards: names cut / cards tall with empty space.
4. Lost Deals: tiles and tools stack loosely; Select button floats.
5. Won Deals page: separate header look (sync pill, date pill, two theme buttons) and one long scroll on phone.
6. Reports: type chips wrap into many rows on phone.

## What gets built (additions only, one new style file + one small script)
- `hub/style-60-r209-work.css`, everything scoped to `#tasksView, #dealsView, #ticketsView, #lostView, #reportsView` (hub) and the Won Deals frame body class `r209w`. No rule touches another section.
- Shared toolbar: Saved views + Owner = one quiet pill row, no overlap, scrolls sideways on phone.
- Tasks phone header: tidy grid (title/count left, buttons right, day chips scroll row).
- Deal cards: names wrap to two lines, tighter padding.
- Lost Deals: tiles 4 across on PC / 2 on phone, Select and Add in one row.
- Won Deals page (frame): compact header row, phone jump chips (Add · Chart · Breakdown · Reports) that scroll to each card.
- Reports: chip rows scroll sideways on phone, cards use Analytics box look.
- All colours from the existing palette variables; dark only.

## Status
Done and built: `hub/style-60-r209-work.css` (shared Saved views/Owner pill row, two-line deal names, Lost tiles 4/2 across, Reports chip rows scroll on phone, Tasks phone header wrap), `fDeals/style-15-r209.css` + `fDeals/script-22-r209.js` (compact Won Deals header, phone jump chips Add / Chart / Revenue / Breakdown / Reports).
Tested: build OK; r191, r194, r172, r184, r165 FAILS 0; r173 has 1 failure (`.cm-col none`) that is identical on the build before this round. Screenshots on 390 px and 1366 px checked for Tasks, Deals, Won Deals.
NOT done / honest limits: this is a modest restyle, not a full rebuild. The Deals and Tickets phone headers still stack several rows (old layout rules kept); no list pager "1-N of M", no sortable headers, no saved-view tabs like All / Due today / Overdue (not built). Tickets and Lost Deals phone were not re-inspected after the change. Lag check: idle profile with 3,200 deals at 4x slowdown shows no new long tasks from this round (CSS only), but I did not re-measure open times per section. Not tested on a real iPhone or the real cloud.


## Part 2 (owner follow-up, 12 Dec 2026)
- Phone moon: the owner's moon photo (grey, cropped, embedded in `hub/script-111-r191-phone.js`) is tinted with the palette; position, size and glow unchanged; the generated surface is the fallback until the photo loads.
- Closed Won All "why?" pop-up: no longer shown (`askWon` in `hub/script-102-r138.js` returns at once; the Settings switch still exists but has no effect). Test r138 updated.
- Phone clock-in sheet (tap the moon): new look in `hub/style-56-r191-phone.css` + two markup hooks in `sheetHtml` (status chip, timeline dots); actions unchanged. Phone only; nothing else in Day End and nothing on desktop changed.
- Sections: phone Deals cards = compact tile (two-line name, age + menu top, links + status bottom); Lost Deals tiles/tabs/tools; Tasks bar and day chips; Tickets untouched apart from the shared Saved views row; desktop = softer borderless tiles.
- Tested: r191, r194, r172, r184, r165, r138 pass; lag profile shows no long tasks at idle and Deals open 107 ms max (no throttle). Screenshots checked on 390 px and 1366 px.
- Not done: no pager / view tabs / sortable headers; not tested on a real iPhone.

## Part 3 - double picker on iPhone (clock sheet + drop-downs)
Cause found: (1) the app's own time boxes in the clock sheet sat inside `<label>` tags, so a tap on the label still asked the iPhone for its native picker; (2) after a tap the app called `focus()` on drop-downs, which can open the iPhone list beside the app list.
Fix: `hub/script-83-r92.js` no longer focuses any picker control on a phone and also finds drop-downs by position (`hit`); the clock sheet shift tiles are plain boxes with the time box filling the whole tile (`sheetHtml` in script-111 + style-56). A first try that made drop-downs untouchable (`pointer-events:none`) was reverted: it broke drop-downs that sit over the page frames.
Tested (touch emulation, `source/tests/node/r209pick.test.cjs`): shift start / end / add time / caption tap / Owner drop-down / Day End deal stage drop-down: app picker opens, the real control is never focused; r92, r198, r194, r191 pass. NOT tested on a real iPhone: the iPhone's own picker cannot be seen in this test environment, so please try it and tell me if it still shows.

## Part 4 - Reports like the reference app, calendar attendance, deal suggestion list on iPhone (12 Dec 2026)
- Reports (`hub/script-106-r165-reports.js`, `hub/style-60-r209-work.css`): home = segmented control Reports | Saved, search, topic labels (Day End / Sales / Deals / Support) with stacked cards (title, one line, chevron). Tapping a card opens a report page: back button, big title + line, Period / Group / Options cards, PDF EXPORTS rows (PDF, Print) and CSV EXPORTS rows (CSV, Excel, detailed entries on Day End reports, Copy), Save card, then the preview table. Saved reports are under the Saved tab. Phone one column, desktop two columns. Exports use the same code as before. Tests r165 / r166 updated to the new layout and pass.
- HR Calendar (`hub/script-39-hr.js`): days with Day End entries but NO clock punches now show attendance derived from the Day End hour boxes (first hour with an entry start to last hour with an entry end), tagged "Day End" in the cell, counted in the range totals. Days with real punches, holidays, leave, days off, locked weeks and future days are left alone; today ends at the current time. Nothing is saved by showing it: a "Save N days as attendance" button in the calendar bar opens the existing Fill dialog (choose Fill / Off day / Skip, edit times, undo available). Test `r210cal.test.cjs`.
- Deal name / link suggestion list on iPhone: on a phone the browser's own suggestion list (`list=`) is replaced by the app's own list under the box (`hub/script-83-r92.js`, `.r92-dl` in `style-27`; Day End boxes in `fDay/script-17`). Real drop-downs (`select`) on phones no longer take touches (`style-27`). Test `r210dl.test.cjs`, r209pick, r194, r198, r92 pass.
- Honest limits: iPhone behaviour is emulated, not tested on a real iPhone; the calendar counts the span of the hour boxes as worked (a gap in the middle is not removed unless a break is saved); Tasks / Deals / Won / Lost are still the modest restyle (no pager or view tabs yet); the full live-site audit and final lag check are reported separately.

## Part 5 - all palettes check (12 Dec 2026)
- All 8 palettes on PC and phone (`r169pal.test`): sections render, no overflow, tokens set, moon follows the palette, no page errors. Passed.
- Sweep of 10 sections x 8 palettes at 4x CPU slowdown with 3,200 deals (phone): no page errors, no overflow. Opening a section takes about 0.5 s (Dashboard, Tasks, Reports, HR) to 1.0-1.4 s (Deals, Tickets, Analytics) in that slowdown (roughly a quarter of that on a normal phone); the numbers are the same in every palette, so none is palette related. Not freezes, but Analytics / Deals / Tickets opens are still the slowest.
- Small change: `small()` caches its media query and `np()` skips when the width did not change (`hub/script-83-r92.js`); profile shows the remaining cost is page layout when a section opens, not this function. Picker tests r92 / r194 / r198 / r209pick / r210dl pass.

## Part 6 - phone layout only on phones (R211, 12 Dec 2026)
- Problem: making the desktop window narrow (<= 820 px) switched Day End to the phone layout (moon header, swipe pages).
- Fix: the phone shell (`hub/script-111`, `hub/script-99`, `fDay/script-30`; Day End pager follows it) now needs a real phone (touch as main pointer, or a mobile browser) AND a width <= 820 px. A narrow desktop window keeps the desktop Day End and the desktop Quick Add (day, hour grid, type row, details). Override for testing: localStorage `hub_phone_force` = `1` (phone) / `0` (desktop).
- Tests: `r211.test.cjs` (narrow desktop = no phone classes and no overflow; phone = shell on); `_h.cjs` makes narrow test windows act as phones. r191 / r192 / r194 / r198 / r209pick / r92 / r168 / r174 / r172 / r210cal pass. `r130` (2 Dark-mode checks) and `r133` (crash) fail the same way on the build before this change.
- Not changed: other sections (Deals, Tickets, nav bar) still adapt to width <= 820 px as before; the bottom tab bar still shows on a narrow desktop window. Not tested on a real iPhone or a real narrow Windows window.

## Part 7 - new sign-ups and the deal name autofill (R212, 12 Dec 2026)
- Cause: the Deal name suggestion list (`lists()` in `fDay/script-17`) kept only the newest 1,500 names. Shared-pool names have no date, so they sort last: an account with few or no deals of its own saw only the first 1,500 of ~3,200 shared names; a name past that never appeared when typed.
- Fix: own deals are capped at 1,500 as before, shared names are added on top (up to 6,000), and the list refreshes when its size changes.
- Also (`hub/script-100`): a new account has no pool id until it looks for it, and that only happened once 8 s after opening; if the cloud was not signed in yet it waited up to 5 minutes. It now retries every 4 s (up to 4 minutes) until the first sync works, and clicking into the deal / link box tries again.
- Test `r212.test.cjs` (new account, 2,600 shared names: list holds all, a late name fills link + stage); fails on the build before the fix, passes now. r154 / r157 / r188 / r210dl / r123 pass.
- Not checked: a real new sign-up against the real cloud. A new account also needs to be in the pool (Settings > Shared pool > People: add it, or turn on "Add new sign-ups automatically").

## Part 8 - R213: shared pool shares everything, new items shared by themselves
- Gap found: the pool kept ONE HubSpot link per name, so 15 same-name deals with different HubSpot ids lost links; and a new deal waited for the 5 minute round.
- Fix (`hub/script-100-r154-pool.js`): a pool item can carry a 5th entry with up to 6 more links (`[name, link, stage, ts, [more links]]`); `mergeNames` unions links, `localNames` sends all links of a deal, `entries()` returns all of them to autofill. Old 4-item rows still read. A change to Day End / deals data now starts a share about 25 s later (`storage` event), on top of the old timers.
- Left out on purpose (privacy rules): names with an e-mail sign, 7+ digit runs, or under 2 characters (e.g. "a", "1", one "[SIGNUP] ...@..." name) are never shared.
- Test `r213.test.cjs` (two links per name, stage kept, B sees both, old rows, new deal reaches pool by itself); r154, r157, r188, r212 still pass.
- Not done / not tested: real cloud; an account on the old build rewrites rows without the extra links until it updates, then the next sync restores them; existing pool rows get their extra links only when each account syncs once.

## Part 9 - R214: copied text pastes in the default font
- Cause: when text was copied by selecting it on the page (mouse / long-press, Ctrl+C), the browser put the app's styled HTML on the clipboard, so pasting elsewhere brought the app's odd font, size and colours. The Copy buttons already used plain text.
- Fix: `hub/script-112-r214-plaincopy.js`, loaded in the hub, Day End and Won Deals pages: a `copy` listener puts only the selected text (`text/plain`) on the clipboard. Typing boxes (input / textarea) are untouched; Copy buttons unchanged.
- Test `r214.test.cjs` (hub + Day End: only plain text, no HTML; Won Deals: script installed, frame hidden in the test). r123, r194 still pass.
- Not tested: pasting into a real WhatsApp / HubSpot / Notes on a real iPhone. If a paste still looks odd, tell me where you paste it.
