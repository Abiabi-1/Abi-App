# R170 - Sync HubSpot link and deal stage after a paste import

## Goal
New users paste old Day End reports. Their entries should get the HubSpot link and the latest deal stage known in the shared pool, without typing anything.

## Plan
1. After a paste import (`importReportText` > `applyImport`) a pop-up appears: "Sync HubSpot link and deal stage?" with three buttons: Sync this import (N), Sync all previous entries, Not now.
2. Sync = for every entry with a deal name, find the deal by name (same safe matching as R155: exact, or one unique containment, never a guess). Set the HubSpot link when the entry has none, set the stage to the pool's latest stage; a Closed Won All stage marks the entry already-won (no plan, never enters the tracker twice).
3. Own deals without a link (entries pasted earlier) no longer hide the pool: the pool link + stage fill them in (`oldIndex`).
4. Runs in 8 ms slices, saves and redraws once at the end. Only links and stages change; nothing is removed; no contact data.

## Status
- Done: pop-up, both sync modes, own-deal-without-link fix, result line ("N links added, M stages updated").
- Tested (`r170.test`, fake cloud, dummy data): pop-up shows, nothing changes before pressing, this-import mode only touches the pasted entries, all-previous mode updates older entries, unknown deals untouched, won stage marks aw, 6,000 entries with no block over 150 ms, no page errors. r155, r157, r154, r169 still pass.
- Not done / not tested: not tested against the real pool or on a real iPhone. "Cycles" was read as the stage on each entry; entries kept as plain text (calls, WhatsApp text lines) have no deal name and are not changed.
