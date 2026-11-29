# Round 87 – Glow scroll bars everywhere, themed number boxes (no default arrows, nothing covering the box)

Owner's report (29 Nov 2026): the bottom (sideways) scroll bar in Deals and some other sections shows the plain browser bar, not the app's glow bar. The little up/down pop-up on number boxes (daily target and others) is the plain browser one, and together with the copy button it covers the whole box.

## Cause (found before fixing)
1. **Scroll bars:** in Round 85 I added `scrollbar-width: thin` to the sideways scrollers (day chips, ticket type tabs, Deals/Tickets boards, segmented rows, tile rows…). In Chrome that switches the glow bar off and shows the default bar. Nothing else in the app does this (the other `scrollbar-width: thin` rules are Firefox-only). My mistake.
2. **Number boxes:** every `<input type="number">` (about 56 in the hub, 1 in Day End, 1 in Won Deals) shows the browser's own up/down arrows on hover/focus. The small copy button also sits inside the right edge of the same box. On a narrow box (daily target is 72 px wide) the arrows plus the copy button cover it.

## Fix
1. **Scroll bars:** remove that rule; sideways scrollers use the glow bar again (thin, 6 px, secondary colour glow = the Round 70/71 design). A check goes through every scrollable element in every section, both embedded pages, pop-ups, the side panel and the ⋯ menu, and fails if any one is not themed.
2. **Number boxes:** the browser arrows are hidden everywhere (hub, Day End page, Won Deals page, pop-ups, Settings). In their place a small themed **− / +** pill appears *under* the box (above it when there is no room) while the box is hovered or focused. It never covers the box. Holding a button repeats. Arrow keys / mouse wheel behaviour of the browser is unchanged. Respects min, max and step. On the phone it appears when the box is focused, with 44 px buttons.
3. **Copy button:** not shown on number boxes narrower than 120 px (it would cover the number). Wider boxes keep it, with the old extra gap for arrows removed.
4. **Audit of other plain browser controls** while there: list anything else that still shows a plain browser look inside the app (date / time boxes, range sliders, select lists, check boxes) and fix what can be styled. Pop-up lists of a `<select>` and the calendar pop-up are drawn by the browser and cannot be styled; they are only listed.

## Rules kept
Only add and fix. No data touched. Phone (≤ 820 px) and PC, light and dark. Honest Status.

## Status (29 Nov 2026)
Deployed: yes (root files rebuilt, `main` updated). Tested only in a test browser (made-up data): **not on a real iPhone, not on your real data.** Test: `source/tests/node/r87.test.cjs` (20 checks).

**1. Scroll bars – done.** Cause confirmed and removed. The audit found 5 scrollers showing the plain bar right now: the **Deals board** and **Tickets board** (bottom bar), the **HR tabs**, and on phone the **ticket type tabs** and the **Analytics view switcher**. The same rule also covered other sideways rows that only overflow when they hold more data (day chips, segment rows, filter chips, tile rows); the one-line fix covers them all. They now use the glow bar again (thin, 6 px, glow thumb). The test walks Day End, Dashboard, Analytics, Won Deals, Deals, Lost, Tickets, Tasks, Settings, Templates, HR and both embedded pages on PC and phone and fails if any scroller is not on the glow bar. Firefox keeps its own thin themed bar.

**2. Number boxes – done.** The browser's up/down arrows are hidden in every number box (hub, pop-ups, Settings, Day End page, Won Deals page). Hover or focus shows a small themed **− / +** pill under the box (above it on a phone, 46 × 42 px buttons). It does not cover the box (tested). Hold = repeats, and the box is saved once when you let go. Min, max and step are respected. If a section redraws the box after a change (daily target does), the pill follows the new box and focus stays. Light mode: white pill.

**3. Copy button – done.** It is no longer drawn on a number box narrower than 120 px (daily target is 72 px). Wider boxes keep it. The extra gap that was kept for the browser arrows is gone.

**4. Other plain browser controls – partly.** Check boxes, radio buttons and sliders now use the app colour (`accent-color`). Date / time boxes were already dark-themed. **Not possible to style (drawn by the browser):** the open list of a drop-down (`<select>`), the calendar pop-up of a date box, the colour picker window, and the phone's on-screen keyboard. Nothing else plain was found in the audit.

The two embedded pages have no number boxes of their own today (their price boxes are text boxes with a number keypad); the pill is installed there anyway for any that appear.

Tests on the final build: r87 (20 checks), r86, r83, check, hourly, sync2, session, appupdate all ok; fuzz seed 1 ok; sync only the known baseline failure (fix 4). r85 failed 2 checks once while another job was running and passed on two reruns (timing).
