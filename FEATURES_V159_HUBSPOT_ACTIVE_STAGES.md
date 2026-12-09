# R159 – Import missing HubSpot deals in Interested, Demo Completed and Going Live

Owner (9 Dec 2026): look through HubSpot for the stages Interested, Going Live and Demo Completed, add every deal missing from the app, same process as R158 (dry run, then import), make sure every HubSpot link is correct, then sync to the cloud.

## Rules (same as R158, privacy rule 6)
Only deal name, HubSpot link and deal stage are read/stored. Existing deals are never changed (not even their stage). Restore point first.

## Plan
1. Read from the owner's signed-in HubSpot: Deals › POS Sales Pipeline › Deal stage is any of Interested, Demo Completed, Going Live; collect name, record id and stage for every row; compare with HubSpot's own count.
2. Dry run in the app (nothing written): already there = record id found in any deal's HubSpot link, or same name (case/punctuation ignored, with or without a leading `[TAG]`).
3. Link check before import: every link is built from the numeric record id as `https://app-na2.hubspot.com/contacts/6294249/record/0-3/<id>`; ids must be digits only and unique; a sample of links is opened in HubSpot to confirm they load the right deal name.
4. Import the missing ones as Deals-board deals (pipeline Sales) with the app stage names (Interested, Demo Completed, Going Live).
5. Force a cloud sync and confirm with Sync check (`deals_v1` here = cloud).

## Status
## Dry-run result
- HubSpot, POS Sales Pipeline: Intrested (HubSpot's own spelling) 185, Demo Completed 83, Going Live 108 = **376** (equals HubSpot's count; 376 unique numeric ids).
- Already in the app: **318** (left untouched; 65 of them have a different stage in the app than in HubSpot and were NOT changed).
- Missing: **58** (Interested 45, Going Live 9, Demo Completed 4). No duplicate names or ids among them, no 7+ digit run in any name.

## Status
**Done:** the 58 were added to the Deals board (pipeline Sales) with name + HubSpot link + stage (HubSpot "Intrested" = app "Interested"). Restore point made first. Re-checked after a page reload: 588 imported deals in total (530 from R158 + 58), stages exactly as planned, every link is `https://app-na2.hubspot.com/contacts/6294249/record/0-3/<digits>`. Link check in HubSpot: 3 sample links (first, middle, last) opened and showed the same deal names. Cloud: forced sync, Sync check status "synced", nothing waiting.
**Not done / not verified:** only 3 of the 58 links were opened one by one (all 58 are built from the id of the very row that was read, so they follow the same rule); the 65 already-there deals with another stage keep the app's stage; the 'already there' test also uses names (with or without `[TAG]`), which could in rare cases join two different businesses; names are exactly as in HubSpot (some look like tests); other pipelines and other stages were not read; no code changed, nothing deployed; HubSpot only read.
