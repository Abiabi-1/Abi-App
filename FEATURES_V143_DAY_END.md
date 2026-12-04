# FEATURES V143 — the Day End section

Round 143. Measured in the live app, inside the Day End frame. Nothing is removed.

## What I measured

| | |
|---|---|
| DOM nodes in the Day End frame | **5,360** — on a day with **zero** entries |
| form controls in the frame | **679** |
| per hour block | **302 nodes, 47 inputs** |
| hour blocks | 14, of which **13 are closed** |
| DOM mutations inside the frame while idle | **68 per 10 seconds** |

---

# Part A — two lag sources

## A1. A closed hour's inner body is set to be skipped for layout; an open one is not.
2. Opening an hour restores it.
3. **A reflow of the Day End frame is measurably cheaper with the closed hours skipped.** This replaced an earlier check that a hidden child reports a zero rect — that was testing Chrome's behaviour, not my change.
4. Undo and Redo do not write when the value is unchanged.
5. The Sent button does not rewrite its title when unchanged.
6. On a day off with no shift running, the badge does not claim On Shift.
7. On a day off with a shift running, the badge reads "Day off · working" and the countdown still runs.
8. On an ordinary day nothing about the badge changes.
9. The `@supports` fallback exists, so the hour label can never render as nothing.
10. In the Vercel dark mode the label is painted solid.
11. Phone 390 px: nothing overflows sideways.
12. No page errors.

---

## Status

**Done and tested in this container (headless Chromium, fake cloud):**

- **A1 — closed hours skipped for layout. Done, and the gain is measured.** A forced reflow of the Day End frame, with 11 closed hours on the page:
  - **with the fix: 50.4 ms**
  - **without it: 94.9 ms**
  
  So a reflow of that page costs **about half** what it did. This is the one number in this round I would stand behind.
- **A2 — the three once-a-second rewrites. Done.** Undo, Redo, Sent and the shift badge now write only when the value actually changes. Tested.
- **B1 — "Day off" and "On Shift" at the same time. Done and tested.** On a day off the badge reads "Day off", or "Day off · working" if a shift is actually running, and the countdown keeps running either way.
- **B2 — partly a non-bug; see the corrected section above.** The `@supports` fallback and the Vercel dark-mode contrast are done and tested. The "real colour underneath the gradient" I originally promised was never possible and was not built.
- `r143.test.cjs`: 12 checks, all passing. Regressions re-run green: `r142`, `r141`, `r140`, `r136`, `check`, `sync2`.

**Not done / not verified:**

- **Not tested on a real iPhone.** Nothing in this round has been. `content-visibility` is supported in Safari 18+, so on an older iPhone A1 simply does nothing — it does not break the page, but it also does not help.
- **Not tested against the real cloud.** The fake Supabase harness only.
- **The 679 form controls on an empty day are still built.** A1 stops them being *laid out*; it does not stop them being *created*. The deeper fix is to build an hour's four add-forms only when the hour is first opened, which means touching how `captureUI` and the slot restore work — a round of its own, not a safe addition here.
- **A1's gain is a reflow measurement, not a frame-rate measurement.** It will show up most on scroll and on orientation change. I have not measured the app's actual scroll FPS on a phone.
- The single 4.1 MB file is still a single file; splitting it into cached external files remains its own round.
