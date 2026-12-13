# R255 - Hour chart: goal bars pulse

A bar that reached the goal now glows as a whole: the fill gets slightly brighter and back (3.4 s, slow and soft) together with a small glow on the bar itself. No surrounding glow. Turned off when the system asks for reduced motion.

## Status
- Done: `fDay/style-21-r215-desktop.css` (R255 block).
- Tested: `r251` (checks the pulse animation is on goal bars), `r215`, `r191` pass; screenshot checked (one frame, so the pulse itself is verified by the animation check, not by watching it).
- Not tested: real iPhone (desktop only).
