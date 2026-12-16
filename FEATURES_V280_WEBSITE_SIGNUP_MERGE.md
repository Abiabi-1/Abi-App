# R280 - manual Website -> Signup deal merge (phone + PC)

Owner request (16 Dec 2026): the deal merger does not work for deals that exist twice because a demo request made a `[WEBSITE]` deal and the later signup made a separate `[SIGNUP]` deal. She merges them by hand. She wants it to stay MANUAL (no automatic merge for these).

## Findings (reproduced with dummy deals, phone + PC code is the same)
- The existing finder (`dupGroups`, Round 162) finds clean pairs (`[WEBSITE] Blue Cafe` + `[SIGNUP] Blue Cafe`) and the merge works and survives a reload.
- It MISSES pairs in real data: names of 3 letters or fewer (`Zed`), names that differ a little (`Sea Mart` / `Sea Mart - Male`) end up in long mixed lists, and any pair whose names are not alike enough is never offered. There is no way to pick the other deal yourself. In a list of 3,000+ deals the pair is buried among unrelated groups.

## What is added (nothing existing is changed or removed)
A new screen "Website -> Signup" (button at the top of Duplicate deals, plus `hubR105.wsMerge()`):
1. One row for every `[WEBSITE]` deal that is still open (not merged), sorted by how well a `[SIGNUP]` deal matches it.
2. Each row shows its best matching `[SIGNUP]` deal (same name, same HubSpot link, similar name, or shared first word) with stage and link tail, and a drop-down with the next best matches. No match is ever merged without a tap.
3. A search box filters the rows by name (also finds `[SIGNUP]` deals by name, so a pair with different names can still be picked).
4. One button per row: **Merge into Signup**. It keeps the `[SIGNUP]` deal and ONLY its HubSpot link (the `[WEBSITE]` deal's link is not carried over; owner request 16 Dec, merge record `{to, kl:1}`, other merges unchanged). Entries, notes and the latest stage of both are still carried over and shows Undo (toast + Merge history). A restore point is taken first.
5. Short names (down to 2 letters) are matched when the cleaned names are identical.
6. Nothing automatic: the "Auto-merge obvious" switch does not touch these pairs (same name with another tag stays not obvious).

## Status
Done and tested (headless Chromium, dummy deals, phone viewport 390 px): `hub/script-91-r105.js` (`wsRows`, `openWs`, `wsSearch`, `wsmerge` click; `hubR105.wsMerge()`), `hub/style-37-r105.css`, test `r280` (all pass). `r162`, `r116`, `r124` still pass. Found: exact, 3-letter and slightly different names; unrelated names are not offered; auto-merge never touches these pairs; the merge keeps the `[SIGNUP]` deal with only its own link (also after a reload) and the latest stage, survives a reload and can be undone (toast Undo and Merge history).
Not done / not verified: I could not reproduce a failure of the OLD screen with clean dummy data, so the cause in your real data is not confirmed (the gaps above are the likely ones: short names, differently written names, buried in a long list). Not checked against your real 3,000+ deals, not tested on a real iPhone, not tested against the real cloud. I did not look at HubSpot itself (no HubSpot access in this session).
