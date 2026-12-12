# R217 - Shared pool: other accounts now get the autofill

## Cause (most likely, from the code; the real cloud could not be checked)
An account only gets pool names when it has a row in `pool_members`. Accounts that signed up before "add new sign-ups automatically" was on, or where the sign-up trigger did not run, were never in the pool. The app then did nothing and showed nothing, so autofill stayed empty for ever.

## Fix
- `schema_pool.sql`: new function `pool_auto_join()`. If the account is not in a pool and the admin switch "add new sign-ups automatically" is ON, it adds the account and returns the pool id. Otherwise it changes nothing.
- `hub/script-100-r154-pool.js`: when the account has no pool row, it calls `pool_auto_join` once per check; the account then syncs and the names appear. If still not in a pool, Settings > Shared pool shows "Not in the shared pool yet. Ask the admin to add this account." A signed-in account without a pool looks again every minute.

## What you must do (once)
Open Supabase > SQL editor, run the whole `schema_pool.sql` again (it is safe to repeat). Then in Settings > Shared pool > People, switch automatic ON, or press Add for each person. Other users: open the app, tap Update now, wait about a minute.

## Status
- Done: code, SQL function, test `r217` (account not in pool: reason shown with auto off; joins and gets names with auto on). r154, r157, r188, r212, r213 pass.
- Not done: SQL was NOT run by me. Not tested against the real cloud or on a real iPhone. If a person is still empty after this, open Settings > Shared pool on their device and send me the message shown there.
