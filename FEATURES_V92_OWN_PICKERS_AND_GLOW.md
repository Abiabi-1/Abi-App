# Round 92 – our own date / time / drop-down pickers, more glow

Dark only. Phone (≤ 820 px) and PC. Borderless, glow instead of lines. Nothing removed.

## Why
The calendar pop-up of a date box and the drop-down list of a select box (Deal stage …) are drawn by the browser and cannot be styled. They are replaced by our own black-glass versions. The real box stays underneath, so saving, syncing and every other feature keep working.

## Owner's answers (30 Nov 2026)
1. **Date picker** (Yes): month grid, glowing today and chosen day, ‹ ›, Today and Clear. Everywhere (hub, Day End, Won Deals, pop-ups). Respects min / max. Also month boxes.
2. **Drop-down list** (Yes): glow rows, current choice marked. Phone: bottom sheet with big rows. Keyboard: Up/Down, Enter, Esc, Space opens.
3. Keep the browser list for very long lists (No) – not done; our list scrolls for any length.
4. **Time picker** (Yes): hour, minute, AM/PM columns with glow.
5. Search boxes: glow while typing (Yes, no icon).
6. Tab bars: glow behind the chosen word, no border on the group.
7. List section headers (e.g. "OVERDUE · 1"): glowing line instead of grey.
8. Task day chips: glow when chosen, no outline.
9. Filters / More panels: black glass, glow edge.
10. Phone sticky header: glow line instead of hard line.
11. Save flash: a short glow flash on the card you just saved / moved.
12. The cloud status chip in the nav bar: glow ring.
13. Loading: glowing ring.
14. Scroll-to-top button: glows like the nav bar.

## Fix
Quick Add "What is it?" types: no border of any kind (the soft inner edge of the glow is gone too; glow only).

## Status
Built 30 Nov 2026: `hub/script-83-r92.js`, `hub/style-27-r92.css` (also injected into both pages), quick-add fix in `fDay/style-16-r89-colors.css`. Test `r92.test` (PC + phone, 22 checks) passes; r83, r85, r86, r87, r88, r91, check, session, hourly pass (r86 and hourly failed once in a parallel run and passed alone).

**Done and tested:** our drop-down list (groups, current choice, disabled options, keyboard Space / Up / Down / Enter / Esc / type-to-jump; phone = bottom sheet), date picker (min / max, Today, Clear, Done), month picker, time picker (hour, minute, AM/PM), all firing `input` + `change`; works inside the Day End page. On PC the date / time box opens our picker when you click its calendar / clock icon (typing in the box still works); on phone any tap opens it.
**Done, checked by screenshot / CSS only:** 5 search glow, 6 tab bars, 7 section header line, 8 day chips, 9 panels, 10 sticky header line, 11 save flash (glows the card you last touched when a toast / Undo bar appears), 12 cloud chip ring (cloud chip class assumed from the code, not seen in a screenshot), 13 loading ring, 14 scroll-to-top glow. Quick Add types: computed borders 0, no inner edge.
**Not done:** 3 (No). **Not tested:** a real iPhone (iOS may still show its own list for a select; our handlers cannot block that there), the Won Deals page pickers beyond the shared code, light mode, the hub screens that create date boxes later (same hook, not each one opened).
Status: checked by screenshot (phone width, 3x): soft glow, no edge; computed border/box-shadow none; r92, r91, check pass. Not checked: real iPhone.
