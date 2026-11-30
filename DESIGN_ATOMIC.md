# Atomic design for this app (how every new visual change is built)

Atomic design (Brad Frost): build screens from small reusable parts. Five levels: **atoms** (button, input, label, icon) → **molecules** (a few atoms doing one job, e.g. a search box) → **organisms** (a complete block, e.g. a header or a card list) → **templates** (page layout) → **pages** (real data). Design tokens (colours, glow, spacing, radius) sit under the atoms.

## Is it needed here?
Partly. The app looks the same everywhere only if one rule styles one part. Today many rounds (R85, R89, R91, R92) each add overrides on top of older styles, which causes the "border still shows / glow looks different here" fights. Following atomic design for **new** work stops that. A full rewrite is NOT needed and would break the "only add and fix" rule, so existing code stays as it is.

## Levels in this app
- **Tokens:** `--t0…t4-rgb` (theme red shades), `--r85-s15…s100` (stage shades), section colours `--r89-green/blue/amber/purple/pink`, glow recipes below.
- **Atoms:** glow button (`.btn-add`, nav buttons), pulse button, input (focus glow), count dot, tag/chip, icon tile (`.section-icon`), checkbox/switch, stepper (`#r87Step`), ring, scroll bar.
- **Molecules:** search box, number box + stepper, date / time / drop-down pickers (`script-83-r92.js`), Quick Add type row, segmented tabs, day chips.
- **Organisms:** nav bar, Day End hour block + section, task / deal / lost card, board column, side panel, pop-up, toast / Undo bar, Settings list.
- **Templates / pages:** Day End, Tasks, Deals, Tickets, Dashboard, Analytics, Settings.

## Rules for every new change
1. Style an **atom once**, in the newest shared sheet (`style-26-r91.css` / `style-27-r92.css` for hub + both pages). Molecules and organisms only arrange atoms; no one-off colours or borders inside them.
2. Use the tokens, never hard-coded colours (section colours only for the five section types).
3. Look = glow, no borders, black base. A new atom gets the same glow recipe as the existing ones.
4. Before adding a style, search for the atom's existing rule and extend that rule instead of adding another override.
5. Test one atom in each place it appears (hub, Day End, Won Deals, phone, PC).
