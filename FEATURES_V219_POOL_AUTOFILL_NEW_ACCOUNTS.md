# R219 - Shared pool: autofill for new accounts

## What I checked (new account, live site, read-only)
- The new account IS in the pool (member row created at sign-up) and holds all 3,208 shared names. The pool and the R217 SQL work.
- The account's Quick Add setting was Deal suggestions = Compact with the Recent row switched OFF. In that state nothing is shown while typing a deal name: no browser list, and the Matches row is hidden. So the names were there but no box displayed them.

## Cause
Shared names only reached the browser drop-down (mode "Old drop-down"). New accounts start on Compact with Recent off, which has no drop-down and a hidden row.

## Fix
- `fDay/script-17-copy-emails.js`: Compact + Recent row off now keeps the browser list on the deal box (all deals + all shared names). Compact + Recent row on is unchanged.
- `fDay/script-25-qa46.js`: the Matches row (Recent row on) also matches shared names.

## Status
- Done: code, test `r219` (clean account gets the list with the shared name; Recent on = no list). r212, r157, r217, r210dl pass. `r129` crashes in its phone part on the old build as well (not caused by this).
- Not tested on a real iPhone (phone uses the app's own list from R210) or in your real cloud beyond the read-only check above. Another noticed point: that new account holds ~3,099 deals of your data, because this browser already had your local data when it signed up. Use an Incognito window for clean-account tests.
