# R441: The World Within always shows its own tiers

## Reported
The new day tiers did not load; the old shared ones (ring, small copy, crown, gold) were shown.

## Cause
- The guard "this phone is too slow for 3D" switched 3D off after 8 seconds at the worst speed rating. That rating needs at least 10 seconds of perfect frames to improve, so about 4 seconds of stutter (normal while the app opens) switched 3D off until the next start.
- With 3D off, the look fell back to the shared tiers. In the shop this gave the new planet with the old tiers.
- The tests bypassed this guard, so they did not show it.

## Fix
1. 3D rests only after 8 seconds of stutter in a row, and is tried again after 30 seconds (then 60, 120 ... up to 8 minutes).
2. A look with its own tiers keeps them on every phone. Without 3D (no graphics chip, lighter mode, a shader error, or resting) the finished picture of the new look is shown and all eight tiers are drawn over it in a lighter form. The aurora tail is the same.

## Status
- Built and published. Files: `script-255`, `script-263`, `script-153`, `script-273`.
- Tested (`r441`, simulated phone): a stutter keeps 3D on, long stutter rests it, it comes back; without 3D and in lighter mode every tier adds something visible. The first test failed on the previous version, as reported.
- Looked at still pictures of all tiers without 3D, and the real app at tier 8 without 3D.
- Without 3D the planet does not roll and the tiers are simpler than in 3D.
- Not confirmed on the reporter's own device; not tested on a real iPhone or PC.
