# R347 - Approved UI improvements (staged)

Source: `Approved_UI_Improvements.md`. Dark base and her colours stay; no existing control, data or action is removed. Local-only keys (not synced).

## Plan
| Stage | Items | Files |
|---|---|---|
| 1 | 19 card press, 24 saved tick, 17 moving menu glow, 5/16 collapsible menu groups | `hub/script-141-r347-ui.js`, `hub/style-70-r347-ui.css` |
| 2 | 4, 20, 21 cards open/close/rearrange/restore, 6A/6B toolbar pin + More, 7 phone mini header, 22 section strip | later |
| 3 | 3A/3B/3C transitions, swipe follows finger, tab glow, 25 swipe boundary, 14/26 star response, 23 rocket loader | later |

## Stage 1 design
- **19**: pointerdown on a card (`.cm-pc .tk-card .ld-card .tc-card .entry`) adds `r347-press` (scale .983, softer shadow); released on pointerup, pointercancel, touchcancel, dragstart, contextmenu, scroll, blur. Click, drag and hold untouched (passive listeners). Hub and both pages.
- **24**: in Settings, after a change the tick "Saved" shows only when a storage write happened and no error was raised; it fades after ~1.6 s. Existing error feedback untouched.
- **17**: docked menu only. When the selected item changes, a glow slides from the old item to the new one (380 ms), then the normal highlight returns. Not under Reduce Motion.
- **5/16**: desktop (>820 px) menu headings (Today, Sales, Insights, Records, People incl. HR & Time) collapse/expand by click or Enter/Space. State in `hub_r347_navg`. The current page's item and the open HR row stay visible when its group is collapsed.

## Status
- Stage 1: BUILT, deployed. Test `r347` ALL OK; `r167`, `r346` OK.
- Not done: stages 2 and 3 (all other approved items).
- Not tested on a real iPhone, a real Windows window or the real cloud (fake cloud only). Touch behaviour of 19 checked with synthetic pointer events only.
