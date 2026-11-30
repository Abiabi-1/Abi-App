# Round 96 – the same red filigree, calmer (no "duck faces")

Request: keep the colours exactly as they are; only adjust the design a bit. The pattern looked like faces in big empty areas (Quick Add panel). Do not make it look very different.

## What changes (dark only; phone and PC; hub and both pages)
- The filigree surface keeps its red colour and its pattern, but sits under a darker overlay, so only a faint trace shows. Big empty boxes no longer show repeating faces.
- Applies to every surface that uses the shared filigree (Quick Add panel, Day End cards, Dashboard / Today boxes, panels, pop-ups).
- Nothing else changes. The new grey flourish and embossed icons tried first were dropped: too different.

## Not done
- The embossed red icons from the reference photos (no source art; would change the look a lot).

## Status
Done 30 Nov 2026: `hub/style-30-r96.css` (token override), injected into both pages by `script-84-r93.js`. Checked by screenshot (Quick Add panel, PC): same red filigree, much fainter, no strong faces. Tests r85, r86, r88, r91, r92, r93, check pass. Not checked: phone screenshot, a real iPhone, every surface one by one. If it is still too visible, the overlay can go darker; if too plain, lighter.
