# R167 – Side menu (docked navigation, grouped like a back-office app)

Owner request (10 Dec 2026, after dry-run sketches): move the top navigation sections to a left side menu; keep the top-bar design (borderless, soft glow haze, glowing writing on press / selected); no borders around section names; do not change how the sections look, only fit them; organise the menu in groups like the two reference apps.

## What gets built
1. **Docked side menu on PC (wider than 820 px).** The existing navigation drawer stays open as a fixed left menu; the page (bar, notice bar, sections, moon) is pushed right by the menu width. The section tabs row and the hamburger button leave the top bar; the top bar keeps Search, Sync, Dark mode, Settings, Tools, and shows the current page name at its left.
2. **Rail mode.** A Collapse button at the bottom folds the menu to a 64 px icon rail (labels, sub-lists and badges hidden, icon glow stays); the choice is remembered on this device.
3. **Groups:** Today (Day End Report, Dashboard, Tasks) · Sales (Deals with Tickets underneath, Won Deals) · Insights (Analytics, Reports) · Records (CRM, Lost Deals) · People (HR) · More (anything else). Applies to the phone menu sheet too. A custom order chosen in "Customize sections" still wins.
4. **No borders** in the menu: no divider line before the footer, no line left of sub-items, no frame on count badges (red glow pill like the top bar). Selected / pressed = writing glow + soft haze (the shared nav-bar glow atom already used by the drawer).
5. **Switch:** Tools menu → "Side menu: on / off" (this device only, key `hub_r167_side`, not synced). Off = old top tabs and slide-out drawer, unchanged.
6. **Phone (820 px and below):** no docking; bottom bar and the slide-out menu stay; the menu sheet gets the new groups and the borderless sub-list.

## Rules kept
Only add: the old tabs stay in the page (hidden on PC while docked) so every `data-t` handler, badge and `hubShow` keeps working; dark look only; no contact data; no timers.

## Status
**Done and tested (`r167.test`, 15 checks; r85, r97, r98, r99, r101, r117, r122, r144, r145, r164, r165, r166 pass):**
- PC (over 820 px): the navigation drawer is docked open, 236 px, the bar / notice bar / sections / moon move right; tab row and hamburger hidden (tabs stay in the page, so every section handler works). Docking does not use the old slide-out class, so the Quick Add dock is not hidden.
- Rail: Collapse button folds it to 64 px icons; remembered on reload.
- Groups: Today, Sales (Deals with Tickets under it, Won Deals), Insights, Records (CRM when present, Lost Deals), People (HR). Also on the phone slide-out menu. A custom order from "Customize sections" still replaces the groups.
- Borderless: measured 0 px border on menu, items, badges, sub-list, footer. Chosen / pressed item = writing glow plus a soft edgeless haze.
- Resize: under 821 px it undocks (old top tabs, hamburger and drawer back), over it docks again.
- Switch: Tools menu -> "Side menu: turn off / turn on" (this device, key `hub_r167_side`, not synced; reloads the page).
- Test change: r101 clicked the hidden top tab with the mouse; it now clicks the side-menu item when the tab is hidden.

**Not done / not verified:**
- Not tested on a real iPhone or a real tablet. The phone menu only got the new groups and borderless sub-list.
- No separate Settings card for the switch (it is in Tools).
- Fix (same day): the page name in the top bar is hidden while the menu is open (it was cut to one letter) and shown when the menu is folded to the rail.
- Reports sub-list under the Reports item was not built.
- Settings, Tools and Sync stay in the top bar, not in the menu footer.
