# V302 - Numbered suggestions (LobbyMind, second pass + UI Pro Max)

SUGGESTIONS ONLY. Nothing built. Pick by number. Numbers continue after V301 (1-20), so this list is 21-50. V301 items stay as they are.

## What was studied (read only, nothing changed in LobbyMind)
- Earlier: Today, Reservations (skeleton, list, record drawer), 404 page.
- This pass: Reports (left sub-menu + search box + skeleton list), Cashier (skeleton), Apps (search box), the "Insights" group, the 404 page again.
- Only one tab was open (LobbyMind). No other tabs existed to study.
- Not studied: Messages, Business, More, Money details. Reports and Cashier showed only loading skeletons in the time I looked.
- UI Pro Max: only the public GitHub page was readable (no rule files). It gives few numbers: text contrast 4.5:1, check layouts at 375 / 768 / 1024 / 1440 px, visible focus states, respect reduced motion, no colour-only meaning, no emoji as icons (use SVG), pointer cursor on clickable things, undo and unsaved-change warnings, "+n" for chips that overflow. Touch-target and millisecond values are NOT on that page; the 44 px figure below is common practice, not a quote from it.

## New findings in LobbyMind
- Every page has a skeleton shaped like the final page (title bar, card, rows). Cashier shows the skeleton with the side rail already in place.
- Section pages use a second column of sub-links (Reports: Cash position, Meal count, ...). The main rail stays icon-only.
- Buttons are 40 x 40 px; some 44 x 44; a few small ones 24 px. Focus-visible rules exist, reduced-motion rule exists, a "skip to main content" link exists, `color-scheme: dark`.
- The one accent button (orange) is full width inside cards; secondary actions are plain text ("Go back").
- Search box shows a "/" key hint.

## Suggestions (keep Abi's black, glow, borderless look)
21. Skeleton shapes for Deals, Tickets, Reports, Analytics: dark grey blocks with a slow soft shimmer, same size as the real rows, removed when data arrives. (Extends V301 #3.)
22. "/" focuses the search box everywhere, with a small "/" hint inside it (desktop only).
23. Sub-link column for big sections (Reports types, Settings groups) instead of one long page; phone: horizontal chips.
24. Skip-to-content link and a visible focus ring in the glow colour on every button, tab and picker (UI Pro Max: visible focus).
25. Touch targets: raise every tappable item that is under 40 px high to at least 40 px on phone (44 px for the bottom bar and Quick Add); check the small copy chips and 24 px icons first.
26. Contrast check pass: measure grey text on black against 4.5:1 and lift only the failing greys (separators stay soft).
27. Never colour alone: every stage and status dot gets a word or icon too (Deals stages, Tickets types, goal bars).
28. Chips overflow: show first 4 then a "+n" button that opens the rest (Deals chips, copy chips, moonlets already do this).
29. Icons: replace any emoji used as an icon with the same line-icon set; cursor pointer on every clickable thing.
30. Undo toast after delete / merge / stage change ("Deal moved. Undo") using the existing undo stack, 5 s.
31. Warn before leaving a half-typed Quick Add or edit form (unsaved change).
32. Error text next to the box, field keeps what was typed, error clears when fixed.
33. Layout test at 375 / 768 / 1024 / 1440 px for every section; fix clipping and sideways scroll.
34. Text reflow at browser zoom 200%: no clipped words in Day End and Deals.
35. One loading rule: skeleton for lists, tiny spinner only for buttons, nothing blank.
36. Button press: scale .98, 0.12 s, same on all buttons (V301 #8), glow fades in on a ready-made layer.
37. Card hover: raise 1 px + brighter glow, 0.18 s, no layout movement.
38. Drawer/popup open: fade + 4 px rise, 0.24 s; close: faster (0.15 s).
39. Page change: fade only (0.18 s), no slide, so nothing jumps.
40. Number change: small nudge up or down when a counter changes (Day End counts, Deals totals).
41. Chart draw-on once per visit (hour chart bars grow, lines draw), never again on redraw.
42. Empty states with the moon / rocket motif and one clear action ("No tickets today. Start a ticket").
43. Status pills: one small shape, word inside, same colours as stage colours.
44. One accent action per screen (the glowing one); the rest stay quiet text buttons.
45. Spacing scale 4 / 8 / 12 / 16 / 24 / 32 and radius scale 8 / 16 / 22 as tokens; new work uses only these.
46. Calm mode: one switch that turns off all endless loops (pulses, twinkles) for battery; not tied to Reduce Motion, the asteroid work keeps running unless she turns calm mode on herself.
47. Collapsed icon menu on desktop that opens as an overlay on hover without pushing the page (option next to the docked menu).
48. Record drawer for a deal: tabs (Overview, Entries, Links, Activity), four small summary tiles, sticky bottom bar with the main action. (V301 #10.)
49. Saved tick: small "Saved" tick near the box after every cloud save, fades after 1.5 s.
50. Speed budget test: Playwright test that fails if opening Deals / Tickets / Reports takes longer than a set time or a frame drops below 30 ms for long.

## Recommended first set (small, safe)
21, 24, 25, 26, 36, 38, 39, 45, 35. Then 22, 30, 40, 41.

## Not to copy
LobbyMind's orange accent, light surfaces, bordered tiles, 6-8 px square corners.

## Status
- Suggestions only. Nothing built, nothing deployed, nothing tested in the app.
- LobbyMind: read only, no data created, changed or deleted.
- UI Pro Max rules come from its public GitHub page only; its rule files could not be read, so its specific numbers for touch size and timing are unknown.
- Reports and Cashier were seen as loading skeletons only.
