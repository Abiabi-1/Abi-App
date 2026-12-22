# R377: shared sound limiter (item 244)

## What
Item sounds (`hub/script-152`, `script-155`, `script-167`) each made their own audio context and went straight to the speakers, so several at once added up harshly. New `hub/script-174-r376-sound-master.js` (`hubR376s`, id `hubR376t`): any sound connected directly to the speakers in the hub goes through one shared chain per audio context (gain 0.5, soft compressor, soft clip to 0.98). Sounds that already pass a compressor (the orbit engine in the Day End page) are untouched. Recognisable cues stay: a single sound ends at about the same level as before (0.61 vs 0.6 in the test).

## Status
- Done and tested (`r377`): module loads, one sound keeps its level, 12 loud sounds together peak at 0.98 (without it they clip), compressor-to-speaker connections still work. Regressions `r356`, `r376` pass.
- Not tested: real speakers, any sound heard by a person, the Day End page's own sounds (separate page, not changed), real device.
- Not done in the brief: 210, 215, 243, 273 for item art outlines, 275, 280.
