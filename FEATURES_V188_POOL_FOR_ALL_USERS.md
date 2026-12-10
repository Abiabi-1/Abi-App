# R188 - Shared pool works for every account, autofill in the normal boxes

## Audit result
- Autofill (name -> link + stage, link -> name + stage) lives in `fDay/script-17` and is the same code in Quick Add and the normal Day End boxes. It reads the shared names through `hubPool.entries()`. It works for any account whose pool copy is filled.
- GAP 1 (the important one): an account the admin ADDED (People list, or "add new sign-ups automatically") never pressed Create / Join, so it never stored its pool id locally and never synced. It had the right in the database but an empty pool copy, so autofill had nothing to offer. Fixed: `hubPool.discover()` reads the account's own membership row (read-only) and stores the pool id; runs before every sync when no id is known and every 10 min. If the admin removes the account, it drops the pool copy.
- GAP 2: an account's own deal typed without a link (same name as a shared one) was never given the shared link, because the shared entry was hidden behind the own deal. Fixed in `list()` and `withPool()`: an own deal without link / stage takes them from the shared entry.
- GAP 3: the "Use last details" button could not find a shared deal. Fixed.
- Nothing removed or changed for the owner: owner deals that already have a link/stage are untouched.

## Status
- Tested (fake cloud, `r188.test`, 8 checks): added account finds its pool by itself and pulls names; shares its own back; typing a shared name in the normal task box fills link + stage; pasting a shared HubSpot link fills deal name + stage; own deal without link takes shared link + stage; after removal the pool copy is dropped. Regressions r154, r155, r157, r169, r170, r123, r129, r187 pass.
- Not tested: the real Supabase (RLS read of `pool_members` is the own-row rule from schema_pool.sql, unchanged, no SQL change needed), a real second account, a real iPhone.
- Limits: names must match after ignoring case / spaces / punctuation; a different spelling is not matched while typing (the paste import is fuzzy). A pool with only the admin's deals has nothing for others until the admin's app has synced once (every 5 min / on opening a box).
- Reminder: the whole `schema_pool.sql` must have been run in Supabase (admin part R169 too).
