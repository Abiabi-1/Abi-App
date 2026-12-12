# R220 + R221 - New accounts: no foreign data, same Quick Add and deal list for everyone

## R220 - a fresh account showed my Day End entries
Cause: this browser still held the owner's data. When another account signed in, a brand-new (empty) cloud space looked like "first sync", so the app uploaded everything stored in the browser into it.
Fix (`connect()` in `hub/script-10-cloud-sync.js`): if the browser was last connected to a DIFFERENT account, its data is never uploaded. The new account gets its own cloud data (or starts empty). A copy of the earlier data stays in the browser (`hub_preconnect_v1` + the normal backup), so nothing is lost; signing back into the first account loads its cloud data. Same account again = no change. Test `r220` (fails on the old build, passes now).

## R221 - same set-up for every account
- Quick Add settings are permanent and identical for all accounts (the owner set-up: Recent off, Call outcome / Contact off, compact, etc.). Saved values are ignored and Settings > Quick Add only shows a note.
- Deal-name suggestions are always the drop-down of all deals + shared names (as on the owner's account). It is no longer a setting. (R219's shared names in the Matches row stays.)
- I first built a different search-style list; it was dropped on request ("make it how it was before").

## Status
- Done: code, tests r219, r220, r212, r157, r217, r189, r148, r115, session pass.
- Not tested on a real iPhone or the real cloud. The earlier lighthoundtail account in your Chrome already holds copied data: sign it out and clear its site data once (or use Incognito); the cloud copy may need removing in Supabase if you don't want it there.
