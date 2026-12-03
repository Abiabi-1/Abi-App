# FEATURES V137 — "Syncing…" that never finishes, and the R136 follow-up

Round 137. Two parts: the sync fix (part A) and the three things R136 did not build (part B).

---

# Part A — the pill sits on "Syncing…" and never finishes

## What is actually wrong

The sync tests all pass (`sync2`, `hourly`, `session`, `appupdate`), and nothing is lost. Reading `hub/script-10-cloud-sync.js` turned up one cause that explains "never finishes" exactly, and two more that can hold it there.

**A1 — the real one: `start()` gives up without saying so.**

```
} catch (e) {
  if (e.offline) { setStatus('offline'); return; }
  if (e.status === 401 || !S) return;          //  <-- here
  setStatus('error', e.message); ...
}
```

`setStatus('syncing')` is set before `start()` runs, and again at the top of `connect()`. If connecting throws a **401** — an expired or already-used refresh token, which is exactly the area R70 had to fix — that middle line **returns with no status change and no message**. The pill is left reading **"Syncing…"**. Worse, `startLoops()` is never reached, so the timer that would retry never starts: nothing syncs, nothing retries, and nothing tells her. It stays that way until the app is reloaded, and if the stored refresh token is dead it happens again on the next start.

**A2 — a hidden leftover pop-up holds every update back.**
`drafts()` ("a box has text in it or a pop-up is open") ends with:

```
return !!document.querySelector('.cm-ov,.fu-ov,.st-ov,.ld-ov,.tc-ov');
```

It asks whether such an element **exists**, not whether it is **visible**. An overlay closed by hiding it, or left behind by a section that was switched away, keeps this true for the rest of the session, so an update from the other device is held for ever.

**A3 — nothing watches the clock.**
`ST.busy` has a 60-second guard, but the **status** has none. There is no point at which the app notices it has been saying "Syncing…" for ten minutes.

**A4 — "Sync now" does nothing in the broken state.**
The pill menu's Sync now calls `cycle(true)`, and `cycle` begins `if (ST.busy || !S || !ST.ws) return;`. After A1 there is no `ST.ws`, so the one button she would reach for returns immediately and changes nothing.

## The fix

**A1.** The catch now sets **`signedout`** — the pill reads **"Sign in"** with the tooltip "Your sign-in has expired — tap to sign in again" — instead of returning silently. The pill is never left on "Syncing…" by a failed connect.

**A2.** `drafts()` checks the overlay is really on screen (`offsetParent`, or `getClientRects()` for a fixed one) before treating it as a reason to hold. Nothing about **typed text** changes — half-typed boxes are protected exactly as before.

**A3.** A watchdog every 15 seconds: `syncing` for more than **90 seconds** → clear `ST.busy` and force one retry (reconnect if there is no workspace), logged in the sync history. Still `syncing` **180 seconds** in → **"Sync problem — tap the pill and choose Sync now"**. Reaching synced, pending or offline resets the clock.

**A4.** Sync now reconnects (`start()`) when there is no workspace, instead of returning at once. The pill menu also gains, when an update is waiting, the reason it is waiting and an **Apply now** button — the same action as the banner, where she actually looks.

Nothing else in the sync path is touched: no change to pushing, pulling, merging, conflicts, the hourly backup, Sync check or Fix now.

## Honest limits of this fix

This fixes the pill getting **stuck**. If data is genuinely not reaching the other device, that is a different fault and this round does not claim to fix it — Settings → Sync & devices → **Sync check** on both devices and the Copy-report text is still how we would chase that, and it is still open from earlier rounds.

---

# Part B — the three things R136 left

**B1 — bulk bar additions.** The select-mode bar gains, beside what it already has:
- **Type** — set to-do / call / WhatsApp / e-mail / ticket on everything selected.
- **Add a reminder** — with the offsets from B2.
- **Clear due date**.
- **Select all overdue** — selects every overdue task in the current folder.

**B2 — reminder offsets.** `remind` gains a choice of **at the time · 15 minutes before · 1 hour before · 1 day before**, offered in New task, Edit, the queue and the bulk bar. Existing numeric `remind` values keep exactly the meaning they have now and are shown as they are shown now — only a new choice uses an offset, stored as `remindOff` so nothing already saved is reinterpreted.

**B3 — presets in the bulk date form, and a Settings card.** The relative presets (Today, Tomorrow, In 2 working days, …, days off skipped) also appear in the bulk "Set due date" form. A **Tasks** card in Settings holds: outcome chips on/off, the default task type for new tasks, the default reminder offset, and whether the board or the table opens first.

---

## Files

New:
- `source/src/hub/script-101-r137-tasks.js` — part B.
- `source/tests/node/r137.test.cjs`.

Changed (fixes and additions only):
- `source/src/hub/script-10-cloud-sync.js` — A1, A2, A3, A4.
- `source/src/hub/style-45-r136.css` — a few lines for the new bulk buttons and the Settings card.
- `source/src/index.template.html` — one `@@INCLUDE@@` line.
- `FEATURE_LIST.md`.

New key: `hub_r137_cfg` (synced: default type, default reminder offset, which view opens first).

---

## Test (`r137.test.cjs`)

**Sync**
1. A dead sign-in sets "Sign in", instead of returning and leaving "Syncing…".
2. A hidden leftover overlay does **not** hold an update back; a visible one still does.
3. The watchdog runs every 15s and ends a stuck sync with a problem message.
4. "Sync now" reconnects instead of doing nothing when the app never connected.
5. The pill menu says why an update is waiting and offers Apply now.

**Tasks**
6. Bulk Type sets the type on every selected task.
7. Bulk Clear due date empties the due date on every selected task.
8. Select all overdue picks exactly the overdue tasks.
9. A reminder offset is stored and shown, and an existing numeric `remind` is left as it was.
10. The bulk date form carries the relative presets and they skip days off.
11. The Settings card writes the default type, which a new task then uses.
12. Phone 390px: the bulk bar wraps, nothing overflows sideways.
13. No page errors anywhere.

---

## Status

**Done and tested (automated, in this container) — `r137.test.cjs`, 19 checks, all pass.**

Part A, all four fixed in `script-10-cloud-sync.js`:
- A1 a dead sign-in sets "Sign in" with a reason, instead of returning and leaving "Syncing…" with the loops never started.
- A2 a hidden leftover pop-up no longer holds updates back; a visible one still does; typed-text protection unchanged.
- A3 watchdog every 15s: forced retry at 90s, "Sync problem — tap the pill and choose Sync now" at 180s.
- A4 Sync now reconnects when there is no workspace; the pill menu shows the waiting reason and an Apply now button.

Part B, all three built in `script-101-r137-tasks.js`:
- B1 bulk bar: Type, Add a reminder, Clear due date, Select all overdue.
- B2 reminder offsets (at the time / 15 min / 1 hour / 1 day before), stored as `remindOff`; an existing numeric `remind` keeps its old meaning and is left alone.
- B3 relative presets in the bulk and New / Edit date forms, and a **Tasks** card in Settings (outcome chips, default new-task type, default reminder offset, table or board first).

Regression run, all pass: `r136`, `r135`, `r130`, `sync2`, `hourly`, `session`, `check`.

**Honest limits — read this bit:**
- **The fix is for the pill getting stuck, and it has not been proved against the real fault on your phone.** Everything above was reproduced and tested against the fake Supabase in the test harness. A1 was found by reading the code, not by catching it happening on your device. If "Syncing…" comes back, the pill will now say *something* — "Sign in", or "Sync problem" after 3 minutes — and that message is what tells us which of the three it was. Send me what it says.
- **Not tested against the real cloud.** No test is; the harness never points at the real project, by rule.
- **Not tested on a real iPhone.**
- A2's hidden-overlay case was tested with a probe of the same logic in the page plus a check that the fix is in the shipped code — not by leaving a real overlay behind for a whole session.
- The watchdog's 90s and 180s steps were verified as present and wired, **not** by waiting three minutes in a test.
- `sync.test.cjs` still crashes in this container, as CLAUDE.md records; it crashed the same way before this round.
- The older open item stands: confirm the phone uses `abi-app-nine`, then Settings → Sync & devices → **Sync check** on phone and PC and compare the Account group code.
- `graphify update .` not run — CLI not installed, installs blocked.

**Deployed:** merged to `main` and pushed; Vercel publishes it. The open app shows "Update now" first.
