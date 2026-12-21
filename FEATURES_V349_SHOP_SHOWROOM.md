# R349: Shop showroom + 20 new Common / Rare / Epic looks (spec: items 1-34 of her "Shop showroom" document)

## Plan (what is built, in this round)
- **Art library** `hub/script-144-r349-art.js` (`window.hubR349`): every new item is drawn procedurally on a canvas from one painter per item (asteroids `ast`, rockets `rk`, moonlets `mlt`, portals `gate`). The SAME painter is used for the shop card, the big showroom view and the in-app runtime, so they match.
- **Items** (stable ids, slot, rarity, prices by the existing convention: Common 200-260, Rare 700-900, Epic 2200-2400 points; they also join the daily-shop pool, so the seeded daily list differs from the one before this round):
  - Common: `sr_basalt` Basalt asteroid, `sr_froststone`, `sr_ironstone` (slot `ast`); `sr_dusttrail` Dust Trail, `sr_surveyor` Surveyor (slot `liv`, rockets); `sr_quiet` Quiet Orbit (slot `mlt`).
  - Rare: `sr_glacier` Glacier Core, `sr_emberforge`, `sr_verdant` (`ast`); `sr_comet` Comet Lance, `sr_twinflare` (`liv`); `sr_halo` Halo moonlet (`mlt`); `sr_tidal` Tidal portal (`gate`).
  - Epic: `sr_eclipse` Eclipse Citadel, `sr_storm` Stormheart, `sr_bloom` Astral Bloom (`ast`); `sr_cathedral` Night Cathedral, `sr_phantom` Phantom Orbit (`liv`); `sr_orrery` Orrery (`mlt`); `sr_horizon` Shattered Horizon (`gate`).
- **Showroom UI** `hub/script-145-r349-showroom.js` + `style-73`: starfield, large selected-item view (PC beside the grid, phone above), real-visual cards with rarity glow, rarity filters (silver / blue / purple), drag to turn, Compare (selected vs equipped), "Try it" reaction, View (existing safe 10 s live preview), equip transition per category, Collection markers, Daily atmosphere + refresh time, Epic assembly entrance.
- **Runtime** (equipped items really look and react like that): asteroid and moonlet overlay (`#r349Fx`, hidden original rock canvas), rocket hull / flame / trail hooks in `fDay/script-34` `drawRocket`, portal skin hook in `hub/script-120` `drawPortal`, reactions fed from `moonHit` (asteroid strike), rocket launch, portal traversal.

## Reactions (exactly what is implemented)
- Eclipse Citadel: arches speed up and flare purple when the asteroid hits the moon / on launch. Stormheart: extra energy arcs from the core to every fragment and a flash on impact. Astral Bloom: blades open wide, particles burst on impact. Night Cathedral: layered rings open from the engine on launch, geometric shapes fade behind it. Phantom Orbit: the trail disperses into stars. Orrery: rings re-align (spin quickly) on every launch and every hit. Shattered Horizon: fragments spread apart when an object crosses. Tidal: ripples spread from the crossing point.

## Status
**Files:** `hub/script-144-r349-art.js` (items + painters, `hubR349`), `hub/script-145-r349-showroom.js` (screen, `hubR349s`), `hub/script-146-r349-runtime.js` (in-app skins), `hub/style-73-r349-showroom.css`; hooks in `hub/script-115` (`moonHit`, `launch`), `hub/script-120` (`drawPortal`, `pulse`), `fDay/script-34` (`drawRocket`, `drawActs`), `fDay/script-29` (Add flight rocket). Tests `r349` (screen) and `r349rt` (in-app), both on PC and phone widths.

**Done and tested (fake cloud, headless Chrome, PC 1366 and phone 390 px):** items 1-4, 6-10 and the 20 looks (11-34): 20 items registered with stable ids; starfield; big view beside the grid (PC) / above the list (phone), no horizontal overflow; real-item cards for the new looks; every new item paints a non-empty big view; Compare never changes equipment; drag / arrow keys turn the item; Try effect; equip, ownership and equipment survive a reload; Collection and Daily keep working; all other tabs open without errors. In the app: asteroid and moonlet skins draw at the real positions (old rock hidden, counter kept), the 6 rocket skins paint in the Day End orbit engine, both portal skins draw on the portal canvas, impact / launch reactions keep painting, unequip brings the default look back. Existing tests r312 r312crates r336 r337 r312theme r312shopx r312skills2 r312portal r341 r343 r126 r258 r347 r348 r191 pass.

**Honest notes / not done / not verified:**
- Not tested on a real iPhone, a real Windows window or against the real cloud. Looks were checked in screenshots of the test run only; the motion has not been watched live.
- Cards show the real picture only for the 20 new looks. Older looks keep their old card picture; their big view uses a plain fallback in the item colour (a rock, a rocket hull, a moonlet), not their former look.
- Rarity filters keep their existing colours (silver / blue / purple); only a restrained glow was added.
- Starfield is its own seeded sky (not a copy of the Day End moon box stars).
- The equip transition is a short picture in the big view after the equip happens (it never delays the equip and only plays if the item really is equipped). Per category: asteroid flies into place, rocket ignites and leaves, moonlet settles in, portal opens. Epic entrance (parts assemble over 1.5 s) covers Eclipse Citadel, Stormheart, Astral Bloom and Orrery; the rockets and the Shattered Horizon portal show no assembly.
- Rocket skins: the Add flight (small rocket) shows hull and flame only, no trail; the orbit show shows hull, flame and trail. Tier pods / arches stay on top of the skin.
- Moonlet skins are tiny (15 px), so Halo / Orrery rings are small in the app; they are drawn exactly like the showroom.
- Portal skins keep the opening, direction and physics. Traversal ripples / fragment spread use the existing pulse call; this was drawn but not separately asserted in a test.
- View (10 s live preview) uses the existing code; with the new items it shows the real skin because the runtime reads the previewed item. Not separately tested.
- Lean (crash-recovery) mode: showroom stars are static and the loop is slower; asteroid / moonlet skins stay on (owner rule: nothing there is switched off).
- Today's daily offers change because the new looks joined the pool.

