# R222 – merged Calls / WhatsApp / Tickets lines

## Problem
Report lines for Calls, WhatsApp and Tickets that carry a stage (`Deal – notes | Stage: X | Already in Closed Won All  [3:41:51 PM]`) were stored as ONE plain line when a report was pasted (only Tasks lines were parsed). Deal name, notes, stage and time were merged in one string, so the deal was not recognised.
Found in the owner's main account: 38 such lines (1–12 Dec).

## Done
- `parseSupportLine` / `repairSupportLines` / `r222Run` (`fDay/script-02-day-main.js`): every stored plain line with `| Stage:` becomes a Deal name + Notes + Stage entry (Already-in-Closed-Won-All, plan/price kept). The HubSpot link is filled in only when a known deal has that name (never guessed). The exact time is kept (`at`). Runs once after start (5 s, retries while the deal list loads), saves, toast; a second run changes nothing. Plain lines without a stage are untouched.
- Paste import: the same parsing for Calls / WhatsApp / Tickets lines, so new pastes no longer merge.
- Test `tests/node/r222.test.cjs`.

## Status
- Done and tested in a headless browser with seeded data (r222, r155, r187, r170: FAILS 0).
- Not done: 40 Tasks lines that only read `| Stage: Lead` (name and notes were lost earlier) cannot be recovered from any copy on this device.
- Not tested on a real iPhone or against the real cloud.
