# R195 - Import missing HubSpot "Waiting on Contact" deals

Owner (11 Dec 2026): add every HubSpot deal in stage Waiting on Contact that is missing from the app. Same process as R158-R160: dry run, then import with the right stage.

## Rules (privacy rule 6)
Only deal name, HubSpot link and stage are read/stored. Existing deals are never changed (not even their stage). Restore point first. HubSpot is only read.

## Plan
1. Read from the owner's signed-in HubSpot: Deals, POS Sales Pipeline, filter Deal stage = Waiting on Contact; every row's name + record id + stage; compare with HubSpot's own count.
2. Dry run in the app (nothing written): already there = record id in any deal's link (own or extra links), or same name (case/punctuation ignored, with or without a leading `[TAG]`).
3. Link check: every link is `https://app-na2.hubspot.com/contacts/6294249/record/0-3/<id>`, ids digits only and unique, no 7+ digit run in any name.
4. Import the missing ones as Deals-board deals (`hubDeals.create`, pipeline Sales, stage `Waiting on Contact`, no plan/price/billing). Won Deals tracker must stay unchanged.
5. Reload, re-check stages and links, force a cloud sync, Sync check.

## Status
**Done and tested (real app tab, real cloud):**
- HubSpot, POS Sales Pipeline, Deal stage = Waiting on Contact: **139** deals (139 unique ids, all rows say Waiting on Contact).
- Dry run: **41** already in the app (35 by HubSpot id, 6 by name only), **98** missing. Two of the 98 are separate HubSpot records with the same name ("All Side Maldives" / "ALL SIDE MALDIVES"); both were added with their own ids. The duplicate finder may offer or auto-merge them; merges can be undone.
- Restore point taken first. Imported the 98 as manual Deals-board deals: name, HubSpot link, stage Waiting on Contact. No plan, price, billing, phone or e-mail.
- After reload: deal count 3,101 -> 3,199 (+98), 133 of the 139 HubSpot ids found in links, all links match `https://app-na2.hubspot.com/contacts/6294249/record/0-3/<digits>`, Won Deals count 55 and tracker 129 rows unchanged.
- Cloud: forced sync, Sync check = synced, nothing waiting, `deals_v1` same here and in the cloud.

**Not done / not verified:**
- 17 of the 41 already-there deals have another stage in the app (Interested, Going Live, Demo Completed, No response, Closed Won All, Lead) than HubSpot's Waiting on Contact; left untouched (rule: only add).
- 6 of the 41 matched by name only and have no HubSpot id in their link (Blues79, Homepage, Minabazar, Saira Bloom, Y & E, ANDRES); not changed.
- Links were not opened one by one in HubSpot (built from the id of the row read). Names are exactly as in HubSpot. No code changed, nothing deployed.
