# R378: lean-mode icon check (item 275)

## What
Test `r378` paints all 122 asteroid / rocket / moonlet / portal looks twice (normal and lean mode, same moment) and compares them: the visible shape must stay within 30 % and the average colour within 45 (of 255). No code change was needed: every icon passes.

## Status
- Done and tested: 122 of 122 icons pass, none blank.
- Not tested: real iPhone in lean mode, motion and particles in lean mode (only the still shape and colour were compared), item art outlines against palettes (273), items 210 / 215 / 243 / 280.
