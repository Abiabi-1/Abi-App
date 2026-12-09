# R154 – shared pool: deal names, HubSpot links and autofill between invited accounts

## Request (9 Dec 2026)
"I want the deal names and HubSpot link, along with autofill, to be synced across different accounts. Are others able to sign up to my app?" Owner chose: **shared pool, invite only** (each person keeps their own Day End; only names, links and autofill phrases are shared with accounts she invites).

## Answer to "can others sign up?"
The app has its own Create account screen, and every new account gets its OWN empty private workspace (nobody sees anybody else's data; rows are protected by Supabase access rules). Whether a stranger who finds the web address can really create an account depends on the Supabase Auth setting "Allow new users to sign up" (and e-mail confirmation), which only the owner can see/change in the Supabase dashboard (Authentication -> Sign In / Providers). Not checked from here.

## Design
- New tables (file `schema_pool.sql`, run once in Supabase SQL Editor): `pools`, `pool_members`, `pool_invites`, `pool_kv` (rows `names`, `phrases` only). Existing `workspaces` / `kv` untouched.
- Invite: a member makes a one-use code (10 characters, valid 7 days). The other person signs up / signs in, pastes the code in Settings -> Shared pool. An account alone in its own pool moves over; one that already shares must leave first.
- Only shared: deal name + HubSpot link (`http(s)://` links only) and autofill phrases (text only). Privacy rule: names and phrases containing an e-mail address or a run of 7+ digits are never sent or accepted; no contact data of any kind.
- Merge = union (nothing is overwritten); a version check on every save retries on conflict. Deleting an item on one account does not delete it for the others (known limit).
- Autofill: shared names/links appear in the deal-name suggestions in Day End / Quick Add and fill the HubSpot link when a shared name is picked; shared phrases are added to Smart text suggestions. Shared names do NOT become deals, are not counted in Deals / Analytics.
- Code: `hub/script-100-r154-pool.js` (sync + Settings card `#r154Card`), `hubCloud.http` exposed, `SmartText.addShared/has/phrases`, `fDay/script-17-copy-emails.js` `deals()` adds pool entries. Test `r154.test`.

## Changes
- `schema_pool.sql` (NEW, must be run once by the owner in Supabase SQL Editor): tables, access rules, functions `pool_ensure / pool_invite / pool_join / pool_leave / pool_people`.
- `hub/script-100-r154-pool.js`: sync (every 5 min, 45 s after open, "Sync now"), union merge with version check + retry, filters (no e-mail, no 7+ digit run, links only `http(s)://`), Settings card "Shared pool" (create, new invite code + Copy, join with code, sync now, leave). Needs cloud sign-in.
- `hubCloud.http` exposed; `SmartText.has / phrases / addShared` (phrases used 2+ times go out; incoming phrases are added as unused suggestions, so they never bounce back).
- `fDay/script-17-copy-emails.js`: shared names appear in the deal-name suggestions (up to 1,500), fill the HubSpot link when picked, and a typed shared name shows "Shared deal: <name>" and fills the link. Suggestion list also refreshes when the box is used.
- Fake cloud in `_h.cjs` got the pool functions. Test `r154.test` (14 checks).

## Status
Done and tested (test browser, fake cloud): two devices share names, links and phrases through one pool; contact data and bad links are refused both ways; shared names are not counted as deals; Day End suggestions include them; missing SQL gives a clear message; r152, r153, r148, r147, r116, r109, r123 still pass.
NOT live until the owner runs `schema_pool.sql` in Supabase. Until then the card says "Run schema_pool.sql in Supabase first" and nothing else changes.
Not tested: the Supabase access rules themselves (only a real project can test them: that account B cannot read account A's pool, one-use and 7-day codes, a stranger without a code cannot join); real iPhone; real cloud. Invites cannot be revoked once used; there is no "remove member" yet (a member can only leave). Deleting a name on one account does not remove it for the others.
Sign-up: whether strangers can create accounts depends on the Supabase "Allow new users to sign up" setting, not checked from here. Even if they can, a new account has only its own empty workspace and cannot see the pool without a code.
