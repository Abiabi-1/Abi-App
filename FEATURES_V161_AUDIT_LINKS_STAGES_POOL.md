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
**Done, tested, deployed (main e06670d):**
- Pool cap 3,000 -> 20,000. After deploy the live pool holds 3,089 deal names (3,142 deals; duplicates by name collapse; 4 not shared on purpose or by length: one name with an e-mail sign, one with a 7+ digit run, two names shorter than 2 characters). Every shared name carries its stage and link where the deal has one.
- Analytics funnel and Missing info skip imported Closed Won All deals. Live funnel now: Lead 520, Interested 457, Demo Completed 315, Going Live 226, Won 55 (Won = Won Deals tracker, unchanged: 55 / 129 rows).
- Test `r161.test` (3,100 deals reach the pool; a new account autofills the last deal by name and by pasting its link; funnel check; no page errors) passes. `r157`, `r154`, `r124` re-run: pass.
- Autofill checked by test for a second account that typed nothing, name and link, with 3,100 deals: works.
- All 1,953 imported links: correct HubSpot form, unique ids (checked in R160). Sample links opened in HubSpot: right deal, right stage.

**Found, NOT changed (your own entries, need your decision):**
- HubSpot id 17767438113 (THAMBI SHOP): HubSpot says **Closed Lost All**; in Day End it is "[ONLINE] Thambi Shop" = Closed Lost All **and** "[SIGNUP] thambi shop" = Closed Won All with the same link. One of the two is wrong.
- HubSpot id 32212757265: one deal is named with the link itself, the other is "[SIGNUP] Ableon Investments Pvt ltd" (both Demo Completed): same deal twice; use Settings > Duplicate finder to merge.
- "[SIGNUP] Fresh 4 U" appears twice with the same link (both Demo Completed): same deal twice.
- 65 Day End links end with a slash or carry a query part: HubSpot opens them; autofill by link still matches (tested for the slash form).
- 10 deals have no link, 8 Day End lines have no stage (blank "[SIGNUP]", "a", "1" ...).
- 28 deals that HubSpot lists as Closed Won All are in another stage in the app (Churn, Closed Lost All, Going Live, Interested, Lead, No response): left as they are, because the app may be newer than HubSpot.
- Only one link per HubSpot stage list was opened by hand; the rest are checked by format and by the HubSpot id they came from.
- Not tested on a real iPhone. The other account's pool autofill was tested in the fake cloud only; the real pool was created on this account and synced.
