# Round 96 – the "duck face" is gone from the red leaf pattern

Request (owner, 30 Nov 2026, photo of the Quick Add panel): the repeating pattern shows face-like shapes (two eyes and a mouth). Keep the red leaf pattern as it is, only remove the faces, everywhere.

## What changes (dark only; phone and PC; hub and both pages)
- Cause: the pattern image has one symmetric motif per tile whose middle looks like a face. That middle is painted out and replaced with leaves taken from the same image. Same red, same brightness, same size; only the tile picture changes.
- Everything that uses the shared leaf surface gets it (Quick Add panel, Day End cards, Dashboard / Today boxes, panels, pop-ups), because they all use the one shared tile.
- The earlier tries this round (grey flourish, corner ornaments, darker overlay, dark clouds) are dropped; brightness is back to the original.

## Not done
- Embossed red icons from the reference pictures.

## Status
Done 30 Nov 2026: `hub/style-30-r96.css` now only overrides the tile image `--fil` (face painted out, leaves from the same image put in; the 3x3 tiling was checked by eye before use). Injected into both pages by `script-84-r93.js`. Checked by screenshot (Quick Add panel, PC). Tests r85, r86, r88, r91 (passed alone, timed out once under load), r92, r93 pass. Not checked: phone, real iPhone, every surface; the pattern is still a repeating damask of leaves (no faces), not a one-off artwork.
