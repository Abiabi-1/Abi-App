# R169 - every palette checked, shared pool admin, lag check after sync

## Asked
1. Check that everything works in every colour palette (purple and pink too) and that the moon works in each.
2. Check lag / freezes once more after updating and syncing the owner's account.
3. Check that the shared pool works; the owner is the admin and must be able to see who signed up to the app and put them in the pool without a code.
4. Write this md, implement, test; if there are lags, fix them next.

## Plan
- Palettes: a test applies EVERY palette in `hubPalette.list()`, on PC and phone width, in Deals, Day End and Dashboard: no page errors, text/glow colours follow the palette (no leftover red), the floating moon and the Day End moon are drawn in the palette colour. Fix what it finds.
- Pool admin (`schema_pool.sql` second part, run again in Supabase; `hub/script-100-r154-pool.js`): the admin is whoever OWNS a pool (the owner's account already does, so no claiming step). New functions: `pool_admin_state()`, `pool_admin_users()` (everyone who signed up: e-mail, signed up, last seen, in the pool or not), `pool_admin_add(uuid)`, `pool_admin_remove(uuid)`, `pool_admin_auto(bool)` + a sign-up trigger: when "Add new sign-ups automatically" is on, every new account joins the pool at sign-up. Settings > Shared pool shows a "People" list with Add / Remove and the automatic switch.
- Privacy: the sign-up e-mail is read live from the server for the admin's list and kept only in memory while the list is open. It is never written to localStorage, exports, backups or the pool itself (rule 6).
- Lag: measure the live app after reload + sync (frame profiler), fix what is still slow.

## Status
Done and tested:
- All 8 palettes (red, black, deep grey, blue, purple, green, yellow, pink) on PC (1280) and phone (390): sections render, no horizontal overflow, tokens set, no page errors (`r169pal.test`). Moon artwork hue follows each palette (checked by pixel hue), floating moon visible in Deals on PC in every palette.
- One real fix: the Day End moon card had two hard-coded red glows (a pink star and a dark red corner) that showed in every other palette; now palette colours (`fDay/style-10-moon.css`).
- Pool: existing sharing still passes (`r154`, `r157`). New admin part (`r169.test`, fake cloud): admin state, people list, Add / Remove without a code, search, automatic switch, normal member sees nothing, e-mails are never written to storage, missing SQL explained.
NOT done / not verified:
- The new SQL (second half of `schema_pool.sql`) has not been run against the real Supabase: the owner must run the whole file again in the SQL Editor. Until then the card says so. Not tested against the real cloud.
- Not tested on a real iPhone. Only the red leftovers I could detect by computed colours were checked; looks were checked by screenshots of purple (Day End) and pink (Deals) only.
- Lag: see the section below.

## Lag round (live account, after reload + sync)
- Measured with the long-frame observer on the live tab: one 16.3 s block 20 s after opening = Smart text re-learning all notes in one go (`backfill` in `hub/script-04-smart-text.js`); one 1.3 s block = automation rules tick at 5 s.
- Fixed: the background Smart text run now reads first and learns in 8 ms slices, and skips when the data size is unchanged; the rules tick runs one rule per slice and starts at 25 s. The manual "Learn from existing data" button is unchanged.
- Tests: r169, r154 pass; r152 has one fade-timing check that fails the same on the build before this change.
- Re-measured live after the fix (reload + sync, 30 s): blocked time 21.5 s -> 4.0 s, longest single block 16.3 s -> 0.6 s (one rules tick). Not measured over a long session.
