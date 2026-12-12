# R231 – Custom colour picker (any colour, any shade, any gradient)

## Request (owner, 13 Dec 2026)
Keep the 8 palettes. Add one more option where the user picks ANY colour with a colour picker – any shade, any gradient – and it must work in every section, on phone and PC, without bugs, lag or freezes. Test it.

## How the palettes work today (R21)
A palette = 5 colour tokens `--t0..--t4` (+ `--accent`, `--glow1/2`, `--btn1/2`, `--on-t`) written onto the hub and both frames (Day End, Won Deals), plus the three artwork images (filigree, glyph, moon) re-tinted on a canvas. Code in `hub/script-31-palette.js`; the UI is the Colours button (PC), the Colour pop-up (phone, `script-24-nav.js`) and Settings > Look (`script-94-r117.js`).

## What I will build
1. **Custom option** next to the 8 palettes, in all three places (PC pop-up, phone pop-up, Settings > Look). Tapping it opens the picker. The 8 palettes and `hubPalette.list()` stay as they are.
2. **Picker** (new `hub/script-113-r231-custom-colour.js` + `hub/style-63-r231-custom.css`), a black glow box like the other boxes:
   - colour field (saturation / brightness) + hue bar + hex box – every colour of the colour wheel, every shade;
   - **Gradient**: switch on "Second colour" and choose a second colour the same way; buttons, glows and rings then run from the main to the second colour. Off = one colour with its own shades;
   - preview bar, last 8 colours used, Reset (back to Blood red), Done;
   - works with finger and mouse, keyboard (hex box, Esc closes), no overflow at 320 px wide.
3. **Token maker** (`customTokens` in script-31): from the main colour (and the optional second colour) it builds `t0..t4` with the same light/dark relations as the default palette, picks readable text colour `--on-t` (dark text on light colours), and **lifts colours that would be invisible on the black base** (near-black picks get a minimum brightness; the preview shows the colour that is really used). A grey pick gives grey, a white pick gives white.
4. **Artwork tint** follows the hue / saturation / brightness of the main colour (cached per rounded value).
5. **Speed**: while dragging only the CSS colours are updated (at most one update per frame; frames and moons are told once per update); the artwork re-tint runs once, 350 ms after the finger stops. Saved colour is restored on start (key `hub_palette_custom`, local to the device like `hub_palette`, never synced, never in snapshots).
6. **Every section**: a scan test applies many colours (white, near-black, grey, pure primary colours, yellow, two-colour gradients) and in every section of the hub and both frames looks for elements still painted in the default red; leftovers that are not meant to be red (Lost/Overdue/error rose, R122) are listed, the rest are fixed in CSS/JS with the tokens.

## Not in scope
Light mode (never), changing the 8 palettes, syncing the custom colour between devices.

## Test plan
`tests/node/r231.test.cjs`: picker opens from PC pop-up, phone pop-up, Settings > Look; hex, field and hue bar change `--t1-rgb`; gradient changes `--t3-rgb`; saved/restored after reload; Reset; 24 colours × 7 sections (PC + phone) no page errors / overflow / unreadable text; leftover-red scan; lag: long-task budget at 4x CPU slowdown while dragging, tint time, memory of the tint cache.

## Status
- **Done and tested** (`tests/node/r231.test.cjs`, `r231scan.test.cjs`, `r231lag.test.cjs`: FAILS 0 each):
  - Custom option in the PC Colours pop-up, the phone Colour pop-up and Settings > Look; picker with colour field, hue bar, hex box, second colour (gradient), Remove, last 8 colours, Back to Blood red, Done / Esc / tap outside.
  - Colour is saved (`hub_palette_custom`) and restored after reload; `data-pal=custom` on hub and both frames.
  - 16 colours (white, near-black, grey, pure green/blue/cyan/yellow/orange/violet, pastel, navy, 4 gradients) x 6 sections x PC and phone: no page errors, no overflow, tokens set; no default-red paint left anywhere (also Lost, Tickets, CRM, Deals, HR, Settings).
  - Near-black picks are lifted to a visible grey; light picks get dark text (`--on-t`).
- **Lag**: whole-app repaint costs ~150 ms (about 600 ms at 4x CPU slowdown), so while dragging the app repaints at most every 3x the measured cost (min 200 ms) and the artwork re-tints once, after the finger stops. At 4x CPU: longest task 496 ms (PC) / 148 ms (phone), 240 drag moves in 22 s / 19 s; the first version without pacing took 355 s, so it was changed. Heap stays ~18 MB after 40 quick changes.
- **Also fixed**: the phone menu's Colour button had been missing since R205 (a comment swallowed the code that builds it, `palRow` in `script-24-nav.js`).
- **Not done / not tested**: not tested on a real iPhone or Android (touch drag tested only as mouse/pointer in Chromium); the custom colour is per device (not synced), like the other palettes; the artwork tint (moon, filigree) follows only the main colour's hue, not the second colour; one light colour pick (pastel) gives a light-looking app because the app follows the colour you choose.
- Old tests: `r169pal` (8 palettes) FAILS 0; `r117` has one old failure (phone bottom bar 74 px) that is identical on the previous build.
