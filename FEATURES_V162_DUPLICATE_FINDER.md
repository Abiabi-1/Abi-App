# R162 – Duplicate finder fixed, merge works, obvious duplicates merged automatically

Owner request (9 Dec 2026): the finder calls every sign-up / website deal a duplicate instead of real duplicates, merging does not work, and obvious duplicates should be merged into the most recent one from the start.

## Root causes found (live data, 3,142 deals)
1. The finder never removed the source tag (`[SIGNUP]`, `[WEBSITE]`, `[VISIT]`, `[ONLINE]` ...). Every name began with the same word, so the "similar name" rules matched deals that have nothing in common.
2. Matches were chained (A~B, B~C, C~D ...), so one group swallowed **2,242 deals** and another **122**. Such a group cannot be reviewed, and merging it is meaningless.
3. It compared every name with every other: **13.5 seconds** on 3,142 deals.
4. Malformed tags (`SIGNUP] Fresh 4 U`, `[CONSTRUCTION]BLESS ...` with no space) were not recognised, so true duplicates looked different.
5. Merging one deal at a time re-reads and re-draws the whole deal list for each merge; with a group of hundreds this freezes the page.

## Plan
- Name comparison ignores the leading tag (any of `[TAG] `, `[TAG]`, `TAG] `, `(TAG) `), then the existing clean-up (capitals, accents, punctuation, Pvt / Ltd / Company ...).
- Evidence, strongest first: same HubSpot deal id (any link format) · same full name (tag included) · same name with a different tag · similar name (typo / word order / one name inside the other).
- No chaining: strong evidence joins deals into one group; "similar name" only joins two groups when the result stays at 4 deals or fewer. A name that is only a tag, or shorter than 4 letters, is never compared.
- Fast: candidate pairs come from shared words / shared start letters, not all pairs.
- Which deal is kept: the one with the most recent activity (latest Day End entry); a deal with entries beats one without; then the newest. Entries, links, notes and the latest stage move into it (existing merge behaviour).
- **Obvious duplicates** = same HubSpot deal id, or same full name incl. tag (group of at most 6). They are merged automatically into the most recent deal, once about 25 s after the app opens and then every 10 minutes: one restore point, one toast with Undo. Anything undone from "Merged deals" is never auto-merged again; "Not a duplicate" is respected. Settings of this: a button in the finder, "Auto-merge: on/off", plus "Merge all obvious".
- New `hubDeals.mergeMany(pairs)`: many merges, one save, one redraw.
- Analytics "Duplicates" count uses the same finder.
- Everything else (same name with another tag, similar names) stays a manual choice in the finder.

## Status
(filled after implementation)
