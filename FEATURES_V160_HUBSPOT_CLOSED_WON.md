# R160 – Import missing HubSpot "Closed Won All" deals (Deals section only)

Owner (9 Dec 2026): the last group. These deals are already Closed Won All in HubSpot; their plans are unknown, so they must NOT go into the Won Deals tracker, but should be available in the Deals section. Same process: dry run, md, implement, sync. All HubSpot links must work and stages must be accurate.

## Rules (same as R158/R159, privacy rule 6)
Only deal name, HubSpot link and stage. Existing deals are never changed. Restore point first.

## Plan
1. Read from the owner's signed-in HubSpot: Deals › POS Sales Pipeline › Deal stage = Closed Won All; collect name + record id (+ stage text of each row), compare with HubSpot's own count.
2. Dry run in the app: already there = record id in any deal's link, or same name (case/punctuation ignored, with/without leading `[TAG]`).
3. Import the missing as Deals-board deals (`hubDeals.create`, pipeline Sales, stage Closed Won All, no plan/price/billing). They live in the Deals data (`deals_v1.manual`), not in Day End and not in `dealsTracker_v1`, so the Won Deals tracker is not touched. Proof after import: Won Deals count (`hubLib.won`) and the tracker row count are exactly the same as before.
4. Links: built from the numeric record id of the row; ids digits-only and unique; sample links opened in HubSpot to confirm the deal name.
5. Stages: each imported deal's stage is read from its own HubSpot row (must say Closed Won All) and re-checked in the app after a reload.
6. Force a cloud sync, confirm with Sync check.

## Status
**Done and tested (real app tab, real cloud):**
- Dry run: HubSpot Closed Won All = 2,086 deals (2,086 unique ids). App already had 133 of them (111 by HubSpot id, 15 by name, 7 by name without the leading tag); 1,953 were missing. Of the 133 already present, 105 were Closed Won All and 28 carry another stage in the app (Churn 9, Closed Lost All 3, Going Live 6, Interested 1, Lead 2, No response 7) - left untouched.
- Restore point taken (`hubSafety.guard`) before the import.
- Imported 1,953 missing deals as manual Deals-board deals: name, HubSpot link, stage `Closed Won All`. No plan, price, billing, phone or e-mail.
- Checks after import: all 1,953 links match `https://app-na2.hubspot.com/contacts/6294249/record/0-3/<id>` with unique ids; all show stage Closed Won All after a reload; **Won Deals tracker unchanged** (129 rows before and after, Won count 55 before and after).
- Cloud: `hubCloud.syncNow()` then Sync check = synced, `deals_v1` same here and in the cloud.
- Sample link opened in HubSpot: right deal name, stage Closed Won All.

**Not done / not verified:**
- Only 1 of 1,953 links was opened in HubSpot by hand; the rest are checked by format and by the HubSpot id they came from.
- The 28 deals that HubSpot has as Closed Won All but the app has in another stage were not changed (rule: only add).
- Not tested on a real iPhone. Nothing to deploy: data only.
