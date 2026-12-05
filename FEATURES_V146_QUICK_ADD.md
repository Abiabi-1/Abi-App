# FEATURES V146 — Quick Add opening and closing

Round 146. You said opening and closing Quick Add feels slow. It is, it is measurable, and the cause
is one thing.

## Measured, with your data volumes seeded (206 days, ~55,000 entries)

| | worst single frame |
|---|---|
| opening Quick Add | **273 ms** |
| closing it | **197 ms** |

Reproducible across five opens and five closes, barely any spread.

## The cause

`hubDeals.deals()` rebuilds the whole deal list by walking every entry in the entire history. One tap
on Quick Add calls it **15 to 19 times**. Closing calls it **16 to 17 times**.

| | calls | time in `deals()` |
|---|---|---|
| open | 15–19 | 184–247 ms |
| close | 16–17 | 122–192 ms |

That is the whole freeze. The panel itself is only 197 nodes; it is not the drawing.

The profile agrees: the time sits in `digits`, `eachTask`, `stageName`, `isLink` and `deals` — the
per-entry work inside that walk, done fifteen times over for a single tap.

## Two wrong guesses first, for the record

1. I suspected the `MutationObserver` in `fDay/script-30-r128-day.js`, which watches the whole panel
   subtree, and I thought `syncSel()` writing into the panel it observes would make it feed itself.
   **Measured: zero mutations and zero `deals()` calls while the panel sits open.** No loop.
2. I expected the cost to be spread over the open animation. It is not; it is entirely in the click
   handler burst.

## The fix

**Cache `deals()` on its inputs.** Its result depends on exactly three stored things: `deals_v1`, the
day history, and the Won Deals tracker. While all three are unchanged, the answer cannot have
changed, so it is kept and reused.

The day history is compared **by object identity**, not by text: R144 made `readDays()` hand back the
same object while the stored text is byte-for-byte unchanged, so identity is a correct and free test.
The other two are small, so their text is compared directly.

This makes a stale list impossible rather than merely unlikely — any write to any of the three
changes the key, so the next call recomputes. No invalidation hooks to get wrong.

Fifteen walks of the history become one.

### Why this is safe

`deals()` returns `{ list, D }`. If callers mutated either, a shared copy would leak changes between
them. I checked: `save()` is private to `script-13-deals.js`, so no outside caller can persist `D`,
and a search for in-memory mutation of a deal's fields across every hub and fDay script found three
hits, none of them on a `deals()` result — two are template objects and one is a tracker row. Reads
only.

It also helps everywhere else, because `deals()` is called from about fifty places across the app,
not just Quick Add.

## Files

- `source/src/hub/script-13-deals.js` — `deals()` cache, `dealsFresh()` keeps the original body.
- `source/tests/node/r146.test.cjs` — new.

## Status

**Done and tested in this container (headless Chromium, fake cloud):**

- **The cause is fixed.** `deals()` is still asked for 15–17 times per tap, but the walk now happens
  once: **184–247 ms → 1–5 ms on open**, and **122–192 ms → 1–5 ms on close**.
- **JavaScript during open/close is now effectively gone.** A profile of four open/close cycles went
  from roughly 500 ms of JS self-time (`digits`, `eachTask`, `stageName`, `isLink`, `deals`) to
  **32 ms**, and nothing app-level appears in the top of the profile any more.
- **What you will feel**, measured over 8 cycles with a steadier metric than a single worst frame:

  | | before | after |
  |---|---|---|
  | blocking time per open+close | 608 ms | **485 ms** |
  | worst frame | 221 ms | **161 ms** |

  So about **20–27% better**, not the near-total fix the JS numbers alone would suggest. The honest
  reason is below.
- **Staleness is covered by tests, not by hope.** Checks B1–B3 change each of the three inputs in turn
  and assert the list updates immediately; C1 compares a cached list against a freshly computed one
  field for field.
- `r146.test.cjs`: 11 checks, all passing. Regressions green: `r145`, `r144`, `r142`, `r141`, `r140`,
  `r136`, `r128`, `r124`, `r122`, `r120`, `r119`, `r116`, `check`, `sync2`, `appupdate`.
- Because `deals()` is called from about fifty places, this should make other sections a little
  quicker too. I did not re-run the full per-section benchmark to put a number on that, so I am not
  claiming one.

**Not done / not verified:**

- **About 485 ms of blocking per open+close remains, and it is not JavaScript.** I could not
  attribute it. What I ruled out, by measuring:
  - **The glass blur on the panel looked like the answer and then did not replicate.** One run showed
    193 ms → 145 ms with the blur off; a second run showed the blur off being *worse* than leaving it
    on (172 vs 167 ms), with samples spread 130–305 ms. Smaller blur radii looked worse still. That
    is noise, not a finding, so **I did not touch the look of your panel.**
  - `will-change`, `contain`, removing the shadow, removing the transition: all within noise.
  - Style recalculation and layout together account for only about **51 ms** of the cycle
    (`Performance.getMetrics`), so the remainder is paint and compositing, which I cannot break down
    with the tools I have here.
- **One real contributor found but not fixed:** opening Quick Add narrows the Day End page from
  **1100 px to 890 px**, so every hour block and every control in the section is laid out again.
  Making the panel overlay the content instead of resizing it would avoid that, but it changes how the
  section behaves and that is your call, not a bug fix.
- **Not tested on a real iPhone**, and not against the real cloud. The phone is where a 161 ms frame
  matters most.
- `r143`'s A1c check flaked once in the sweep under load; it passes on its own run. It is a timing
  measurement, so this is the second time it has done that — worth making it tolerant.
