# R189 - New sign-ups start with the owner's settings

## What
`hub/script-110-r189-seed.js`. On a brand-new account (its cloud space holds none of the settings below and none of the data keys) the owner's settings are written on this device once, then the app reloads once so every section starts with them. They then sync to the cloud like any setting.

Copied (read from the owner's live app, read-only): colour palette (red) and Day End theme (dark), density (comfortable), section order, docked/folded side menu, Dashboard (Churn hidden, period All), Quick Add settings (compact, icons, rows, outcomes/contacts options), Quick Add open/closed panels, goals (50 won / 5,000 revenue; 50 entries / 5 calls a day), privacy switches, call tile off, deals sort mode, Insights period (All), Tools list (sorted by use, nothing pinned, usage counts empty), duplicate-finder / nudge settings (`hub_r105_cfg` without the "not duplicates" list).

NOT copied (data or personal): deals, entries, tickets, automations, templates/snippets, Smart text, history, HR, "not duplicate" decisions, usage counters, any contact data.

## Safety
- Only an account with nothing in the cloud is seeded. An account that already has cloud data, a new device of an existing account, and the owner are never touched.
- Only keys absent on the device are written: saved values always win.
- No reload if the account already typed entries (values then apply at the next start).
- Earlier code defaults (R170b etc.) stay; the seed only fills the same keys with the owner's values.

## Status
- Tested (`r189.test`, fake cloud): new account seeded (palette, theme, order, goals, side menu, dashboard, privacy, Quick Add); account with cloud data not seeded; own value wins; menu docked after the reload. r170b, r167, r153 pass.
- Not tested: a real sign-up on the real cloud; real iPhone. Settings the owner changes later are not pushed to others (this is a starting point for new accounts only). Local-only settings (palette, theme, side menu) are set on the device that signs up first.
- Not copied on purpose: automations, snippets, Tools usage. Say if you want any of them as defaults.
