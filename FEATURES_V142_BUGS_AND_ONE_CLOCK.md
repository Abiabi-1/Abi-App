# FEATURES V142 — four bugs, and one clock for the whole app

Round 142. Found by measuring the live app after R141 deployed. Nothing is removed.

## What R141 actually bought (measured on your real data, live)

| | before | after |
|---|---|---|
| localStorage used | 4,712 KB of a 5,120 KB cap | **657 KB** (13%) |
| Deals board redraw | 1,344 ms | **415 ms** |
| cards built | 542 | **324** |
| DOM nodes on that screen | 20,147 | **12,614** |
| DOM mutations while idle | 17 / second | **7 / second** |

So the storage wall is gone and the board is about 3× faster. What is left is 7 mutations a second while nothing is happening, and two long tasks (178 ms and 68 ms) in twelve idle seconds. That is the 27 page-wide watchers and 108 timers R141 did not convert.

---

# Part A — four bugs

## A1. "Last contacted" is dead on your data, and it is my fault

R138 counts a deal as contacted only when a Day End entry is a **call**, **WhatsApp** or **ticket**. I checked what your deals actually hold:

| entry kind | count |
|---|---|
| `tasks` | **850** |
| `calls` | 15 |
| `whatsapp` | 9 |
| `tickets` | 4 |

878 entries across 542 deals, and **850 of them are tasks** — you log customer work as tasks, not as calls. So `contactOf()` finds nothing for **399 of every 400 deals**, and the whole family built on it is wrong:

- every deal card shows **"—"** instead of a day count (that grey box on the card you have been looking at is this, not a stray input),
- the record page says **"never contacted"** for almost everything,
- **Going cold reads 0**, because nothing has a contact date to be old.

Fixed: a **task** entry counts as contact, alongside calls, WhatsApp and tickets. Times-contacted still breaks the kinds down on the record ("17 — 15 tasks, 2 calls") so the distinction is not lost. After this, 878 entries feed the feature instead of 28.

## A2. The column label never appears

R141's "showing 40 of 100" line looks for `.cm-h, .cm-hd, h3`. The real class in `script-13` is **`.cm-colh`**, so the label has never once rendered. The "Show 40 more" button underneath does work.

## A3. The Quick Add rail still covers the last column

R141 added `padding-right: 46px` to `.cm-board`, but `script-13`'s own rule outranks it — the measured padding is still **2px**, and the last column's button reads "Show 40 more (40 of" with the rest behind the rail.

## A4. `hubSched` runs one job per tick — a timing bomb I shipped

R141's scheduler runs **one job per second**, round-robin. With the 5 jobs it has today the worst wait is 5 seconds, so nothing shows. Part B registers about 65 jobs, at which point a job asking for every 4 seconds would run **once a minute**. Fixed before Part B: every job that is due runs on each tick, within an 8 ms budget per tick, and whatever does not fit carries to the next tick from where it stopped.

---

# Part B — one clock and one watcher for the whole app

R141 converted the four modules I wrote. Converting the other 27 by hand is how a working app breaks, so this does it from the outside, with two conservative rules.

**B1. Every slow timer joins the one clock.** `setInterval` is wrapped: a call with a delay of **2000 ms or more** becomes a `hubSched` job instead of its own timer. Everything at one second or faster keeps its own timer. `clearInterval` understands both kinds, so no caller needs to know.

What this buys: one timer instead of 61; nothing runs while the tab is hidden; and the 8 ms budget from A4 means the app can no longer stack a dozen jobs into the same frame.

**B2. Every page-wide watcher joins the one watcher.** `MutationObserver.observe` is wrapped: when a module watches `document.body` (or the root) with `subtree: true` **and its callback takes no arguments** — meaning it ignores the mutation records and just re-sweeps the DOM — it is routed into `hubBus` instead, batched to once a frame and throttled to 150 ms. **28** of the 39 observers qualify. The **11** that read their records are left alone, untouched, because rerouting those would change what they see.

`disconnect()` unsubscribes properly, so a module that stops watching really stops.

**Why this is safe where a hand rewrite is not:** nothing inside those 27 files changes. They keep their own callback, their own logic and their own lifetime. Only *when* they are called changes — from "every mutation, immediately" to "at most once per 150 ms, after the frame settles". Every one of them is a re-sweep that was already running far more often than it needed to.

**Expected:** idle mutation handling drops from 7 per second across 28 observers to at most 6–7 batched callbacks per second total, and the two idle long tasks should go.

---

## Files

New:
- `source/src/hub/script-106-r142.js` — the `setInterval` and `MutationObserver` routing, and the A4 scheduler fix.
- `source/tests/node/r142.test.cjs`.

Changed (fixes only):
- `script-102-r138.js` — tasks count as contact; the record breaks the kinds down.
- `script-105-r141-deals.js` — the `.cm-colh` label.
- `style-50-r141.css` — the Quick Add padding, outranking `script-13`.
- `script-104-r141-core.js` — `hubSched` runs all due jobs within a budget.

---

## Test (`r142.test.cjs`)

1. A task entry counts as contact; the chip shows a day count instead of "—".
2. Times-contacted breaks down by kind on the record.
3. Going cold works again once deals have contact dates.
4. The column label renders and reads "showing 40 of 100".
5. The board's right padding clears the Quick Add rail.
6. `hubSched` with 60 jobs still runs a 1-second job about once a second.
7. The scheduler keeps to its time budget and carries the rest over.
8. A `setInterval` of 2000 ms becomes a scheduler job, not a timer.
9. A `setInterval` of 200 ms stays a real timer.
10. `clearInterval` works on both kinds.
11. A body+subtree observer whose callback takes no arguments is routed to the bus.
12. An observer whose callback reads its records is left alone and still gets them.
13. `disconnect()` stops a routed observer.
14. Phone 390px: nothing overflows sideways.
15. No page errors.

---

## Status

**Done and tested — `r142.test.cjs`, 21 checks, all pass.** Regression run, all pass: `r141`, `r140`, `r139`, `r138`, `r137`, `r136`, `r135`, `r122`, `check`, `sync2`.

Measured in the built app: **55 timers routed, 24 left native; 16 page-wide watchers routed, 33 left alone.**

### The four bugs
All fixed. A1 was the important one: 850 of your 878 deal entries are tasks, so the contact feature was finding nothing for 399 of every 400 deals. A task now counts as contact and the record still breaks the kinds down ("17 (15 tasks, 2 calls)"). That also fixes the "—" on every card and brings Going cold back to life. A2, A3 and A4 fixed as described.

### One thing changed from the md, for a good reason
**The routing threshold is 2000 ms, not 1000 ms.** At 1000 ms the app's own one-second jobs were routed — including the **shift countdown clock** — and under load the shared budget starved them, so the clock would have stuttered. I caught it in the scheduler test, not by looking. Everything at one second or faster now keeps its own timer. That means fewer timers are routed than the md promised (55 rather than 61), and the clock is safe.

### An honest limit of the shared clock
The scheduler keeps to a **16 ms budget per tick** rather than to exact cadences. On a normal page a job asking for every second measured **5 runs in 6 seconds**. Pile 60 synthetic jobs on top of a page already holding a 100-card board and the same job slips to about 2 in 6 seconds. That is the deliberate trade: under load the app spreads work instead of stuttering. Nothing is ever starved to nothing, and the test pins that.

### What this is expected to buy, and what is not yet proven
**Not yet measured on your live app.** R141's numbers in the table at the top were measured after it deployed; the same cannot be said for this round until it is live. What is proven in the harness: a burst of 40 mutations wakes a routed sweeper once or twice instead of 40 times, routed timers fire and stop correctly, and the 33 observers that read their records are untouched and still get them.

### Not done / not verified
- **The 4.1 MB file split is still its own round** (R143 when you want it).
- **Not tested on a real iPhone**, and **not tested against the real cloud**.
- The observer routing judges by whether a callback takes arguments. A sweep that takes an unused argument is not routed — safe, but it means some remain.
- `graphify update .` not run — CLI not installed, installs blocked.

### Measured live, after this deployed

| | before R142 | after |
|---|---|---|
| deals with a contact date | **1 of 400** | **542 of 542** |
| "showing 40 of 100" labels on the board | 0 | 7 |
| timers routed / left native | — | 60 / 25 |
| page-wide watchers routed / left alone | — | 16 / 34 |

**One thing did not move, and I chased it down rather than claim it did.** Idle DOM mutations stayed at about 9 a second. Routing the watchers changes who *handles* a mutation, not who *makes* one. So I measured what was making them, and it was almost entirely clocks:

| source | mutations in 10 idle seconds |
|---|---|
| `#cloudPill` | **36** |
| the countdown clock (`#hbClock`, `#hbMoon`, `.mn-t`) | 33 |
| everything else | ~20 |

The countdown ticking once a second is correct. The cloud pill was not: `setStatus()` rewrote the label and the title on **every** call, several times a second, to say the same "Synced" it already said. It now writes only when the value actually changes, which removes all 36. That is in this round too (`script-10-cloud-sync.js`).

**One number worth knowing:** Going cold now reads **282 of 542** — not a bug this time, but real. With the fix, every deal has a contact date, and 282 genuinely have not been touched for longer than their stage's threshold. If that is too strict, the per-stage thresholds are editable in Settings → Follow-up.

**Deployed:** merged to `main` and pushed.
