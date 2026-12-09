# R158 – Import the missing HubSpot "No Response" deals

Owner (9 Dec 2026): look through HubSpot, add every deal that is in the "No Response" stage and missing from the app. Only HubSpot link, deal name and deal stage. Dry run first. Skip deals that are already in the app.

## What is imported (privacy rule 6)
Only: deal name, HubSpot deal link, deal stage. No owner, e-mail, phone, amount, dates or notes were read into the app. (The HubSpot list page also shows owner e-mails; they were not copied anywhere.)

## Plan
1. **Read** (HubSpot, owner's own signed-in browser): Deals › POS Sales Pipeline › filter Deal stage = No Response → 604 deals; collected name + record id for every row (page 1–7, checked against HubSpot's own count).
2. **Dry run** inside the app (nothing written): a HubSpot deal counts as already there when (a) its record id is in any deal's HubSpot link, or (b) the deal name matches ignoring case / punctuation, or (c) it matches once a leading `[TAG]` is removed.
3. **Import** only the missing ones as Deals-board deals (`hubDeals.create`, pipeline Sales) with link `https://app-na2.hubspot.com/contacts/6294249/record/0-3/<id>` (same form as the existing links) and stage **No response** (the app's own stage name for HubSpot's "No Response"). They are NOT written into Day End (R103).
4. A restore point is made first (`hubSafety.guard`). Existing deals are never changed, including their stages.

## Dry-run result
- HubSpot No Response: **604**
- Already in the app: **74** (65 by link, 6 by name, 3 by name without the `[TAG]`) → left untouched. Of these, 51 are already "No response" in the app; 23 have a different stage in the app (Lead 13, Closed Lost All 5, Demo Completed 3, Going Live 1, Interested 1) and were NOT changed.
- Missing → to import: **530** (SIGNUP 231, VISIT/VISITS 106, LEAD 41, ONLINE LEAD 40, ONLINE BUSINESS 32, WEBSITE 23, GN.FUVAHMULAH 21, ONLINE 15, no tag 12, others 9)
- No duplicate ids, no duplicate names inside the 530; no name has a 7+ digit run.

## Status
**Done:** 530 deals added to the Deals board (pipeline Sales, stage No response) with name + HubSpot link only; re-check in the app: 530 new deals, 530 unique HubSpot ids, all stage No response, none of the 530 still missing; app now shows 583 deals in No response. A restore point was made first. Done through the app's own `hubDeals.create` in the owner's signed-in tab; no code changed, nothing deployed.
**Not done / not verified:** not checked that the cloud sync has finished pushing the 530 (big batch; the storm guard may delay it a few minutes, open Settings › Sync & devices › Sync check); the 74 already-there deals were not touched, so 23 of them keep a different stage than HubSpot's No Response; the 3 matched only by name-without-tag could in rare cases be a different business; names are exactly as in HubSpot including tags such as [SIGNUP]; a few look like tests (Test, Test 123 Cafe, Not yet created, dd, na) and were imported as they are; only the POS Sales Pipeline was read; HubSpot has no deals deleted or changed by me (read-only).
