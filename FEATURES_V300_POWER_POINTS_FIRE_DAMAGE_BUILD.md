# R300 – BUILD: clash fix, power per hour, points, Elite / Legend hours, asteroid fire, section damage, stacking moonlets and rocket, milestone and weekly cards

Owner confirmed (V299): 4 (rules explained), 72 (power per HOUR), 73, 74, 75, 76, 77, 78, 79 (points, her scoring), 80, 81 (not in the Day End export), 82. Everything that still needs a talk waits until this update is live (list at the end).

## 1. Clash fix (V297 1, 2, rule table 4)
- Moonlets and the asteroid on their orbits no longer spark, clink or kick each other. Passing = a soft wobble only. Only a body YOU threw can crash into the moon; a body that was pushed by a crash passes through everything (R295 rule stays).
- The "rule table" (what may touch what) is the explanation in V299 section 2; in the code it is the existing checks (`cd`, `hardAt`, `collide`, `moonlets()`), now with the near-miss kick removed. Not a new visible list.

## 2. Power per hour (72, 73)
- Power = entries in the CURRENT clock hour (tickets once), max 20. 10 = Power Level 1, 20 = MAX (equals an Elite hour).
- The crash into the moon stays as it is and each entry makes it stronger: bigger fireball and ring, more debris (up to +20 pieces), 10+ = second shock ring, crater glows for 30 s and the moon shakes once; 20 = MAX: glowing fracture lines across the moon, a ring across the whole box, strong shake, brief flash, long rumble.
- API `window.__r300.power()` (Day End frame).

## 3. Points (79, her scoring)
- Task 1. WhatsApp 1. Calls 4. Other 0. Ticket: under 30 min = 10, 30 to 89 min = 15 (also tickets with no timer), 90 min or more = 20, 2 hours or more = 25. A ticket counts once, in the hour where it started.
- Day bonus: 50 entries = +50, 100 entries = +150 (both when 100 is reached, 200 in total).
- Elite hour (20+ entries or 2+ tickets) = points of that hour x2. Legend hour (30+ entries or 3+ tickets) = x3.
- Entries before 19 Dec 2026 count 10 % of their points (once, as one block); from 19 Dec 2026 the normal rate.
- Days off earn like any day (not decided yet, see later list).
- Shown on the moon counter card (hover / tap): Today, Total and the current power. Also in Settings > Rocket card.

## 4. Elite / Legend hours (V297 18-27, fixed thresholds)
- `__r300.level(hk)` = 0 / 1 elite / 2 legend. The moonlet of an elite hour gets a bright gold double ring, a legend hour gets a white-gold crown glow (CSS `r300e` / `r300l`). Stronger rocket / asteroid ladders (E1-E4, L1-L3) are NOT built in this round.

## 5. Asteroid fire (75)
- Four layers behind the rock by tier: additive heat glow, flame tongues that lean away from travel, pooled embers, heat colour ramp (ember red, orange, yellow, white, palette, blue-white, gold). Heat grows with the tier and with the hour's power. Cached per frame, particle cap by tier, nothing drawn when hidden.

## 6. Section damage (76) and break through (77), computer only
- Each hard crash on the moon adds damage to the Day End cards (moon card and hour chart), stacked per tier and kept for the day (new day = repaired): T1 hairline crack + scorch, T2 chipped corner, T3 burn mark, T4 dent, T5 fracture web, T6 glowing pulsing fissure, T7 a chunk breaks off and falls, T8 weakened (thick gold seams).
- 50 entries today: the next crash opens a hatch light on the hour chart card (latch thud). 100 entries: portal (starfield disc, gold seams).
- NOT built: the asteroid physically travelling into the next section. The asteroid still never leaves the moon box.

## 7. Stacking upgrades (74, 78)
- Moonlets: tier classes `r300t1` to `r300t8` stack on the moonlets (glow, trail, rim, ring, second colour, aura, dust crown, gold shell) using today's tier.
- Rocket per-tier livery (white-hot core, shock diamonds, plasma flame, vapour trail, gold, contrail, glyphs): NOT built in this round; the rocket got only the R295 halo.

## 8. Cards (80, 81)
- Milestone card (50 / 100 entries) saved as counts only; weekly moon card made from the week's hours (counts only). Listed in Settings > Rocket card ("Moon cards"). Reports / Analytics / Achievements placement, image export and the "View card" button are not built. Never in the Day End export.

## Later list (talk after this is live)
Shop, prices and where it lives; days off earning; section break-through travel; E1-E4 / L1-L3 ladders; formation moonlets and size by entries; birth ceremony, wave on new entry, farewell; moon shelf; comet tail; Elite rocket ladders; replay; desktop app (Electron); phone vibration patterns / tilt; unanswered V297 15, 50-53, 56.

## Status
Built and deployed (R300): clash fix, power per hour (crash effects, fracture lines at 20, extra debris), points (rule table in section 3, counter card + Settings > Rocket), Elite / Legend levels (points multiplier + moonlet look), asteroid fire, section damage + hatch + portal visuals, stacking moonlet tier looks, milestone and weekly moon cards (counts only, listed in Settings > Rocket).
Tested (headless Chromium, fake cloud, 1366x800): new test `r300` ALL OK (points rules, levels, power, damage, hatch, fractures, moonlet classes, no page errors); `r293` ALL OK; `r295` ALL OK; `r285` ok (one flaky 'held body follows the mouse' failed once, passed on rerun, also passes on the old build).
Not built: rocket livery per tier, asteroid travelling into the next section, E1-E4 / L1-L3 ladders, Reports / Analytics / Achievements placement of cards, image export of cards, weekly card "View card" button, replay.
Not tested: real iPhone, real PC mouse, real cloud, sounds (never heard). Fire look checked on one screenshot only. Points use the browser's own saved days; ticket minutes come from the ticket timer (tickets without a timer = 15). Days off earn like any day (to talk about).

Perf: `r285perf` showed 'scrolled away' 3 points slower on the first R300 build; fixed with a 1.5 s cache of the day's points data; now ok. 'No long task above 400 ms' fails on old and new builds (noisy). Live-site check in Chrome and the LobbyMind walk-through could NOT be done: Claude in Chrome was not reachable (computer asleep, Chrome closed or the extension signed out).
