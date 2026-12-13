# R247 - Day End moon pulse carries both colours

## What
The pulsing light of the Day End moon was a one-colour drop-shadow (`r93Moon`, first colour only). It is replaced by a slow pulse (4.2 s) of the moon canvas itself (`r247Moon`: brightness, saturation and a 7 % breathe), so the glow pulses with both colours and their gradient baked into its pixels. Rule in `hub/style-64-r233-borderless.css`; only while the shift is live, as before.

## Status
- Done and tested: animation active on the live shift card (checked with red/blue screenshots at three moments); `r239`, `r232`, `r191` pass.
- Note: the whole moon (disc and glow) breathes slightly, not only the glow.
- Not tested on a real iPhone, other colour pairs, or the live site.
