# R369 - Narrow PC window: bottom bar + Quick Add

Owner photo (22 Dec 2026): in a narrow PC window the bottom bar words were cut ("Ticket", "Dashb", "Day E", "Repor") and the Day End page was squeezed to a few clipped pixels beside the Quick Add panel (moon "12:34 LEF", "SHIFT STAR").

## Build
- `hub/style-75-r369-pc-bar.css` (`hubR369st`) + `hub/script-169-r369-pc-bar.js` (`hubR369`, `hubR369t`): under `html.r346pc` the bottom bar keeps every label whole and slides sideways (scroll bar hidden); the open section's tab is kept in view.
- `fDay/style-24-r369-pc-narrow-full.css` (`hubR369Day`, registered in manifest + one gap mode): PC window of 620 px or less = the Quick Add panel takes the full width (page is not squeezed), the overlapping "Close" pull tab is hidden (the panel has its own x). The sheet over another section does the same (`hub` css).
- Above 620 px nothing changes (350 px side panel). Phone untouched (`html.r346pc` is never set on a phone).

## Status
- DONE + TESTED: `r369` (new: 780 px and 440 px, no cut label, bar slides, panel width, no page errors), `r346` (widths changed from 600 to 660 on purpose; at 600 the panel is now full width). Checked on screenshots at 440 / 560 / 780 px.
- NOT TESTED: a real Windows window / real monitor scaling.
