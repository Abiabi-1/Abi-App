# R285 - Asteroid and moonlets on the desktop (PLAN, nothing built yet)

Owner request, 16 Dec 2026. Desktop (PC) only; the phone build (R269-R284) stays as it is.
Rule: only add. Nothing outside the moon box changes.

## Status

**Final decisions (owner, last answers) - these override anything older below**
- Slingshot on the computer: click and HOLD (double-click arming dropped). Drag + release = flick. Click = entries card. Hover on a moonlet = its hour.
- Ctrl alone (pressed and released, no other key/click) sends every body home. No Escape, no double-click on the moon.
- Wall: a hard hit cracks, a second hard hit (or one at 1.6x the hard threshold) breaks it; the breaking hit carries the body through at 0.7x speed. Crack and opening close after 10 s.
- Outside: Quick Add panel is a wall (crack, then break in); asteroid untouched 7 s becomes a meteor and hits the moon; moonlets fly home after 7 s. Boxes being typed in are solid; one hard hit breaks them visually only, typing and text are never affected.
- Outside bodies are tied to the page scroll; the top, bottom and sides of the visible Day End area bounce (scroll speed adds to the kick). Layer is clipped to the Day End frame.
- Settings > Rocket: switch "Desktop asteroid and moonlets", ON by default (`dka` in `hub_r126_cfg`).
- Copy text bolder: font-weight 600 (was 400) in the copied HTML, `hub/script-112-r214-plaincopy.js`; weight only, no size, Sora stack kept. This is how I read "copy text bolder" (text the copy buttons paste). To revert: set it back to 400 on line 30.

**Done and tested (fake cloud, headless Chrome, 1366x800)**
- `r285.test` 38 checks all ok (orbit, drag, flick, hold-slingshot, soft/hard/second/much-harder wall hits, spill-out, 7 s return, 10 s close, moonlet throw-out and home, hover label, Quick Add wall and break-in, typed box solid + break with text kept, scroll anchoring, top bounce, wheel, Ctrl, sleeping/waking, Settings switch, no page errors).
- Lag: `r285perf.test` at 4x CPU slowdown: script time idle ON about 10% vs OFF about 5%; no long task over 400 ms; scrolled away not worse than OFF + 3; Dashboard unaffected; no page errors. Geometry is measured fully only every 400 ms (120 ms while bodies fly) and shifted by the scroll in between; the loop sleeps when the moon box is off screen.
- Phone unchanged: r191, r269, r270, r272, r273, r282, r283, r284, r211, r258 pass. The old "desktop has nothing of it" checks in r269/r270/r272/r273 now switch the new setting off first (desktop has it on by default now). r214, r216, r123 (copy) pass.
- Some phone tests failed once when run right after heavy tests (load timing) and passed alone.

**Not done / not verified**
- NOT tested with a real PC mouse or trackpad, real Windows Chrome, other browsers, or browser zoom other than 100%. Hit thresholds, crack look and sounds are set by reasoning, may need feel tuning.
- Not tested against the real cloud. Not tested on the live site yet (to try after deploy).
- Lag was measured headless with software rendering; real-PC smoothness is unconfirmed. "Check lags and freezes for everything" = idle, throw, scroll and Dashboard in the perf test only; I did not profile every section.

## 1. Where it lives
- The moon box in Day End (`#countdownWrap`, the 196 px moon card inside the Day End frame) is the play area.
- Asteroid, moonlets, effects and the entries pill orbit the moon inside that box. Nothing else on the page changes.
- Same bodies as the phone: round rolling meteor with fire tail and tier badge (T0-T8 from `__r258.ghCount()`), one moonlet per goal hour with the big moon's texture patch, gold when well above goal or on a perfect day, slow purple blink on a ticket hour, trails at T3+, lane swaps, alignment chord, elastic return, chipping, sounds. Body size = phone size.
- Orbit = the tilted ellipse the desktop engine already has (`orb()` in `fDay/script-34-r258-orbit.js`).
- The thin goal rings (`#r259Rg`) STAY; moonlets are added next to them.
- Everything behind a desktop check (not `PH()`), so the phone path is untouched.

## 2. Mouse interactions (replace touch)
- Drag with the left button moves a body (elastic). Release = flick in the release direction.
- Hold still 320 ms (drift <= 30 px) or double-click = arms the slingshot (clink + ring). Pull back and release to fire.
- Plain click on the asteroid opens the entries card. Hover on a moonlet shows its hour.
- Hit tiers as on the phone: soft = bounce, medium = small impact, hard (asteroid only) = fireball, thresholds scaled by tier (`HT/MT`).
- Whole-screen effects (flash, wobble) become a glow on the moon box.

## 3. The box edge is a wall that cracks
- Soft hit: bounce, spark, clink.
- Hard hit (flick or slingshot to the edge): the edge CRACKS at that spot.
- A second hard hit while the crack is alive, or one at 1.6 x the hard threshold, BREAKS it: the asteroid spills out. The crack/opening is anchored to the box, in box coordinates.
- The crack heals after 10 s (owner's pick).
- While the opening is open the asteroid can also throw MOONLETS out through it (owner).

### How it looks (proposal)
- Crack: a jagged hairline in the palette colour grows from the impact point along the box edge in ~250 ms, with 2-3 short branches, a soft glow and a few sparks. The edge near it flickers once. It stays faint and slowly dims over the 10 s.
- Break: the wall around the impact (~60 px of the edge) splits into 5-7 shards that fly outward and fade; the two broken ends stay lit like hot glass. A low crunch plus a ring pulse. The opening is a visible gap in the box edge.
- Closing: in the last 2 s the gap edges blink faster as a warning. At 10 s both broken ends grow back toward each other like frost in ~600 ms, a soft chime, a small ring pulse, and the old crack line fades. A body that is inside the gap at that moment is pushed to the nearer side, so nothing is trapped.

## 4. Outside the box
- A body that spilled out flies over the page in the hub layer (the frame clips anything drawn inside it).
- It bounces off the Quick Add panel "wall".
- To get into Quick Add it must break in, using the same crack, break, 10 s close rules.
- Boxes being typed in become solid walls for it. One hard hit breaks such a box (owner) and the body passes through and can go further. The break is ONLY visual (shatter effect, glow): no text is lost or changed and the box can still be typed into at all times (owner). The box looks whole again after 10 s.
- The asteroid keeps drifting: small energy loss per bounce, so it ends as a slow drift; a click grabs it again.
- Idle return (owner): if a body outside is not touched for 7 s, it turns into a meteor and flies back and hits the moon by itself. That is also the only way it returns, besides the player crashing it into the moon.
- A new day resets everything.

## 5. Lag
- Leaving the box is not the cost; a big canvas is. The hub overlay canvas exists only while a body is outside, draws only while something moves, and is removed when everything is back. Idle cost stays as today. Measured with a 4x CPU slowdown before it ships.

## 6. Scrolling and leakage (proposal)
The moon box scrolls with the Day End page; Quick Add is a side panel fixed to the screen. So two kinds of wall exist at once.

- Outside bodies are anchored to the PAGE, not the screen: they scroll with the page as you scroll. Their position is stored in page coordinates; each frame it is drawn at page position minus the scroll offset. The box wall and its openings are in page coordinates; the Quick Add wall is fixed to the screen and is converted into page coordinates each frame.
- No leakage: the overlay is clipped to the Day End frame rectangle, so nothing is ever drawn over the top bar, the side menu or the Quick Add panel.
- Owner decision: the top edge of the visible Day End area is a wall. When you scroll down, an outside body is carried up with the page, hits the top edge and bounces back down (the scroll speed adds to the kick). So an outside body never leaves the screen.
- Proposed: the bottom edge and the left/right edges of the visible area are walls too (bounce back up / sideways), so the body is always visible. A body is only paused when the whole Day End section is hidden.
- Its 7 s idle timer keeps running; if it fires while the moon is off screen, the body flies home silently (fades, reappears orbiting) instead of a meteor show.
- Switching to another section hides the overlay; the bodies come back with the section, or go home if the section was away more than 7 s.
- Mouse wheel and clicks pass through the overlay to the page, except exactly on a body. The wheel over a body is forwarded to the page so scrolling never sticks.
- Optional (not planned unless you want it): scrolling fast gives a bodies outside a small lag/inertia, as if they float.
- Resize or Quick Add opening/closing moves the walls; bodies keep their page position, and any body now inside a wall is pushed to the open side.

## 7. Owner answers (final)
1. Moonlets thrown outside return like the asteroid (7 s untouched, they fly home). Yes.
2. Typed boxes: break is visual only; typing always works; the meteor may go further. Yes.
3. Bodies scroll with the page; they can hit the top while scrolling and bounce down. Yes.

## 8. More suggestions to implement it fully (proposals, defaults in brackets)
1. Build order, each step tested before the next: (a) shared body/physics code made usable in the frame, (b) bodies orbiting inside the box, (c) mouse drag/flick/slingshot, (d) edge crack, break, close, (e) the outside layer, (f) scroll anchoring and top/bottom bounce, (g) Quick Add wall and break-in, (h) typed-box walls. One deploy at the end, status filled honestly. 
2. Settings switch "Desktop asteroid" in the Rocket card [on by default]. A normal switch is fine; Reduce Motion does NOT turn anything off (owner rule).
3. Escape key or double-click on the moon sends every body home at once [yes], so nothing can ever get lost.
4. Cursor: open hand on a body, closed hand while dragging, crosshair while the slingshot is armed [yes].
5. Pointer events (not mouse-only), pointer capture while dragging, release on window blur, no text selection during a drag, so touch-screen laptops and pens work too [yes].
6. Overlay `#r285Lay` sits above the frames and below pickers, pop-ups and the palette; it takes pointer events only exactly on a body, never blocks a button [yes].
7. Performance guards: 30 fps when only one body moves, 60 only during throws; particle cap; stop when the tab is hidden; if one frame costs more than a budget, effects thin out automatically (the bodies themselves never switch off) [yes].
8. Sound only after the first click/keypress (browser rule), volume capped, same sound set as the phone plus crunch (break) and chime (close).
9. Walls come from live element rectangles each frame (box, Quick Add panel, typed box), so docked menu, half-screen Quick Add, browser zoom, window resize and a new day all work without extra rules [yes].
10. Nothing new is stored except what already exists (tier from today's hours, the once-a-day perfect-day key). Bodies reset on reload; no contact data, nothing synced.
11. Test hooks: `window.__r285` {state, bodies, crack, break} for the new test, like `__r258` [yes].
12. Honest limits to state in the Status: not tested on a real PC mouse or trackpad, not tested with browser zoom other than 100 %, hit thresholds may need tuning by feel.

## 9. Open questions (defaults in brackets)
1. Bottom and side edges bounce too (section 6) [yes].
2. Settings switch and Escape/double-click "all home" (section 8, 2 and 3) [yes].
3. Anything else you want that is not in this file?

## 10. Tests (planned)
- New `r285` test in a desktop window with real mouse events: orbit, drag/flick, slingshot, crack then break, moonlet throw-out, 10 s close, bounce off Quick Add, break in, typed box break (text kept), 7 s idle return, scroll anchoring, clipping, no page errors, idle canvas removed.
- Re-run `r273`, `r282`, `r283`, `r284`, `r191` to prove the phone is unchanged.
- Not tested on a real PC mouse or trackpad.
