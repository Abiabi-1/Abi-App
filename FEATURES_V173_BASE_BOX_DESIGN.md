# R173 - quiet top button, scroll bars only when used, Dashboard box design as the base everywhere

## Analysis of the Dashboard box (the base)
- Outer box (card): filigree surface `--texbg`, NO border, radius 22 px, padding 16x18, glow `0 0 18px t1 .16` + inner `inset 0 0 22px t1 .05`.
- Tile inside a box: darker filigree `--texbg2`, NO border, radius 16 px, glow `0 0 12px t1 .12` + inset `14px .04`.
- Buttons inside: no outline, glow only. Text: small mono caps label, big number, small grey caption.

## Asked / plan
1. Top side-menu button: double-arrow icon (« / »), invisible until hovered; only a tiny glow that brightens as the pointer comes near.
2. Scroll bars: only the bar of the area being scrolled / hovered shows; all others stay hidden.
3. Dashboard box design = base for all sections (Analytics, Reports, Tasks, Deals, Lost Deals, HR, Settings cards, new sections via classes `r173-box` / `r173-tile`). Shared sheet `hub/style-55-r173-base.css`.
4. Day End: only the top (date) box changes: borderless, no glow. Quick Add: borderless, no glow.
5. Lag / freeze check afterwards.

## Status
- Done: `hub/script-108` + `style-54`: top button shows « / » only on hover, small glow brightens as the pointer approaches (`--r173p`).
- Done: scroll bars: the moving area gets `data-r173s` for 0.9 s (hub + frames); all other bars stay hidden (rule in `style-38-r112.css`).
- Done: `hub/style-55-r173-base.css` = Dashboard box (BOX / TILE atoms) applied to Analytics, Reports, Tasks, Deals/Tickets columns + cards, Lost Deals, deal-page sections, HR stat cards. New sections: add class `r173-box` / `r173-tile`. Settings cards and the Dashboard already used it.
- Done: Day End top (date) box borderless, no glow; Quick Add inputs/foot borderless, no glow (`style-38-r112.css`).
- Tested: `r173.test` (0 fails), r172, r167, r122, r121, r93 pass.
- Lag: scripts are short (longest ~45 ms: `run`, `fit`, `tick`); in the headless browser ~100 long frames in 30 s are paint-bound (animated moon/stars, glows) and the same before and after this round, so nothing new was added, but I did NOT remove the existing paint cost. Real-device lag not measured.
- Not done: HR inner list rows (`.hr-it`) and Settings window frame keep their old look; not tested on a real iPhone.
