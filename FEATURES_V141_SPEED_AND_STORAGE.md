# FEATURES V141 — the lag, the storage wall, and the Deals section

Round 141. Measured first, then fixed. Nothing is removed.

---

## First: Supabase will not fix the lag, and I should say so before building anything

You asked for all the data to live in Supabase so the app stops being laggy. I measured where the lag actually is, and moving storage would not touch it — it would make things slower.

| what I measured | number |
|---|---|
| one Deals board redraw, `hubDeals.render()` | **1,344 ms** |
| the data layer behind it, `deals()` | **30 ms** |
| DOM nodes after opening Deals | 1,278 → **20,147** |

The reading of data takes 30 ms. The **drawing** takes 1,344 ms. Putting the data in Supabase would replace a 30 ms local read with a 100–400 ms network round trip, and the 1,344 ms of drawing would still be there — so the app would get slower, and it would stop working on a bad connection or offline, which is most of what a phone is for.

**Supabase is already your cloud store.** The `kv` table holds a synced copy of everything; that is what keeps your phone and PC together. This round does not change it, does not change its schema, and does not change the sync protocol — so every other device and anything else reading that table keeps working exactly as before. That is the "other apps still work" part.

**What is actually wrong with storage** is different and urgent: localStorage holds **4.7 MB against a 5 MB browser cap**. I probed the headroom and hit the cap — you have roughly **400 KB left**, after which writes fail *silently*. Of that 4.7 MB, your real data is about 600 KB:

| key | size | what |
|---|---|---|
| `hub_hist_v1` | 2,375 KB | undo history |
| `hub_autobk_v1` | 909 KB | safety backups |
| `hub_hourly_v1` | 487 KB | hourly backups |
| `smartText_v1` | 284 KB | smart text |
| `dayEndReport_v6` | 256 KB | **your data** |
| `followTasks_v1` | 236 KB | **your data** |
| `deals_v1` | 59 KB | **your data** |

So the storage fix is to get the 3.8 MB of history and backups **out of localStorage**, not to move your data to the cloud. They go to **IndexedDB**, which your app already uses (`hubStorage`, R115), which has no 5 MB cap and which is asynchronous so it never blocks the page.

---

# Part 1 — the storage wall

**1a. The four heavy keys move to IndexedDB.** `hub_hist_v1`, `hub_autobk_v1`, `hub_hourly_v1` and `smartText_v1` are read and written through a new `hubBig` shim that keeps the same `getItem`/`setItem` shape the existing code uses, but stores in IndexedDB (`hubBigStore`) and keeps only a short pointer in localStorage. Existing values are moved across once, on first run, and only deleted from localStorage after the IndexedDB write has succeeded.

**1b. Caps, so it cannot creep back.** Undo history 200 entries (was unbounded), safety backups 3 slots, hourly backups 24. Whatever is trimmed is written to the IndexedDB archive first, never dropped.

**1c. A storage meter in Settings** — how much localStorage is used, how much IndexedDB holds, and a **Tidy up now** button. It warns at 80%.

**1d. Supabase is untouched.** Same `kv` table, same keys, same sync. The four big keys were already excluded from the hourly backup and are not pushed, so nothing about the cloud changes.

---

# Part 2 — the Deals board draws 542 cards at once

**2a. Windowed columns.** Each column renders **40 cards**, with a sentinel at the bottom; scrolling the column adds the next 40. A column header shows `showing 40 of 100`. Drag, select and the ⋯ menu keep working on rendered cards, and dragging onto a column still drops at the top, so nothing depends on a card being drawn.

Expected: 1,344 ms → under 150 ms for the first paint, and about 2,000 nodes instead of 20,147.

**2b. Search and filters work on the whole set, not the window** — they filter the data first, then the window applies. A filtered result under 40 shows everything, as now.

---

# Part 3 — 112 timers and 31 page-wide watchers

While the app sits **completely idle** it fires **17 DOM mutations a second**, and every one of them wakes all 31 modules that watch `document.body` with `subtree: true`. Four of those watchers and four of those timers are mine, from R136–R140; I should have watched the specific container instead of the whole page.

**3a. `hubBus`** — one `MutationObserver` for the page. It batches what changed into a single `requestAnimationFrame` and tells subscribers which sections were touched, so a module that cares about Tasks is not woken by a change in Deals. `hubBus.on(selector, fn)`.

**3b. `hubTick`** — one timer. Modules register a job and a cadence (`hubTick.every(4000, fn)`); the scheduler runs them from a single interval, skips them while the tab is hidden, and spreads them so they never land on the same frame.

**3c. Converted this round:** the four modules I wrote — R136 tasks, R137 tasks, R138 deals, R140 look. That removes 4 page-wide observers and 4 timers and, more importantly, gives the other 27 a shim to move to.

**Honest scope:** I am **not** converting all 31 files in this round. Rewriting the observer in 27 modules I did not write, in one pass, is how a working app gets broken. The four I own go first, the API is there, and the rest can follow a few per round.

---

# Part 4 — the Deals layout

**4a. The floating moon.** `#hbMoon.moved.show` — the stand-in mini moon — leaks out of Day End and sits over the middle of the Deals board, covering a column. It is hidden outside the Day End section.

**4b. Cards.** A fixed minimum height so columns stop being ragged, the deal name clamped to two lines with the full name on hover, and the empty input under the name removed from the card face (it is still in the card's own editor).

**4c. The header.** One row: title, count, search, filters, New deal, Select. The three rings and "Going cold" move onto a second, quieter line with matching baselines. "542 shown" folds into the title as "Deals · 542".

**4d. The Quick Add rail** no longer overlaps the last column — the board gets right padding equal to the rail's width.

---

# Part 5 — three wrong numbers

**5a. "Won (month) 0"** next to a Closed Won All column reading 93. It is the R139 two-definitions problem in a tile I did not convert; it now uses `hubLib.wonDeals`.

**5b. "Going cold 282"** of 542. My R138 default counts a deal with no Day End contact entry as infinitely cold, which is most of them. Fixed: a deal with **no contact history at all** is judged on its own age against a separate, longer threshold (default 30 working days), and the chip never counts a deal with no date at all.

**5c. The rings** (Open / Won (month) / Follow-ups) are recomputed from the same source as the tiles, so the header and the board agree.

---

# Part 6 — paint cost

On the Deals screen **1,869 elements carry a box-shadow** and **21,581 have a CSS transition**. Every scroll repaints a large part of that.

**6a.** Transitions are narrowed from `all` to `transform, opacity, background-color, border-color` on list items, cards and chips. Nothing visible changes; the browser stops watching every property.
**6b.** List items (deal cards, task rows, entries) lose their box-shadow in the glow look, keeping it on containers only. The Vercel dark mode already has no shadows on rows.
**6c.** `content-visibility: auto` on off-screen board columns, so the browser skips laying out what is scrolled away.

---

# Part 7 — splitting the 4.1 MB file: deliberately NOT in this round

The file is 4.1 MB: 2.4 MB of JavaScript in 110 `<script>` tags and 0.6 MB of CSS in 103 `<style>` tags, re-parsed on every load. Splitting it into cached external files is the right thing and it is on the list.

**It is not in this round, and here is the reason.** It changes what `tools/build.py` emits, what `vercel.json` serves and what `sw.js` caches — the three things that decide whether your live site comes up at all. Doing it in the same change as a storage migration and a render rewrite means that if the site breaks, we would not know which of the three did it. It deserves its own round with its own test of the deployed site.

It is also the smallest felt gain of the seven: it improves the **second** load, while parts 2, 3 and 6 improve every interaction all day. Say the word and it is R142, on its own.

---

## Files

New:
- `source/src/hub/script-104-r141-core.js` — `hubBig` (IndexedDB shim), `hubBus`, `hubTick`, the storage meter.
- `source/src/hub/script-105-r141-deals.js` — windowed columns, the layout fixes, the three number fixes.
- `source/src/hub/style-50-r141.css` — layout and paint.
- `source/tests/node/r141.test.cjs`.

Changed (fixes only):
- `script-100-r136-tasks.js`, `script-101-r137-tasks.js`, `script-102-r138.js`, `script-103-r140.js` — onto `hubBus` / `hubTick`.
- `script-102-r138.js` — the going-cold rule.
- `source/src/index.template.html` — three `@@INCLUDE@@` lines.
- `FEATURE_LIST.md`.

Not touched: the cloud sync, the Supabase schema, `hubStorage`'s own mirror.

---

## Test (`r141.test.cjs`)

1. `hubBig` writes a value, reads it back, and localStorage holds only a pointer.
2. An existing localStorage value is moved to IndexedDB once and only removed after the write succeeds.
3. Undo history is capped at 200 and the overflow is archived, not dropped.
4. The storage meter reports a figure and warns past 80%.
5. A 300-card column renders 40, and scrolling adds the next 40.
6. A search that matches 12 of 300 shows all 12.
7. `hubBus` fires once per frame for a burst of mutations, and only for subscribers whose selector matched.
8. `hubTick` runs a job at its cadence from one interval and skips it while hidden.
9. The mini moon is hidden outside Day End.
10. Going cold no longer counts a never-contacted deal as cold before its own threshold.
11. The Won (month) tile matches `wonDeals`.
12. List items have no box-shadow in the glow look; containers still do.
13. Phone 390px: the board scrolls, nothing overflows sideways.
14. No page errors.

---

## Status

**Done and tested — `r141.test.cjs`, 19 checks, all pass.** Regression run, all pass: `r140`, `r139`, `r138`, `r137`, `r136`, `r135`, `check`, `sync2`.

### Part 1 — storage
Done. `hubBig` patches `getItem`/`setItem` so the four heavy keys read and write to IndexedDB (`hubBigStore`) with only a pointer left in localStorage. Existing values move once, and are removed from localStorage **only after** the database write succeeds. Caps: history 200, backups 3, hourly 24 — the overflow is archived, never dropped. A storage meter and a **Tidy up now** button are in Settings. Supabase, its schema and the sync path are untouched.

**A race I had to guard:** IndexedDB loads asynchronously, so for the first milliseconds of a page load the cache is empty. A module that read history then, got nothing, and wrote a fresh empty list back would have **wiped it**. Writes before the load completes are now queued, and when the stored value arrives the longer of the two wins while the other is archived. Nothing can shrink a big key by racing the loader.

### Part 2 — the Deals board
Done, and deeper than the md promised. Hiding cards after the fact would only have saved paint, not the 1,344 ms, because `script-13` still *built* all 542. One expression in its board builder now asks `hubR141.slice()` first, so the cards past the window are **never created**. Each column builds 40; "Show more" and scrolling to the bottom build the next 40.

### Part 3 — the watcher and the timers
Done for the four modules I own: `hubBus` (one page observer, batched to one callback per frame, and a subscriber is only woken when its own selector matched) and `hubSched` (one interval, one job per tick, nothing while the tab is hidden). Tested: a burst of 50 mutations wakes a subscriber once; a subscriber whose selector did not match is not woken at all.

**Named `hubSched`, not `hubTick`:** `script-66-mob41.js` already owns `window.hubTick` for the haptic tick sound. My first version clobbered it — that would have broken the haptic feedback. Caught by the test.

**Still 27 modules to go.** The API is there; converting them is a few per round, not one pass.

### Parts 4, 5, 6
Done: the mini moon is hidden outside Day End; cards get a minimum height and a two-line clamp with the full name on hover; the dead empty input is off the card face; the Quick Add rail no longer overlaps the last column; Won (month) and the rings read from `wonDeals`; going cold judges a never-contacted deal on its own age against a 30-working-day threshold (editable) instead of calling it infinitely cold; transitions are narrowed from `all`; list rows lost their shadow while containers keep theirs; off-screen columns get `content-visibility`.

**A second collision found on the way:** R137 and R140 were both toggling the `r135-warm` class, and my old every-mutation observer had been hiding it by constantly undoing R137. With the observer slowed to something sane, the fight showed up. There is one owner now: the dark-mode style setting.

### Not done / not verified
- **Part 7, the 4.1 MB file split, is not in this round** — the reason is in its own section above. It is R142 whenever you want it.
- **The speed gain is reasoned, not yet measured end to end.** I measured 1,344 ms on your live app *before* the change. I could not reproduce that measurement in the test harness with stand-in data — the board would not build from a stub — so the figure after is not something I can quote honestly yet. What is proven is that the card count built per column drops from up to 100 to 40. I will measure the real number on your live app once this deploys.
- **Only 4 of 31 page-wide watchers converted**, and 4 of 112 timers.
- The storage migration has been tested on a seeded 500-entry history, **not** on your real 2.3 MB one. It is written to keep localStorage's copy if the database write fails.
- **Not tested on a real iPhone**, and **not tested against the real cloud**.
- `graphify update .` not run — CLI not installed, installs blocked.

**Deployed:** merged to `main` and pushed.
