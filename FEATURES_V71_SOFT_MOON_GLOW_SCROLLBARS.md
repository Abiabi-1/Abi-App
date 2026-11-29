# Round 71 – Scroll bars as a faint, soft glow (like the active tab)

Request (29 Nov 2026): *"I want the bar to be less bright and like a faint glow like the moon's glow. And I don't want it to look so thin. So make it fit properly. I want a transparent glow. Like how when you select Day End Report from the top navigation bar, it glows. I want it to be that faint without a rigid shape."*

## What changed (replaces the Round 70 look; the sign-in fix of Round 70 stays)
- **No shape:** the bar is no longer a solid or striped stick. It is a soft glow, brightest in the middle and fading to nothing on every side, with no hard edge. It is built the same way as the glow behind the active tab in the top bar (a soft oval of light).
- **Fainter:** the middle of the glow is about 60 % strength (before: about 85 %), and it fades to 0 at the edges.
- **Not thin:** the bar area is **14 px** wide (before: 11 px, and 8 px in Round 69). The glow fills it, and the shortest it can get is 44 px, so it is easy to see and to grab.
- **Colour:** still the theme's **secondary colour**, so it follows the palette. In the default red palette the secondary colour is the darker red, so the glow is deep and faint. If you would rather have the brighter main colour (the one the active tab uses), say so; it is a one-word change.
- **Hover and drag:** the glow gets a little stronger, so you can tell it is active.
- Same in the top bar pages, the Day End Report and Won Deals, vertical and horizontal, dark and light themes. Firefox can't draw a glow, so it gets a thin bar in the same faint colour.
- On the phone the system draws its own scroll indicator (not changeable by a page), as in Round 70.

## Status
**Done, merged into `main` and pushed.** Checked on a rendered screenshot in Chromium (soft red glow, no edge, vertical and horizontal); the page opens with no errors. Not checked by eye in every palette or the light theme, and not on a real iPhone. The change is style only, so the sync and sign-in tests were not repeated.
