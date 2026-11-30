# Round 91 – glow look

Dark only. Phone (≤ 820 px) and PC. Borderless, glow instead of lines. Nothing removed.

## Approved by the owner (30 Nov 2026)
1. Day End boxes: soft glow edge instead of a hard line (like the nav bar).
2. Input boxes: soft red glow on focus, no outline.
3. "+ Add" buttons: nav-bar glow, **keep the pulse, and fill the button with the glow** (radial glow inside, not a solid red fill).
4. Count badges (the "1" on each section): small glowing dots, **numbers kept**.
5. Tags like "Interested": glow in their stage colour, no outline.
6. Moon clock card: slow breathing glow while on shift.
7. Thin red glow line under the page title (Day End, Tasks, Deals).
8. Pop-ups and panels fade in with a soft glow, no hard edge.
10. Empty states: small glowing icon + one short line.
11. Entry buttons (Edit, Follow-up, ✕): no outline, glow only on hover/tap.
12. Day End hour headers: red glow only for the current hour, past hours quieter.

## Approved, second list
13. A stronger glow around the box you are typing in (Day End section, `:focus-within`).
14. Dashboard / Today tiles: glow, no border.
15. Ring charts: glow on the filled part.
16. Nav-bar sliding glow pill: already built in Round 85 (glides to the next tab); nothing to add.
17. Toasts and the Undo bar: glow, no outline.
18. Checkboxes and switches glow when on.
19. App menus and drop-down panels (⋯ menus, pickers): black glass with a soft glow edge. The phone/PC's own drop-down list for a plain select box is drawn by the browser and cannot be styled.
20. Tasks "overdue" chip pulses slowly in red.
22. Scroll bar glows once when you reach the end of a list.
23. Tickets and Deals columns: no line, header glows in the stage colour.
24. A small glowing dot on the nav tab (Tasks, Tickets, Deals) when something is overdue.
25. Press and hold a card: a soft glow ripple where you pressed.
26. Settings list: a small glowing icon tile in front of every section.

Not answered: 9 (Quick Add "Close" tab), 21 (confetti/banner colours) – not included.

## Fix: number stepper (daily target etc.)
The − / + pill sometimes jumped to the top or bottom of the box, and was big. Now: always inside the number box, at its right end, vertically centred, very small, glowing. The box gets a little right padding while it is shown so the number is never covered. Boxes narrower than 70 px: the pill sits just beside the box, same height. Phone and PC.

## Status
Not implemented yet.
(The "Status" line above is superseded by this one.)

## Status (30 Nov 2026)
Built: `hub/style-26-r91.css` (shared CSS, also injected into both pages), `hub/script-82-r91.js` (CSS injection, nav dots, press-and-hold ripple, scroll-end glow), stepper placement in `script-79-r87.js`. Test `r91.test` (phone + PC) passes; r85, r86, r87 (two checks rewritten for the new stepper rule; the old light-mode pill check dropped because light mode is no longer a focus), r88, check pass.
Checked by screenshot (PC, phone): Day End, Today, Tasks, Deals board, Settings.
Honest notes:
- 16 already existed (Round 85).
- 19: only the app's own menus/panels; the browser's drop-down list of a plain select box cannot be styled.
- 22, 25 and the pulsing/breathing animations are not covered by a test (only that the CSS is present); looked at only as still screenshots. Animations stop with "reduce motion".
- 12: "past hour" = not the current hour and not in the future. 24: overdue dot on Tasks, Tickets and Deals tabs only.
- Light mode untouched and not checked. Not tested on a real iPhone.
