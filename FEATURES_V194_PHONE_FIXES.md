# R194 – Phone fixes after the first real-iPhone look (on top of R193)

Phone only (<= 820 px). Desktop untouched.

## From the iPhone screenshots
1. **Section name covered by the moon.** The moon is now drawn BEHIND the pages (text can never be hidden by it) and the page title sits a few px lower.
2. **Glow line under the section name (moves when swiping).** It was the little page dots (the app's global button rules made them tall glowing bars on the iPhone). The dots are removed.
3. **Undo / Redo removed** on the phone Day End pages.
4. **Copy button "hold to clear":** on iPhone, pressing it took focus from the box, so the button vanished before the hold finished, and the vibration never fired (iPhone Safari has no vibrate API). Fix: the press keeps the box focused; the app's haptic now also works on iPhone (uses the system switch tick) and fires when the button turns into the clear ✕. Same fix in the Day End page and the hub (two copies of the script).
5. **Hour selector:** the Day End hour pop-down (dark glass, 4 across, glow on the chosen hour) becomes the look of every hour / time-slot list on the phone (the app's own select pop-ups for hours and time lists), not only Day End.
6. **Other sections get the phone design of Day End / Analytics:** a title row (section name in the accent glow) between the menu and search icons, content starts below the icons (nothing under them), no sideways overflow, boxes = dark transparent glass, borderless (same as Day End), chips and tabs scroll sideways instead of being cut.

7. **Stage autofill (owner, 02:25):** a stage you picked by hand is now kept only for the deal / link it was picked for. Clearing the deal name + link clears an automatic stage; typing another known deal (or pasting its link) replaces the old stage with that deal's stage; a stage you pick for the current deal is never overwritten while you keep typing notes.
8. **iPhone's own picker (owner, 02:27):** while a finger is on any drop-down / date / time box the native control is made un-hittable (pointer-events off, restored 0.45 s after the touch), so the iPhone picker cannot open beside the app list. The app's own list opens as before. Applies in the hub and both embedded pages.

## Tests
r192/r191 updated (no dots, Undo/Redo hidden); new r194.test: moon behind the frame, title not overlapped (title top >= moon bottom), no dot element, hold-to-clear (touch: button stays, turns into clear, clears, haptic called), hour list look on a non-Day select, other sections: title row + frames below the icons + no horizontal overflow at 390 px on Tasks / Deals / Analytics / Reports / CRM / Lost.

## Status
Done and tested (headless Chromium, fake cloud): items 1-8; r194.test (stage cases, hold-to-clear on touch events with haptic called, hour list class, 7 other sections title row + no overflow + no dock) 0 fails; r191, r192, r167, r174, r170b, r153, r187, r188, r189, r181, r175, r185: 0 fails (r167 can flake inside a long run, passes alone).
NOT tested (cannot be in a headless browser): the real iPhone native picker staying away, the real vibration tick (iPhone has no vibrate API; the app now uses the system switch tick, which iOS 17.4+ plays), real cloud. Please test those two on your phone and tell me if either still misbehaves.
Other sections: only the shared phone skin was applied (title row, below the icons, glass boxes, hidden duplicate page title, chips scroll sideways). Per-section re-layouts (e.g. Tasks date strip, Deals board) were not redesigned; tell me which section looks worst and I will do it next.
