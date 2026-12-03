# FEATURES V135 — Dark mode gets the new look (warm-grey, flat, orange accent)

Round 135. Scope: **Dark mode only** (`html[data-look="dark"]`), desktop **and** phone, in all three documents (hub, Day End `fDay`, Won Deals `fDeals`).

The normal glow look is **not touched**. Nothing is removed. Everything here is one new stylesheet plus one new switch.

---

## 1. Why

The design studied is a flat, warm-grey dark dashboard: three surface levels, a 1px hairline border everywhere, one hot orange accent, no glow, no stars, no filigree, no gradients. Dark mode in the app today is pure black with a pure white accent and **no borders at all**, so boxes run into each other and the page reads as one flat sheet.

This round keeps Dark mode's calm and borderless-glow character but gives it:
- a warm, slightly lighter palette so boxes are visible without glow,
- a hairline that separates boxes,
- one accent colour instead of white-on-black for every action,
- a tighter, more regular type and spacing scale.

The old pure-black / pure-white Dark mode is kept and reachable with one switch (see §7).

---

## 2. Palette (measured from the reference, not guessed)

| token | value | used for |
|---|---|---|
| `--r135-bg` | `#0d0d0d` | page behind everything |
| `--r135-panel` | `#181818` | the main content panel / section shell |
| `--r135-card` | `#141414` | cards, entries, hour blocks, tiles |
| `--r135-card2` | `#1a1a19` | a block nested inside a card (stat rows, inputs) |
| `--r135-pop` | `#1c1c1b` | pop-ups, sheets, menus, toasts |
| `--r135-line` | `#2b2b29` | the 1px hairline, everywhere |
| `--r135-text` | `#e8e6df` | main writing (warm off-white, never pure white) |
| `--r135-text2` | `#b0aea5` | labels, secondary writing |
| `--r135-text3` | `#8a8880` | hints, placeholders, disabled |
| `--r135-accent` | `#d34500` | primary buttons, links, the one hot colour |
| `--r135-on-accent` | `#ffffff` | writing on the accent |

Soft tints for counter tiles and stage colours — about 5 % of a hue over the card colour, never more:

| token | value | meaning |
|---|---|---|
| `--r135-t-slate` | `#1e2328` | neutral / information |
| `--r135-t-green` | `#1e2421` | good, won, done, in progress |
| `--r135-t-amber` | `#25221c` | money, due, attention |
| `--r135-t-rose` | `#261d1d` | lost, churn, overdue |

Rule: a tint never carries meaning on its own — the label always says it too.

---

## 3. Shape and spacing

- Radius: **6px** buttons, tabs, chips, inputs, icon tiles. **8px** cards, panels, pop-ups. Nothing rounder; no pills except the existing R85 sliding pill, which is hidden in Dark mode already.
- Card padding **16px**, internal gap **8px**, gap between cards **12px**.
- Buttons **40px** tall, padding `0 16px`. Small buttons **32px**.
- Tabs **32px** tall, padding `2px 14px`, radius 4px.
- Border: `1px solid var(--r135-line)` on every card, panel, input, pop-up and secondary button.
- Shadow: cards get `0 0 0 1px rgba(255,255,255,.06), 0 12px 28px -8px rgba(0,0,0,.6)` — a ring plus one soft drop. **This is not a glow**: no colour, no spread outward, no change on hover.

---

## 4. Type

Scale taken from the reference:

| role | size / line / weight |
|---|---|
| page heading (`h1`, greeting) | 30 / 38 / 600 |
| section heading (`h2`, `h5`, card title) | 16 / 24 / 600 |
| big number (stat, counter) | 18 / 28 / 600 |
| body / buttons / tabs | 14 / 20 / 400 (buttons 500) |
| small label, hint, meta | 13 / 18 / 400 |

Numbers stay `tabular-nums` (already in Dark mode).

**Not done, on purpose:** the reference uses the webfont *Figtree*. The app is one offline-capable file, so no webfont is fetched. Dark mode keeps the existing system stack (Inter / SF / Segoe / Roboto). If you want Figtree, say so and I will embed a subset — it adds roughly 25–40 KB to the file.

---

## 5. Parts (atoms, per standing rule 10)

Styled once in the new sheet, not per section:

1. **Card** — `--r135-card`, 8px, hairline, 16px padding, the ring+drop shadow.
2. **Panel** — `--r135-panel`, 8px, hairline; the outer shell a group of cards sits in.
3. **Card head** — rounded-square **icon tile** (28×28, radius 6, `--r135-card2`, hairline) + title at 16/600, and on the right a **plain text action** (14px, `--r135-text2`, no button chrome, accent on hover).
4. **Stat tile** — label 13px muted on top, big number 18/600 under it, optional sub-line 13px muted; tinted background from §2.
5. **Count chip** — 13px, `--r135-card2`, hairline, radius 6, sits next to a section heading.
6. **Primary button** — accent fill, white writing, no border.
7. **Secondary button** — transparent fill, hairline border, normal writing.
8. **Ghost button** — `--r135-card2` fill, hairline border.
9. **Tab row** — idle = transparent, muted writing; active = `--r135-card2` fill, main writing. (Dark mode's present underline marker is kept as well, so the active tab is still readable with colour off.)
10. **Progress bar** — 6px tall, radius 999, track `--r135-card2`, fill `--r135-text` (not accent — the reference keeps it neutral).
11. **List row** — full width, hairline above, title 14px + due line 13px muted, `›` on the right.
12. **Empty state** — centred, headline 16/600, one muted 14px line, one primary button.

Every one of these is a selector list in the new sheet keyed to class names the app already uses. **No new box class is introduced**, so standing rule 11 (R118 box lists) needs no change: the box base is switched off in Dark mode already.

---

## 6. Where it lands

| part | app classes it styles |
|---|---|
| card | `.entry, .hour-block, .shift-card, .day-card, .report-card, .db-card, .an-c, .ld-card, .cm-pc, .cm-card, .tc-card, .tk-card, .r86-card, .r88-card, .r105-card, .r105-row, .hr-card, .r100-a, .r106-day` |
| panel | `.section, .st6-main, .dbw, .cm-col, .tc-tbl, .r86-cards` |
| stat tile | `.stat-tile, .act-tile, .db-tile, .ld-tile, .cm-stat, .an-k, .r83-t` |
| primary button | `.btn-add, .qa-submit, .tc-p, .primary, .plus-btn, .dk-plus, .p` |
| secondary / ghost | `.hb-btn, .r86-b, .r88-b, .pk-box, .chip` |
| tabs | `.tab, .hl-sub button, .r101-days button` |
| inputs | `input, select, textarea, .pk-box` |
| pop-ups | `.qa-panel, .tp-sh, .tc-modal, .mn-pop, .hb-pop, .toast, .dl-rec, #r128Sheet` |
| tints | Day End section colours → green / slate / amber / rose; Deals stage colours keep their R122 meaning (Won green, Lost / Churn / Overdue rose, rest slate) |

Phone (≤ 820px) gets the same tokens; only the spacing steps down one notch (card padding 12px, gap 8px) — handled in the same sheet under the existing `html.r128-ph` class, after `style-43`, with the `:not(#p1)…:not(#p6)` specificity trick where an old `!important` rule has to be beaten.

---

## 7. The switch (so nothing is lost)

New Settings row inside the existing **"Look and comfort"** card: **Warm look** — On / Off.

- **On (default):** Dark mode uses everything above.
- **Off:** Dark mode is exactly what it was in R128–R132 (pure black `#000`, pure white accent, no borders).

Stored in the existing synced key `hub_r128_cfg` as `warm` (default `true` when the key has no `warm` field). Applied as `html.r135-warm` next to `data-look="dark"`. When Dark mode is off the switch does nothing — the glow look is untouched either way.

---

## 8. Files

New:
- `source/src/hub/style-44-r135-dark.css` — the whole look.
- `source/tests/node/r135.test.cjs` — the test.

Changed (additions only):
- `source/src/index.template.html` — one `@@INCLUDE@@` line for the new sheet, after `style-43`.
- `source/src/hub/script-84-r93.js` — one entry `['hubR135','r135Fr']` so the sheet reaches both embedded pages.
- `source/src/hub/script-97-r128-dark.js` — `warm` added to `cfg()`, the `html.r135-warm` class in `apply()`, and one `sw('warm', …)` row in the Settings card.
- `FEATURE_LIST.md` — a block for this round.

Nothing is deleted. `style-42-r128-dark.css` is not edited; the new sheet loads after it and overrides inside `html[data-look="dark"].r135-warm` only.

---

## 9. Test (`r135.test.cjs`)

1. Dark mode on → page background is `#0d0d0d`, not `#000`.
2. A card has a visible 1px border (`#2b2b29`), where plain Dark mode had none.
3. The primary button is the accent `#d34500` with white writing.
4. Main writing is `#e8e6df`, not pure white.
5. Card radius is 8px, button radius 6px.
6. **Warm look Off** → background returns to `#000` and the primary button is white with black writing (the R128 look is intact).
7. Dark mode off → the glow look is unchanged (page background is not `#0d0d0d`).
8. Phone width 390px: card padding is 12px and nothing overflows horizontally.
9. No page errors in any of the above.

---

## Status

**Done and tested (automated, in this container):**
- The whole look of §2–§6 — tokens, cards, panels, stat tiles, chips, buttons, tabs, inputs, pop-ups, progress bar, text actions, Deals stage tints, focus ring, scrollbars — in `style-44-r135-dark.css`.
- Reaches hub **and** both embedded pages (one entry added to the frame injector in `script-84-r93.js`).
- The **Warm look** switch (§7), default On, stored in `hub_r128_cfg.warm`, with a row in Settings → Look and comfort.
- `r135.test.cjs` — **21 checks, all pass**: background, writing colour, card surface, 1px hairline, card radius and padding, accent button and its white writing, button radius, warm-off falls back to pure black + white button, dark-off leaves the glow look alone, phone padding steps to 12px, no sideways overflow on a 390px screen, no page errors in any case.
- Regression run, all pass: `r122`, `r127`, `r130`, `r131`, `r132`, `r133`, `r134`, `check`.
- Looked at a real screenshot of the built app in Dark mode (desktop, 1280px) — the warm surfaces, hairlines and the orange Clock in button are there.

**Changed in an existing test (said plainly):** `r130.test.cjs` asserted "pure black, white accent, no borders" for Dark mode. That is the old look, which is now behind the Warm look switch. Those two checks now run with `warm: false`, so they still test the R128 look exactly as before, and the new look has its own test. No coverage was dropped.

**Not done:**
- **Figtree is not bundled** (§4). Dark mode keeps the system font stack. Say the word and I will embed a subset (~25–40 KB).
- The reference's left icon rail, greeting block, setup strip and "Needs you" list are *layout*, not a look. This round only restyles the parts the app already has; it does not rearrange any section.
- Empty states (§5 item 12) are styled by the card/text rules but no new empty-state markup was added anywhere.

**Not verified:**
- **Not tested on a real iPhone.** Phone behaviour was checked only at a 390px viewport in the test browser.
- **Not tested against the real cloud** — the test harness uses the fake Supabase, as all tests do.
- `graphify update .` was **not run**: the graphify CLI is not installed in this session and package installs are blocked, so `graphify-out/graph.json` does not yet know about `style-44-r135-dark.css`. Run `/graphify .` in a session where the plugins load.

**Deployed:** merged to `main` and pushed, so Vercel publishes it to `abi-app-nine.vercel.app`. The open app will show "Update now" before it switches to this build.
