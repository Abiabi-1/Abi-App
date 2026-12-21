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

## Stage 2 design
- **6A/6B toolbar** (`hub/script-142`): desktop actions in the top bar can be pinned or unpinned from a "More" menu (Pin / Unpin, icon + name, keeps their own click handlers). Unpinned ones live in More. When the bar is too narrow the last visible actions move to More automatically and return when space returns. Choice in `hub_r347_tb` (local). Not on the phone shell.
- **7 phone header**: after scrolling down (>100 px) a compact bar shows the clock time + clock-in state (tap = the normal clock sheet); the menu and search buttons stay where they are; the content area moves up (`--r191-top` 56 px) so nothing is covered. Back at the top (<30 px) it returns. Gradual shrinking (declined item 18) is NOT used: it switches in one step.
- **22 section strip**: Dashboard / Analytics / Reports (3+ headings, page > 1.8 screens): a compact strip appears after scrolling 120 px, highlights the section in view, tap scrolls so the heading sits below the strip. Hidden on short pages. Reports has no headings so far, so no strip there.
- **4/21 cards**: opening a deal/task/lost/ticket card animates the record page out of the card; closing glides a ghost back to the card, restores the list scroll position and focus, and pulses the card. Also restores place and focus when the side panel closes.
- **20 rearrange**: cards in Deals/Tasks/Lost/Tickets glide to their new place when others are added, removed or reordered (matched by data-key/id; up to 160 cards). No action is delayed.

## Stage 3 design
- **3A** (`hub/script-143`): the incoming section glides in from the side of travel (tab order), the outgoing one slides out and fades (only where both sections are absolutely positioned). A few foreground stars drift in the same direction.
- **3B / 25**: phone: Day End pages (`fDay/script-37`) and the other swipeable sections follow the finger; past the existing threshold the old swipe code completes the switch, before it the page returns gently. At the last section a swipe moves it a little (resisted) and it springs back. Vertical scroll, taps, inputs, sideways scrollers and draggable areas are excluded as before.
- **3C**: a streak glides between the old and new selected tab (top-bar tabs, bottom bar, Quick Add type tabs).
- **14/26**: 30 foreground stars (own layer, pointer-events none) are pushed away by a pointer/touch (nearer = more, depth-weighted) and spring back; the loop stops when idle.
- **23**: rocket loader over a section whose content is still empty after ~0.3 s: loose curve, shots at small asteroids that break into sparks, flies out when the content is there (max 9 s). Not shown for sections that are already loaded.

## Status
- Stage 1, 2, 3: BUILT. Tests `r347` (stage 1), `r347b` (stage 2), `r347c` (stage 3): ALL OK on desktop and phone-size windows with the fake cloud. `r167`, `r346` OK. `r117` has one failing check (phone bottom bar height) that fails identically on the build before this round.
- Verified by screenshot: rocket loader.
- Limits, honestly:
  - Not tested on a real iPhone, a real Windows window, the Windows app, or the real cloud. Touch drag was tested with synthetic touch events.
  - 3C: the streak does not follow the finger while dragging (it plays when the selection changes). The phone has no visible tab bar apart from Quick Add type tabs.
  - 14/26: the existing star canvases are unchanged; the response comes from the extra foreground star layer (visible where the hub background shows, not inside the opaque Day End page on a PC).
  - 23: sections that load by one long blocking render can freeze the animation while they work; it also only shows if the content is still empty after 0.3 s.
  - 6B: actions that other styles already hide at narrow widths (display none) are not added to More.
  - 5/16: menu groups only on desktop (> 820 px).
