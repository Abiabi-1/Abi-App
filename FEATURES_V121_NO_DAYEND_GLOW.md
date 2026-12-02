# Round 121 – no cursor glow in the Day End section

Owner: no cursor glowing effect in the Day End section, only there.

## Change
- The Day End page no longer follows the cursor with a glow (R118 handler is not attached to it; its spotlight layers are switched off by class `r118-nospot`, set on the Day End page only).
- Everything else keeps the glow: Dashboard, Analytics, Deals, Won Deals, Settings, Achievements, etc. The glowing writing and edge glow on hover are not part of this request and stay.

## Status
- Done and tested (`r121.test`, PC + phone): Day End page marked no-spotlight, its box layer off, mouse move sets no glow position; other sections keep the glow; `r118.test` still OK.
- Only the cursor glow was removed; hover text glow / edge glow in Day End unchanged. Not tested on a real iPhone.
