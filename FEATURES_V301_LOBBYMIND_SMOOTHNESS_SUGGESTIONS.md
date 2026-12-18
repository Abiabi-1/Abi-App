# R301 – SUGGESTIONS ONLY (nothing built): what makes LobbyMind feel smooth, and what to take for Abi's app

## 1. What I looked at (honest scope)
Opened LobbyMind in Chrome (your signed-in demo property). Read its live CSS (transitions, 92 keyframes, tokens, fonts) and walked: Today, Front desk > Reservations (loading state, then list), a reservation drawer (Stay tab), and its 404 page. NOT covered: every other page, Money / Insights / Apps screens, forms, real frame-by-frame recordings, phone layout. Findings on the measured CSS are exact; judgements about "feel" are mine.

## 2. How LobbyMind is made (measured)
- **One easing, few durations.** Almost every transition is `cubic-bezier(0.22, 1, 0.36, 1)` (a soft ease-out that arrives fast and settles) at 0.12 s (hover colour), 0.18 s (default), 0.24 s (layout / width). Springy overshoot `cubic-bezier(0.34, 1.4, 0.5, 1)` only for rare "reward" moments (logo petals 0.7 s).
- **Only cheap properties move.** Colour, background, border, opacity, transform / translate / scale. Width / height only on a few small controls. Nothing animates box-shadow blur on big areas.
- **Entrances are tiny.** Drawer settles with `opacity 0 -> 1` and `translateY(4px) -> 0`. Chips pop `scale .85 -> 1`. Page view-in is opacity only. Nothing slides across the screen.
- **Stat tiles draw themselves.** Each tile's small chart line uses `stroke-dashoffset` (0.24 s trace) and the number chip scales in; this is the "alive" feel without anything looping.
- **Loading = skeletons shaped like the real thing** (table rows with the same column widths, tile placeholders), not spinners. No layout jump when data arrives.
- **Nothing loops.** Only one infinite animation on the whole page (the logo quarter turn, 12 s). Everything else plays once.
- **Reduced-motion rules exist** for the animations.
- **Hover side menu:** a narrow icon rail that expands over the content as a flyout (labels, search, account), content does not shift.
- **Record drawer:** header with name, dates, ID chip and status; tab pill row (Stay, Guests, Folio, Documents, Activity); four equal summary tiles; sticky footer with the main action on the right and a "..." menu on the left. The primary button is the only coloured (orange) element, everything else is neutral grey tiles.
- **Layout rhythm:** radii 6 / 8 px everywhere (round only for avatars), one font (Figtree), 4 / 8 px spacing, generous empty space, one accent colour, status shown as a tiny coloured word pill.

## 3. Where Abi's app already matches or beats it
Pitch-black base, glow instead of borders, palette system, moon / rocket / asteroid reward layer (much richer than their one logo animation), offline + cloud sync, the same tile pattern on Dashboard. Keep all of this.

## 4. Where Abi's app is rougher (what to improve), numbered
1. **One motion token set.** Today the app mixes many durations and curves written one by one over 300 rounds. Add `--ease: cubic-bezier(.22,1,.36,1)`, `--t-fast .12s`, `--t-base .18s`, `--t-slow .24s` in `hub/style-55-r173-base.css`, and migrate section by section (only changing timing, not looks). Result: every hover, press and open feels like the same hand made it.
2. **Animate only transform / opacity / colour.** Audit glow transitions (`box-shadow`, `text-shadow`, `filter: drop-shadow`) on big boxes: they repaint every frame. Fade a pre-made glow layer's opacity instead (same look, cheaper). Biggest win on the iPhone and with 3,000+ deals.
3. **Skeleton loading** for Deals, Tickets, Reports, Analytics instead of blank or late paint: grey (palette-tinted, not white) shapes with the real column widths, replaced in place so nothing jumps. Pairs with the R207 lag work (first paint appears at once even if the list takes 1 s).
4. **Tiny entrances.** Sections and popups: `opacity 0 -> 1` plus `translateY(4px) -> 0` in 0.18-0.24 s; no big grow / slide. Today some popups grow (R117 "popup grow"); shorten them to this.
5. **Draw-on charts.** Hour chart bars, sparklines and rings draw once on first show (bars scale from the baseline 0.24 s, lines with `stroke-dashoffset`), never again on every redraw. Respect a "played once per open" flag so data changes only nudge the number (their `count-nudge`).
6. **Number nudge.** When a count changes (entries, deals, points), the number does a 0.18 s 2 px rise + fade, not a full redraw. Fits the rocket moment.
7. **Everything loops less.** Keep rocket / asteroid / moon as they are (they are your signature), but cap every other endless pulse at a few loops or tie it to hover. R174 already limited some; do the same check for the glowing goal bars (R255) and badge pulses.
8. **Press feedback in one place.** One rule for every interactive tile: hover = brighter text + glow layer fade (0.12 s), press = `scale(.98)` for 0.12 s (you removed pill / glow on press, so scale only is the safe version). No per-section variants.
9. **Hover side-menu flyout on desktop.** Your docked menu works; add an optional "auto-fold": icon rail by default, flyout on hover over content without shifting the page (their pattern). Less page re-layout, so the Day End box and moon stop resizing when the menu opens.
10. **Record drawer / detail pages: tabs + summary tiles + sticky action bar.** For a deal record: header (name, stage word-pill, link chip), tab pills (Overview, Entries, Tickets, Activity), four summary tiles (days in stage, entries, last touch, plan), sticky bottom bar with the main action and a "..." menu. Reuse your BOX / TILE atoms; no new look.
11. **One accent for the one main action per screen.** Right now several things glow at once. Keep the glow but make exactly one control per screen the brightest (Add / Save), others calm. Helps scanning without changing the dark glow style.
12. **Status as small words, not big badges.** A tiny dot + word (Won, Overdue) in the stage colours you already have, same size everywhere (Deals list, cards, drawer).
13. **Spacing scale.** Pick 4 / 8 / 12 / 16 / 24 and radii 8 (tiles) / 22 (boxes, already BOX) and stop mixing 10 / 14 / 18. Do it as tokens first (no visual change), then adopt when a section is touched.
14. **Focus and keyboard.** Visible focus ring in the palette colour on every control (you have a focus glow R97) and `:focus-visible` only, so mouse clicks stay clean. Check the custom pickers (R92) are reachable by Tab.
15. **Reduced motion without killing the reward layer.** Keep your rule (asteroid, moonlets never switched off), but make ordinary UI motion (entrances, draw-on, nudges) obey `prefers-reduced-motion` by dropping to opacity only.
16. **Touch targets and phone.** 44 px minimum targets, 8 px gaps, bottom sheets instead of centre pop-ups on the phone, swipe-down to close the drawer. Their drawer is full-screen on small widths with a sticky footer: copy that.
17. **Empty states.** Short drawn illustration + one sentence + one button (they animate theirs once). Yours: Deals / Tickets / Reports empty lists, using the moon / rocket motif.
18. **Optimistic UI.** Add / stage change shows the result at once and syncs in the background; a quiet "Saved" tick (0.18 s fade) instead of waiting. Mostly already how it works; make the confirmation consistent.
19. **Perf budget as a test.** Add a Playwright check that records long tasks and layout shifts while opening each section with 3,000 deals (R207 method, 4x CPU throttle), fail above 100 ms for first paint of the skeleton.
20. **Do not copy:** their orange accent, light grey surfaces, rounded 6-8 px sharp-edged tiles with borders, or their name. Keep your pitch-black, borderless, glow look.

## 5. Suggested order if you want it built
A (invisible, safest): 1, 13, 14 (tokens). B (feel): 4, 6, 8, 5. C (speed): 2, 3, 19. D (new screens): 10, 12, 17. E (phone): 16. Each step changes timing or adds layers only; no existing look removed.

## 6. Questions for you (answer by number)
- Build order: A+B first? 
- 9 (auto-fold flyout menu): yes / no?
- 10 (deal record drawer with tabs): yes / no?
- Any LobbyMind screen you want me to study deeper (Money, Insights, Apps)?

## Status
Suggestions only. Nothing built or deployed in R301. LobbyMind was read-only: no data created, changed or deleted, no sign-in typed.
