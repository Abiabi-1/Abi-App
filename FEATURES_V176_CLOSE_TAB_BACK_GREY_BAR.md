# R176 - Close tab back, grey bar gone

## Asked
- Grey bar beside the Day End Quick Add when opened from the moon in other sections: make it seamless.
- The "Close" side tab in Day End Quick Add was removed by R175 without being asked: bring it back and use it in other sections too.

## Done
- Removed the R175 rules that hid the Close tab (Day End, Won Deals frame, hub Quick Adds).
- Grey bar cause: the Day End frame is colour-scheme dark inside a normal page, so the browser painted an opaque grey backdrop behind the whole frame. `#fDay.qa-sheet{color-scheme:dark}` makes it transparent (style-55). Also no shadow/scrim on the moon-sheet panel (style-38). Measured: strip beside the panel is now the page colour.
- Deals / Tickets / Lost Quick Add show the same "✕ Close" tab (vertical, glowing text) at the panel's left edge while open (desktop >= 641 px); click closes.
- Tests: r174, r175 updated (Close tab expected, not hidden).

## Status
- Done and tested headless: grey bar gone at 1400 px (pixel check), hub tab shows and closes (Lost Deals).
- Not done: at phone width (<= 820 px moon sheet, <= 640 px hub) the panel is full width, so the side tab has no room; the round ✕ in the panel is used there.
- Not tested on a real iPhone or the real cloud.
