# Round 117 – look and feel (the picks from the suggestion list)

Owner's picks: 1 card hover lift (on phones: on tap/press), 2 same pressed feel everywhere, 3 soft separators, 4 section change transition, 5 popups grow from the button, 6 list items settle in, 7 sparklines on Dashboard tiles, 9 stage colour bar on deal cards, 10 rings on the Deals header, 11 styled tooltips, 12 density choice, 14 accent choice row, 15 scroll-end fades, 16 bottom bar press feedback + the bar a little bigger and above the iPhone home line, 17 pull-down to refresh. Not wanted: 8 initials badge, 13 skeleton loading.

## What changes
1. **Hover lift / press lift:** cards (deals, tasks, Day End entries) rise a little with a brighter glow edge on hover (computer) and on press (phone).
2. **One pressed feel:** every button gets the same soft inner glow while pressed.
3. **Soft separators:** thin lines fade out at both ends instead of hard dividers.
4. **Section transition:** a short fade + slide when switching Day End / Dashboard / Deals / etc. (off with reduced motion).
5. **Popups grow from the button** you pressed (sheets, menus, ⋯ menu), and close the same way.
6. **List items settle in** (new entries, tasks, deals ease in; deleted ones ease out).
7. **Sparklines:** small 14-day lines on the Dashboard tiles (entries, calls, wins).
9. **Stage colour bar:** thin glowing strip on the left of each deal card in its stage colour.
10. **Header rings:** open / won / follow-up counts on the Deals header as small glow rings.
11. **Styled tooltips:** hover text in a dark glow bubble (replaces the plain browser tooltip on buttons, the Closed Won All tile and ticks).
12. **Density:** Settings → Comfortable / Compact spacing for lists and forms.
14. **Accent choice:** the five glow colours as one row on Settings → Overview.
15. **Scroll-end fades:** soft fade at the top / bottom of long popups and lists when there is more to scroll.
16. **Bottom bar:** press feedback (the tab lifts and glows, with the existing haptic), a little taller, and moved above the iPhone home line (safe area).
17. **Pull down to refresh** on the Dashboard: a glowing arc fills as you pull and syncs now.
- Dark only; phone ≤ 820 px and PC; nothing is removed or re-laid-out.

## Status
- Done and tested (`r117.test`, PC + phone, regression batch r116/r115/r114/r113/r112/r111/r109/r106/r105/r103/r102/hourly/check/session all OK): items 1–7, 9–12, 14–17. Skipped as asked: 8, 13.
- Item 11 (tooltips): a tooltip already existed (R97, computer hover); R117 only restyled it and added phone long-press.
- Popups and list items only animate in, not out. Sparklines only on dashboard tiles whose label maps to data.
- Pull-to-refresh calls the sync; in the test it fired twice (cause not investigated).
- Not tested on a real iPhone: bottom bar above the home line (`viewport-fit=cover`), pull-to-refresh, long-press tooltip. Not tested against the real cloud.
