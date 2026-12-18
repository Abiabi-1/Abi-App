# V303 - Owner picks on V301 / V302 + improvements (NOTED ONLY, nothing built)

## Picks (18 Dec 2026)
YES: 1, 3 (skeletons, "make sure it is appropriate": shape must match the real page, short, never longer than the real load), 4, 5, 6, 9, 10, 19, 20 (do not copy LobbyMind's orange / light / bordered look), 21, 23, 35, 37, 38, 40, 41, 43 (stage pills: colours DARKER).
NO: 2 (keep animating shadows/glow as now; do not replace with a fade layer).
Same idea as a yes (covered): 21 = 3, 47 = 9 (menu), 48 = 10 (drawer), 36 = 8 not picked.
UNANSWERED: 7, 8, 11-18, 22, 24-34, 36, 39, 42, 44-46, 47/48 (as separate items), 49, 50.

## Build plan from the picks (not started)
- Tokens: `--ease` cubic-bezier(.22,1,.36,1); 0.12 / 0.18 / 0.24 s (#1), shared sheet, atoms first.
- Skeletons (#3, #21, #35): Deals, Tickets, Reports, Analytics; same row shapes, slow soft shimmer, only shown when data takes > 150 ms; list = skeleton, button = tiny spinner.
- Tiny entrances (#4), draw-on charts once (#5, #41), number nudge (#6, #40), card hover rise 1 px (#37), popup open fade + 4 px rise 0.24 s / close 0.15 s (#38).
- Menu: collapsed icon rail, opens over the page on hover without pushing it (#9, #23 sub-links for Reports / Settings).
- Deal record drawer: tabs Overview / Entries / Links / Activity, 4 summary tiles, sticky action bar (#10). Deal name + HubSpot link only, no contact data.
- Speed-budget test (#19).
- Stage pills darker (#43): lower brightness of the stage colours in pills only; check 4.5:1 text contrast.
- Everything phone + PC, never fire under Reduce Motion rules she set (asteroid work stays), Fridays untouched.

## New suggestions (51-70)
51. Skeleton only after 150 ms: fast loads show nothing, so no flicker.
52. Stagger entrances 30 ms per row, max 8 rows, then all at once.
53. Drawer opens from the right on PC, from the bottom on phone, swipe down closes (links #10 to #16).
54. Drawer remembers last tab per deal type.
55. Drawer sticky bar: main action right (Add entry), "..." left (merge, move stage, delete with undo).
56. Next / previous deal arrows in the drawer (and J / K keys).
57. Stage pill in drawer is a button that opens the stage list; change is instant with Undo toast.
58. Four summary tiles: Stage, Days in stage, Entries, Last activity.
59. Sub-link column (#23) also in Settings: groups become links, search box at top ("/").
60. Menu flyout: 120 ms hover delay so it does not open by accident; Esc closes.
61. Menu rail keeps a small dot for sections with something waiting (no numbers).
62. Draw-on charts: bars grow 0.24 s staggered 20 ms; hour chart goal line draws first.
63. Number nudge only when the value really changed, never on first paint.
64. Shimmer is one shared gradient layer (cheap), paused when tab hidden.
65. Dark pill colours: one darker tone per stage, border none, glow only on hover.
66. Pills show a word + small dot so colour is not the only signal.
67. Page-level "last updated" small text in Reports and Analytics.
68. Smooth tab-to-tab fade in Deals stages (0.18 s), keep scroll position per stage.
69. Perf budget test also checks idle CPU on Day End (moon, asteroid) so animation work never lags it.
70. Speed budget numbers recorded in a file so a slow release is caught early.

## Status
Noted only. Nothing built, deployed or tested. No LobbyMind page was changed.
