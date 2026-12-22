# R394 - Shop effects brief 1-170, round 1: actions, states, Daily, wishlist

Owner request, 22 Dec 2026: "Continue implementing all the missing ones" (brief `Shop_Effects_Improvements_1-170`, about 120 items unbuilt). The brief is built in rounds by theme; each round has its own md and a lag check. This is round 1.

## Plan (adds only; no change to prices, balances, ownership, portal physics, skills)
New `hub/script-189-r394-shop-actions.js` (`hubR394`, id `hubR394t`, `off` flag) decorates `#r312Shop` and listens to its clicks; nothing in `script-116` is edited.
- 146 / 169 / 160 / 96 / 97: after a click, compare the state before and after. Only on a real success: Buy -> panel "Bought X for N pts" with Equip now / Keep browsing / Undo and a live undo countdown; Equip -> "Equipped X, replaced Y" (or "replaced the default look"); Unequip, Undo and Wishlist get a short truthful line. Nothing shows when the action did not change anything.
- 66 / 145: a line next to the action says why: "Needs N more pts", "Found in crates only".
- 100: Wishlist cards show price, owned or not, and whether the item is in today's Daily Shop.
- 136 / 164 / 44 / 69: Daily cards are marked Owned / Available / Not enough points; offers that were not in the previous Daily list are marked New; owned marks use the same words as the shop.
- 98: owned items opened from Daily or Wishlist get "Show in Collection".
- 101: the card grid fades in gently when a category or rarity filter changes.
- 16: Common / Rare / Epic filter chips already use silver / blue / purple (checked, not changed).
- 103 / 129 / 130: checked in code: selecting another item restarts the entrance at once; the live preview is labelled and never changes the saved look (preview state is in memory only).

## Status
**Done + tested** (fake cloud, test `r394`, 390 and 1366 px, ALL OK): buy panel with Equip now / Keep browsing / Undo and a live undo time (96, 97); equip says which look was replaced or that it replaced the default look (160); unequip, undo and wishlist lines (169); no success message when a click changes nothing, e.g. a disabled buy (146); "Needs N more pts" and "Found in crates only" next to the action (66, 145); Wishlist cards show price or owned and whether the item is in today's Daily (100); owned Daily and Wishlist cards get Show in Collection, which opens the Collection tab on the item (98); grid fades in on category / rarity change (101). The panel lets clicks through (only its buttons catch them), hides on the next click and after 12 s, and hides when the shop closes.
Older tests on this build, all OK: r379 (lag), r373, r376, r375, r351, r336, r312crates, r381, r372, r374. A first version of the panel covered the footer buttons and broke r375 / r376; fixed by the click-through and hide rules above.
**Checked in code, no change:** 16 (filter chips already silver / blue / purple), 103 (a new selection restarts the entrance at once), 129 / 130 (live preview is labelled and never writes the saved look).
**Built only in part:** 136 / 164 (Daily cards show Owned / Available / Not enough points through the reason line and the New tag after a refresh; the tag was not exercised across a real 9:00 refresh, only the code path), 44 / 69 (owned and equipped words come from R373 on every tab; Daily owned cards say Owned only).
**Not done in this round:** 12, 13, 14, 17-24 and all art, motion, portal, sound, showroom, full-screen, landscape and keyboard items of the brief (later rounds). Not tested on a real iPhone, PC mouse or the real cloud. The 9:00 Daily refresh was not waited for.
