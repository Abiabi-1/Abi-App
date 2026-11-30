# Round 96 – the same red filigree, no repeating-tile look

Request (owner, 30 Nov 2026): keep the pattern and colours as they were (the darker overlay made it too dark); only make the design stop looking like a repeating tile ("duck faces") and look good.

## What changes (dark only; phone and PC; hub and both pages)
- Brightness is back to the original (same overlay as before Round 96).
- Soft dark "clouds" are laid over every filigree surface (three overlapping, off-centre, different sizes). They hide the middle and leave irregular windows of pattern near the edges, so you no longer see a grid of the same motif in big empty areas.
- Applies to everything that uses the shared filigree (Quick Add panel, Day End cards, Dashboard / Today boxes, panels, pop-ups). No new artwork, no colour change.
- Dropped after trying: a grey flourish tile, corner ornaments cut from the reference artwork, a darker overlay.

## Not done
- Embossed red icons from the reference pictures.

## Status
Done 30 Nov 2026: `hub/style-30-r96.css` (token override: original overlay + three off-centre dark clouds), injected into both pages by `script-84-r93.js`. Checked by screenshot (Quick Add panel, PC): same red pattern at the original brightness, shown in irregular windows instead of a grid. Tests r85, r86, r88, r91, r92, r93 pass. Not checked: phone, real iPhone, every surface. Tell me if it should show more or less pattern (the clouds can be lighter or stronger).
