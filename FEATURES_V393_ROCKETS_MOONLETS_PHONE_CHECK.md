# R393 - Item quality brief: rockets, moonlets and phone layout in the real app (items 210 / 215 / 280)

Owner request, 22 Dec 2026: "Continues". Plan: look at the remaining Legendary / Mythic rockets in flight, the moonlets in orbit and the shop at phone width; fix what does not match. No code change was needed.

## What was checked (PC, headless Chrome, build of R392, screenshots reviewed)
- Rockets at stage 3 in a real flight: Violet livery, Phoenix, Starbreaker, Ember Phoenix, Sovereign, Weaver, Eclipse Vessel. Each shows its own hull and parts above the moon. OK.
- Moonlets at stage 3 in orbit: Seed, Clockwork, Observatory, Halo, Garden, Crown. Each is present and shows its own art. OK (small on screen, looked at as stills).
- Odd frame: on the first launch after the page opens, a black disc with orange rings covers the moon. The default rocket does the same, so it is the existing orbit show, not an item problem. Not changed.
- Phone width 390 px: shop, Legendary / Mythic showroom card, stage buttons and stage progress fit with no sideways overflow. The tab row and the spotlight strip scroll sideways on purpose.

## Status
**Done:** the checks above. No defects found, so no code, no new test, no deploy of code. Only docs (this file, `FEATURE_LIST.md`, `CLAUDE.md`) are added.

**Not done / not verified:** items 243 / 244 (looks and sounds active together), rest of 273 (colour contrast of item art), live motion (stills only), moonlet detail at real size, a real iPhone, a PC mouse, the Windows app, the real cloud, sounds never heard.
