# V313 - Stage 1: economy core + Observatory shop

## Built
- `hub/script-116-r312-shop.js`, `hub/style-67-r312-shop.css`, test `r312`.
- Shop button in the top bar replaces the Dark mode button (button stays in the page, hidden; Dark mode is a button in the shop footer and still in Tools). Shop entry in the side menu and Tools.
- Balance = Day End points (R300 totals) minus price of owned items, computed on every open. Deleting entries lowers points.
- Skill points = floor(points / 300) + tiers reached for the first time (history back-filled once, then polled). Spending them arrives with the tree (stage 2).
- 14 starter items (asteroid looks recolour the rock via `cols()`, titles), rarity glow, lore line, 10 s preview, wishlist star with progress ring, weekly deal -20 %, seasonal item (Frost, Dec to mid Jan), earn-only items (Aurora, Nova, Hour legend), 10 min purchase undo, Collection tab.
- Synced keys: `hub_r312_shop`, `hub_r312_tree`, `hub_r312_tiers` (ids and counts only), all in LIVE.

## Status
- Done and tested in the fake-cloud harness at 1366 px and 390 px (buy, equip, undo, preview, earn-only lock, overflow, errors).
- Not tested on a real iPhone, a PC mouse or the real cloud. Layaway, titles shown elsewhere, catalogue growth (crates) and the rest of the shop specials (SH1 full scene, SH3 comet merchant, SH6 book, SH7 telescope, SH8 shelf) are NOT built yet; they come with later stages.
- Tier first-reach for today uses `__r258.ghCount()`; not verified against a real long day.
