# Round 97 – keyboard shortcuts you can change, no white pill, and every default-browser look on theme

Dark only. Phone (≤ 820 px) and PC. Hub and both pages. Atoms styled once (see `DESIGN_ATOMIC.md`).

## Fixes (owner)
- **White bordered pill around the previous section after switching.** Cause: the tab you used keeps keyboard focus and the browser draws its white focus outline on it. Now no browser focus outline is drawn anywhere (a soft red glow instead), and the section tabs are un-focused after a switch.
- **Shortcuts overlapping.** The old shortcut help list is replaced by one black-glass panel in the middle of the screen (backdrop, scrolls, never on top of other things). Every shortcut is listed once; keys that were used twice can no longer be assigned twice.

## Owner's answers (all yes)
1. **Shortcut panel, and you can change the keys.** `?` opens it. Click a key cap, press the new key (Backspace clears it, Esc cancels). A key already in use is refused with the name of what uses it. "Reset all" goes back to the defaults. Changeable: Search (`/`), Quick add (`n`), Today panel (`t`), this help (`?`), plus new ones you can assign: New task, Focus mode, Task calendar, Weekly report, Settings, Back up now, go to Day End / Dashboard / Analytics / Tasks / Deals / Lost / Tickets. Fixed and shown (so nothing overlaps): `G` then `D/H/A/T`, `1–6`, `Ctrl+K`, `Esc`, arrows / `Enter` / `x` / `e` in lists. Saved with your other settings (syncs).
2. Key hints on buttons: no white outline when tapped; glow.
3. Keyboard focus ring everywhere: soft red glow, never white or blue.
4. Switching sections fades the new one in (no flash).
5. The sliding pill and any leftover focus shape are cleared on every section change.
6. Hover on top-bar tabs: faint edgeless glow.
7. Tooltips (the small hover labels) on PC: black glass with a soft glow, no border (replaces the browser's grey label).
8. "Update now", notice bars (backup due …), offline bar: glow, no outline.
9. Checkboxes, radio buttons, switches: our own glowing look (black box, red glow, white tick).
10. Text caret and selected text in the theme red.
11. Tables: no grey lines; a faint red glow line under the row you hover.
12. Phone bottom bar already has the same sliding glow pill (Round 85); checked, nothing to add.

## Default-browser looks found and put on theme
Checkboxes, radios, switches, range sliders, file buttons, colour boxes, progress and meter bars, details / summary arrows, autofill (yellow / white fill), horizontal rules, highlighted text (`mark`), multi-select lists. Not possible to restyle: the browser's own context menu, spell-check underline, and the native on-screen keyboard.

## Status
Built 30 Nov 2026: `hub/style-31-r97.css` (injected into both pages by `script-84-r93.js`), `hub/script-86-r97.js`, key `hub_r97_keys` added to the synced keys. Test `r97.test` (PC + phone) passes; r83, r85, r86, r87, r88, r91, r92, r93, check pass.

**Done and tested:** shortcut panel (`?`), changing / clearing / refusing keys (in use, reserved), moved defaults stop working (Search moved to J: `/` does nothing), new keys run their action, Esc closes, no focus outline after a section change, glass tooltip on hover (PC), checkbox / radio / switch / slider / colour / progress / summary / rule look.
**Done, checked by screenshot or CSS only:** 2 key-hint tap glow, 4 section fade, 6 tab hover glow, 8 update / notice / offline bars, 10 caret and selection colour, 11 table lines, 12 (already built in Round 85; not re-tested). The white pill: I could not reproduce it exactly; the cause I found (the clicked tab keeps keyboard focus and the browser paints its white ring) is fixed and tested, but please tell me if you still see it.
**Not possible:** the browser's own context menu, spell-check underline, native on-screen keyboard.
**Not tested:** a real iPhone; shortcuts typed while the cursor is inside the Day End page were wired the same way but not tested there; the Won Deals page controls.
