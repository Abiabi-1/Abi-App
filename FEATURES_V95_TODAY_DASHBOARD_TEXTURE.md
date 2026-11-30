# Round 95 – Today and Dashboard boxes get the black damask design

Request: the newer boxes on Today and Dashboard do not have the design of the older ones. Use the black ornate background with the red design (reference photo), borderless like the nav bar, seamless, same colours.

## What changes (dark only; phone and PC)
- Today page: hero card, target rings block, achievements, the metric tiles (Today vs yesterday, High scores, Averages), reminder box get the same black filigree surface as the older Dashboard cards (`--texbg` / `--texbg2`), with no border and the soft red glow edge.
- Dashboard (Overview): This week card and its tiles, What's next card and its row, "Needs attention" tiles, "Your day" tiles: same surface, no outlines.
- Inner tiles sit on the outer card without lines (the texture runs through, only a faint red glow separates them) so it reads as one surface.
- Settings Overview cards and the compare / achievements cards in Analytics use the same atom.
- Same colours as now; nothing else moves. The filigree is the one the app already uses; the red embossed look stays in the icons / headings that already have it.

## Not done
- Re-drawing the red embossed icons from the reference photo (no source art in the app); the photo cannot be used as a texture file.

## Status
Built 30 Nov 2026: `hub/style-29-r95.css` (hub only, included in the template). Checked by screenshot, PC and phone (Today and Dashboard Overview): the black filigree now shows on the hero, targets, This week, What's next, Needs attention and Your day boxes; tiles borderless with a soft red glow. A scan of the Dashboard found only three outlined parts, all fixed (Needs attention tiles, Your day tiles, card buttons). Tests r83, r85, r86, r88, r91, r93 pass.
Not done / not checked: the red embossed icon art from the reference photo is not recreated (no source art); the photo is not used as a texture. "Seamless" = borderless boxes on one filigree surface; the page background behind the boxes stays plain black (the filigree is not run across the whole page). Analytics and Settings Overview cards use the same rule but were not each opened. Not tested on a real iPhone.
