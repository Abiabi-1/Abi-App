# R161 – Audit: links, stages, Analytics, shared pool, autofill

Owner request (9 Dec 2026): make sure all links work and all stages are correct across the app, Analytics shows it correctly, every deal is in the shared pool, and autofill (deal name or HubSpot link) works for her and for others. Thorough review, fix what is wrong.

## What the live data showed (3,142 deals: 601 from Day End, 2,541 manual)
1. **Shared pool cut off at 3,000 names** (`MAXN` in `hub/script-100-r154-pool.js`). The pool was created on this account during the audit and pushed exactly 3,000 of 3,142 deals. Deals past 3,000 never reached the pool, so they would not autofill for anyone else. Fix: cap raised to 20,000.
2. **Analytics funnel inflated** (`hub/script-53-insights.js`): the 1,953 imported Closed Won All deals count as "reached Lead / Interested / Demo / Going Live", dated by the import day. Fix: imported Closed Won All deals with no Day End history are left out of the funnel (the Won figure still comes from the Won Deals tracker, unchanged).
3. **Analytics "Missing info" panel** would list imported Closed Won All deals as missing plan (their plans are unknown on purpose). Fix: they are skipped there.
4. 65 Day End deals have a HubSpot link with a trailing slash or a query part; 10 deals have no link; 8 Day End lines have no stage. These are the owner's own entries: **not changed**, reported only (see Status).
5. 3 HubSpot ids appear on more than one deal (listed in Status). Not merged automatically.

## Plan
- Fix 1–3 in source, add test `r161.test` (3,100 deals: all reach the pool, new account autofills by name and by link including a trailing-slash link, timing), run old pool / autofill tests.
- Build, deploy to main, force pool sync, check the pool row has every deal.
- Fill Status honestly.

## Status
(filled after implementation)
