# FEATURES V144 — every section: privacy, the switch freeze, and two data-loss paths

Round 144. You asked me to go through every section one by one, fix the bugs and the lag, and make
the animations smoother. I measured first, in a browser, with your real data volumes seeded (390
deals, 206 days of entries, 898 KB in local storage) — because an empty test app cannot reproduce
the lag you actually feel.

Three things came out of it, and the first one was not on your list.

---

# Part 1 — your customers' phone numbers were on the public internet

This is the most important thing in this round.

The built `index.html` — the file served at `abi-app-nine.vercel.app` — contained a hardcoded `SEED`
constant holding one real working day of your notes:

| in the deployed file | count |
|---|---|
| real Maldivian phone numbers | **20** |
| customer / company names | **17** |
| mentions of the product name | **12** |

Anyone could read all of it with View Source. The repository is public, so it was readable there
too. It had been shipping in every build.

This broke two of your hard rules at once: never store contact data anywhere, and never name the
product.

**Fixed and deployed ahead of everything else.** The seed now has the same shape, the same hours and
the same number of entries, with invented names and no numbers, so the first-run sample day still
looks and behaves as before. Scrubbed in `hub/script-03-hub-sync.js`, `fDay/script-02-day-main.js`,
the pre-drawn `#blocks` copy in `fDay/index.template.html`, and 59 test and golden files. The
paste-import example no longer shows an e-mail address; its parser is untouched.

Verified on the built file: 0 phone numbers, 0 e-mails, 0 product mentions, 0 real customer names.

**Two things I did not touch, because they are yours to decide:**

1. **The git history still holds every old copy.** Fixing the files does not remove them from past
   commits.
2. **`source/original/Day_End_Report_and_Deals_Tracker_w_Tasks_.html`** — your own app export, kept
   as the restore baseline — holds **92 phone numbers** and is tracked in the public repo. It is not
   deployed, so visiting the site does not reach it, but GitHub serves it. I did not scrub or delete
   it: it is your backup and damaging it is not my call.

Making the repository private fixes both at once and keeps the backup intact. That is what I would
suggest over rewriting history.

---

# Part 2 — the freeze when you switch sections

## What I measured

The main thread is **94.8% idle** while the app sits there, so the lag was never slow JavaScript in
general. But switching sections was doing an enormous amount of repeated work:

| one switch into… | local-storage reads | JSON parsed |
|---|---|---|
| Deals board | **273,511** | 67.7 MB |
| Dashboard | 45,890 | 163.3 MB |
| Lost | 684 | 120.4 MB |

**268,640 of the Deals-board reads were the same thing**: `hub_r101_off`, the days-off setting. Every
schedule, streak, counter and date calculation asks it — your standing rule says they must — and it
re-read and re-parsed local storage on *every single call*.

The day history was being re-parsed too: `readDays()` parsed the whole ~900 KB **148 times** for one
switch into Lost. A profile put 263 ms in `readDays` alone.

## The fixes

- **`hub/script-00a-off.js`** — the days-off setting is parsed once and kept. `set()` clears it, a
  write from another tab clears it, and a cloud pull clears it (`lset` in `script-10-cloud-sync.js`
  now says so explicitly, because a same-tab write fires no storage event). Each call still gets its
  own copy of the array, so a caller that sorts or splices it cannot disturb anyone else.
- **`hub/script-03-hub-sync.js`** — `readDays()` keeps its parse and reuses it while the stored text
  is byte-for-byte unchanged, so a stale copy is impossible. Only read-only callers share the
  object; all six paths that mutate a day now call the new `readDaysFresh()` and get their own copy.
- **Memoised the pure helpers** that ran per entry, for every entry, on every render: `tsOf`,
  `dmNum`, `dmName` (`script-03`), `stageKind` and the two string parts of `mkey`
  (`script-11-lost-deals.js`). Same input, same output, so behaviour cannot change; the caches are
  capped so a long session cannot grow them without limit.

## The result

Worst single frame during a switch — the visible stutter — median of 3 runs, same session, same
seeded data:

| section | before | after | change |
|---|---|---|---|
| Day End | 622 ms | **238 ms** | −62% |
| Dashboard | 413 ms | **268 ms** | −35% |
| Analytics | 535 ms | **305 ms** | −43% |
| Tasks | 611 ms | **344 ms** | −44% |
| Deals board | 732 ms | **525 ms** | −28% |
| Tickets | 604 ms | **242 ms** | −60% |
| Deals | 293 ms | **187 ms** | −36% |
| Lost | 826 ms | **301 ms** | −64% |

Every section improved. Added up, 4.6 seconds of stutter became 2.4 — **48% less**. Storage reads
for a Deals-board switch went from 273,511 to 4,377.

---

# Part 3 — two ways your data could be deleted

I went looking for bugs section by section and found two paths that destroy data. Both are the same
shape: code that cannot read a row throws it away, and then writes the result back over the original.

## 3a. The Won Deals page deleted rows it did not recognise

`loadLocal()` in `fDeals/script-02-deals-main.js` dropped every stored row without a `deal` field.
`render()` then called `saveLocal()`, which wrote the filtered list straight back.

I seeded 390 tracker rows in an older shape (a `name` field instead of `deal`) and **all 390 were
gone within half a second of opening the page** — four saves of an empty list during the first
render. Nothing warned, nothing logged.

**Fixed.** Rows the page cannot read are set aside and written back untouched. The page still shows
only the rows it understands, exactly as before. Verified: 390 rows survive, byte for byte.

## 3b. When both sides had changed, one side's data was discarded

`syncNow()` compares the day history and the deals tracker against the last snapshot. The two
one-way syncs are each destructive toward the other side — `syncFromDayEnd` rebuilds the tracker from
the day history (so a deal with no matching entry is deleted), and `syncFromTracker` strips won
entries the tracker has no row for. When **both** had changed, the old code picked one and the other
side's data was lost.

Both always look changed before the first snapshot of a session, and again after a cloud pull writes
both keys — so this was reachable on an ordinary load.

**Fixed.** The union that `initialMerge()` already used for first run is now lifted out as
`mergeBothWays()` and used whenever both sides changed. Nothing is deleted: every won entry in the
day history stays, and a tracker row with no matching entry is added to it. `initialMerge()` behaves
exactly as before.

This may be related to the 6 days you lost, and to the won-count numbers disagreeing. I cannot prove
that — the evidence is gone — so I am not claiming it.

---

# Part 4 — the animations

**I did not change them, and I want to be straight about why: my theory was wrong.**

What I found: **60 animations run forever** (the twinkling stars, animating opacity) plus **3 that
animate `box-shadow`** (`r91Pulse`, on the Add buttons), and 16 keyframes in the stylesheets animate
properties the compositor cannot handle. No section ever reaches five consecutive calm frames, even
after 5 seconds. On paper this is exactly what a janky app looks like, and I was ready to rewrite the
pulses as composited opacity fades.

Then I measured it, five repeats per condition, interleaved to cancel drift:

| condition | median frame |
|---|---|
| as shipped | 28.0 ms |
| stars switched off | 25.5 ms |
| the box-shadow pulse switched off | 25.9 ms |
| **both** switched off | 26.4 ms |

Switching **both** off is worse than switching off either one alone — which is impossible if the
effect were real. The differences are noise. **The stars and the pulses cost nothing measurable**, so
rewriting them would have changed your design for no gain, and I left them alone.

The one effect that does show a consistent cost, across three separate experiments, is the
frosted-glass blur (`backdrop-filter`): roughly **26 ms → 22 ms per frame, about 15%**. That is real
but modest, and switching it off changes the look of the app, so it is not mine to decide. If you
want it, say so and I will add a "Reduce blur" switch in Settings → Look rather than changing the
default.

So: what actually made the app feel rough was the 0.3–0.8 second freezes in Part 2, not the
animations. Those are now 28–64% shorter, which is the smoothness win. The animations themselves were
never the problem.

---

## Files

New:
- `source/tests/node/r144.test.cjs` — 18 checks.

Changed (fixes only, nothing removed):
- `source/src/hub/script-03-hub-sync.js` — seed scrubbed; `readDays` cache + `readDaysFresh`;
  memoised `tsOf`, `dmNum`, `dmName`; `mergeBothWays` lifted out of `initialMerge`; `syncNow`
  both-changed case.
- `source/src/hub/script-00a-off.js` — days-off setting cached, with `drop()`.
- `source/src/hub/script-10-cloud-sync.js` — `lset` drops the days-off cache on a cloud write.
- `source/src/hub/script-11-lost-deals.js` — memoised `stageKind` and the `mkey` string parts.
- `source/src/fDeals/script-02-deals-main.js` — unreadable tracker rows preserved instead of deleted.
- `source/src/fDay/script-02-day-main.js`, `source/src/fDay/index.template.html` — seed scrubbed.
- `source/src/hub/script-54-batch3.js` — import example no longer shows an e-mail.
- the three privacy scripts and `tools/privacy.tpl.js` — comment example uses a fake 555 number.
- 59 test and golden fixtures — scrubbed.

---

## Status

**Done and tested in this container (headless Chromium, fake cloud):**

- **Part 1, privacy — done and deployed.** Built file verified clean: 0 numbers, 0 e-mails, 0 product
  mentions, 0 real customer names. Checks A1–A4 assert this on the built file, so a future build
  cannot quietly reintroduce it.
- **Part 2, the switch freeze — done, and the gain is measured.** Every one of 8 sections improved,
  28–64%, median of 3 runs. Deals-board storage reads 273,511 → 4,377.
- **Part 3a and 3b, the two data-loss paths — fixed and tested.** 390 rows in an older shape now
  survive a load byte for byte; a tracker-only deal and a day-history deal both survive a sync where
  both sides changed.
- **Part 4, animations — deliberately not changed**, because the measurement did not support it. See
  above.
- `r144.test.cjs`: 18 checks, all passing. Regressions re-run green, each on its own: `r143`, `r142`,
  `r141`, `r140`, `r136`, `r134`, `r128`, `r122`, `r119`, `r116`, `check`, `sync2`, `session`,
  `hourly`.

**Not done / not verified:**

- **Not tested on a real iPhone**, and not against the real cloud. Nothing in this round has been.
- **The cold start is still slow: 6.1 seconds** with your data volumes, and I did not fix it. A
  4.1 MB single file has to be parsed before anything appears. Splitting it into cached external
  files is the fix and it is still its own round, because it changes `tools/build.py`, `vercel.json`
  and `sw.js` together.
- **Sections still never "settle"** by my 5-calm-frames test, because the stars animate forever by
  design. After Part 4 I take that as a property of the look you chose, not a fault.
- **The remaining hot keys are untouched**: `hub_r138_cfg` is still read 1,891 times for one
  Deals-board switch, `deals_v1` 870, `tickets_v1` 566. The same cache-by-stored-text trick would
  work on each. I stopped because the switch freeze was already down 48% and each one needs its own
  correctness check.
- **Part 3b's link to your 6 lost days is unproven.** The mechanism is real and now fixed; whether it
  is what bit you then, I cannot say.
- `r143`'s A1c check is a timing measurement and flaked once under container load; it passes on its
  own run.
