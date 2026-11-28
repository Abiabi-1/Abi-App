# CLAUDE.md – Abi's Day End Report + Won Deals + CRM app (single hand-over file)

# PART 1 – The app as it is today

Read this whole file first. **PART 1** is how the app works today; **PART 2** (end of file) is where it must go – one whole app, the design bases, Abi's 24 Nov decisions, phases. It is the hand-over for continuing the project. The per-round feature specs are in `FEATURES_V*.md` (V2…V51) and the running summary is `FEATURE_LIST.md`; this file covers everything else: what the app is, how it is built, how to test and ship it, the owner's standing rules, and where we stopped.

---

## 1. What this is

A **single-file web app** (one self-contained `index.html`, ~3 MB, no framework, no runtime dependencies) that started as Abi's "Day End Report + Deals Tracker" and has been grown, round by round, into a HubSpot-style personal CRM + HR/time tool. Single user (Abi, Malé, Maldives; support/sales-style job); teammates may be added later.

- **Local-first**: all data lives in `localStorage` of the browser; it works offline.
- **Cloud sync** (optional but on by default now): Supabase (REST via plain `fetch`, no library) mirrors every storage key between phone (iPhone, installed PWA) and PC.
- **Devices**: iPhone + PC. Phone breakpoint is **≤ 820 px** (body class `dk49`). Desktop must stay untouched by phone work and vice versa.
- **Sections** (top bar tabs, `data-t`): `day` Day End Report, `dashboard`, `analytics`, `deals` = **Won Deals** (old "Deals Tracker"), `dealboard` = **Deals** (pipeline board), `lost` Lost Deals, `tickets`, `tasks`, plus Contacts (`crm`), HR, Tools, Settings, Automations ("studio") reachable from the side menu / dock. Contacts, Tickets, Won Deals and Lost Deals live under Deals in the nav (hidden from the top bar by default; Abi customises).
- **Look**: pitch-black (#000, never grey-black) + crimson filigree, blood-moon artwork, black squircle tiles; palettes (deep grey/blue/purple/green, yellow, pink) swap only the accent family; a light theme exists. See `DESIGN_BASE.md` (authoritative design reference – read it before any UI work).

### Live locations (the owner deploys; the assistant could never deploy)
- GitHub repo `Abiabi-1/Abi-App` (public, GitHub Pages from `main`, root): https://abiabi-1.github.io/Abi-App/
- Vercel project `abi-app` (from that repo): https://abi-app-nine.vercel.app
- Netlify was abandoned (ran out of credits). Abi uploads files to GitHub by hand from her phone/PC (no git CLI). Deploy artifact = the **unzipped contents of `abi-deploy.zip`** uploaded to the repo root.
- Supabase project: `https://xlogoqrnnqhxeuufpeqc.supabase.co`, publishable key `sb_publishable_IEZqyzKEzsOtLq23KvMt3w_3r-gZ0Ke` (public by design; data is protected by RLS). Both are **built in** (`src/hub/script-10-cloud-sync.js`, `BUILTIN`) so a new device only asks e-mail + password. `config.js` is *not* shipped; a config in the browser (`hub_cloud_cfg_v1`) or `config.js` still wins over the built-in.
- Always tell Abi plainly **what is and isn't deployed**. Nothing is live until she uploads the zip.

---

## 2. Repository layout (`/home/claude/crm-app`, not a git repo)

| Path | What |
|---|---|
| `original/` | Abi's very first file, never edited (+ `SHA256.txt`). `tests/golden_original/` is what it showed. |
| `src/index.template.html` | Hub page shell: top bar `#bar`, `#frames` with two `srcdoc` iframes (`fDay`, `fDeals`), all hub styles/scripts via `@@INCLUDE:path@@`. |
| `src/hub/` | The "hub": shell, nav, sync, CRM, Tasks, Deals board, Lost, Tickets, Dashboard, Analytics, HR, Automations, Tools, Settings, dock, theme. ~90 files, `style-NN-*.css` / `script-NN-*.js`, numbered in load order. |
| `src/fDay/` | **Day End Report** page (own HTML skeleton `index.template.html` + css/js blocks). Runs inside iframe `fDay`. |
| `src/fDeals/` | **Won Deals** page (same structure). Iframe `fDeals`. |
| `src/manifest.json` | Order of every block and the quote-escape mode each uses (`plain`, `x27`, null for top-level). Iframe blocks also list `gap_modes`. |
| `tools/*.tpl.js / *.tpl.css` | **Shared templates** compiled into all three documents by `tools/make_assets.py` (see §4). |
| `tools/build.py` | Assembles `src/` → `dist/index.html` (test copy) or `--deploy <dir>`. |
| `tools/addblock.py` | Registers a new block in template + manifest. |
| `tools/make_assets.py` | Generates files that embed artwork (`tools/assets/*.jpg` as data URIs) and the template-derived scripts/styles. |
| `tools/check_parity.py`, `capture.py` | Golden-image/text parity vs the original (see §6; currently broken in this sandbox). |
| `tools/dev/run_all_tests.sh`, `tools/dev/serve.sh` | Copies of the regression runner and static server (originals lived in `/tmp/sc`, which is ephemeral). |
| `tests/` | ~70 Playwright (Python) test files `test_*.py`, `_kit.py`, `mock_supabase.py`, seeds, golden files. |
| `cloud/` | `schema.sql` (Supabase tables/RLS), `sw.js` (service worker), `manifest.webmanifest`, `logo.png`, `config.js` (blank placeholder). |
| `deploy/`, `dist/` | Build outputs. Regenerate; never hand-edit. |
| `*.md` | `README.md`, `SETUP_CLOUD.md` (Supabase/Vercel/GitHub steps for Abi), `BUGFIXES.md`, `DESIGN_BASE.md`, `FEATURE_LIST.md`, `FEATURES_V2…V51`. |

Backup of an older state exists at `/home/claude/crm-app.zip` (used to recover the old WhatsApp/Email icon paths).

---

## 3. Build system (important – everything is generated)

The shipped file is assembled from many small source blocks. **Never edit `dist/` or `deploy/`.**

```
python3 tools/make_assets.py     # regenerates template-derived blocks + artwork data URIs
python3 tools/build.py           # → dist/index.html (test copy)
python3 tools/build.py --deploy deploy   # → deploy/ (app + PWA files + schema.sql; no config.js)
```
**After EVERY edit run both `make_assets.py` and `build.py`** – editing `tools/*.tpl.*` has no effect until `make_assets.py` regenerates the per-document copies.

- `build.py` replaces `@@INCLUDE:rel@@` markers (hub) and `@@IFRAME:name@@` (builds the iframe's HTML from `src/<name>/index.template.html`, escapes it for `srcdoc`: `&`,`<`,`>`,`"` always, `'` too for `x27` mode).
- **dist-only**: the test copy gets `<script>window.CLOUD_CONFIG={disabled:true};</script>` injected so tests never hit the login gate (skipped with `--nocloud`; never in deploy). Deploy copy shows the login screen.
- **Adding a source block**: create the file under `src/<where>/`, then `python3 tools/addblock.py <top|fDay|fDeals> <path> '<tag line>' <after-path>` (adds to manifest + template). Forgetting to register in `manifest.json` is a past bug (BUGFIXES, Round 4).
- **Shared code** (`tools/*.tpl.js|css`): `theme47.tpl.css` (shared CSS for hub + both frames, incl. all Round 47–51 overrides), `qn39.tpl.js` (Quick-Add/contact-row/call-outcome/message icons `CXI`; emitted as hub `script-64-qn39.js` and fDeals `script-17-qn39.js`), `style09.tpl.css`, `entry41`, `moonhold`, `hscroll`, `phonefmt`, `snippets`, `typing37`, `privacy`, `calm`, `glass40`, `palette0`, `script12moon`, `script28/29/31`. Rule: **a feature used in more than one place is edited once in the template** so all three documents behave identically.
- Three documents = hub (top window), `fDay`, `fDeals`. They share data through `localStorage` + `postMessage`/`window.parent` helpers, not a framework. Styles are duplicated per document on purpose (iframes are separate documents) – that is why shared CSS comes from templates.

### Source conventions
- Plain ES5/ES2017-ish scripts wrapped in IIFEs, no modules, no bundler, no TypeScript. Many files add behaviour by **wrapping earlier functions** (`var orig = window.hubShow; window.hubShow = function…`) – respect load order (file number) and don't rename globals.
- New feature code uses its **own prefix** (`q39-`, `cx-`, `qe-`, `dp-`, `tkdd`, `fk-`, `rx-`, `dk49`…) and never reuses a class (DESIGN_BASE §8).
- Colours only through tokens (`--accent`, `--accent-rgb`, `--card-solid`, `--border`, `--text/2/3`, `--green`, `--amber`, `--rose`, `--shadow`, `--ease`). No hard-coded reds/blues; palette scan `tests/test_v21.py` fails on them.
- Fonts: Sora (text), JetBrains Mono (numbers/chips/inputs). Google Fonts are blocked in the sandbox (harmless 403s in tests).
- Buttons stay **compact** (Abi dislikes big/leaky buttons); no horizontal overflow at 390 px; popups z-index ≥ 2147483000 for tool overlays; glass scrollbars everywhere (DESIGN_BASE §6).
- Add `?`-free, dependency-free code: no external libs/CDNs (sandbox has no package installs either).

---

## 4. Runtime architecture

### Hub globals (do not break)
`hubShow(tab)` / `window.current` (navigation; many files wrap it), `hubNav`, `hubDock`, `hubDevQa`, `hubQaCfg` (Quick Add config), `hubOpenDayQA` (opens Day End Quick Add from anywhere), `hubKit` (`popup`, `filters.attachOne(cfg: panel/key/label/merge/pop)` shared filter/“more” UI), `hubTasksAdd(task, remove)` (**tasks need unique `id`s** or they overwrite each other), `hubCRM`, `hubReach38` (Day End WhatsApp/Email filter), `hubMsgAuto` (WhatsApp/Email message-task automation), `hubRules` (phrase→task rules), `hubTools`, `hubCalls`.
- Storage wrapper `DB` (collections `contacts`, `deals`, …) in the CRM/hub scripts; Day End uses `DAYS_KEY`/`STATE_KEY` in `src/fDay/script-02-day-main.js`.

### Storage keys (all synced unless noted; all included in Backup/Restore)
`crm_v1` (contacts), `deals_v1`, `tickets_v1`, `tasks` (hub Tasks store `S.tasks`), `rules_v1`, `dash_v1` (dashboard + saved Analytics reports), `billing_v1`, `links_v1` (associations), `tools_v1`, `hub_*` keys: `hub_calls_v1`, `hub_flows_v1`, `hub_msgauto_v1`, `hub_hr_v1`, `hub_goals_v1`, `hub_invoices_v1`, `hub_recur_v1`, `hub_snippets_v1`, `hub_shortcuts_v1`, `hub_qa_cfg_v1`, `hub_chips_v1`, `hub_order_v1`/`hub_order_side_v1`, `hub_tools_cfg_v1`, `hub_tools_hidden_v1`, `hub_priv_v1`, … Cloud bookkeeping: `cloud_session_v1`, `cloud_ws_v1`, `cloud_conflicts_v1`, `hub_cloud_cfg_v1`.
**Per-device (never synced, by Abi's decision "settings apply to the device they're made from")**: theme/palette, dock config `hub_dock_phone_v1`, Day End filter `hub_fl_day2` (keys `wa, em, twa, tem`), Tasks message filter `hub_tk_mf`, Deals filter `hub_fl_deals2`, Smart-text phrases, phone Call-outcome/Contact-shortcut switches.
Task folder ids for messages: `cf_msg_wa`, `cf_msg_nwa`, `cf_msg_em`, `cf_msg_nem`.

### Cloud sync (`script-10-cloud-sync.js`, `cloud/schema.sql`)
Supabase tables: `workspaces`, `workspace_members`, `kv(workspace_id,key,value,version,updated_at,updated_by)`. Trigger `kv_bump` increments `version` on every update (used to detect another device saving first); RLS via `is_member(ws)`; **no delete policy on purpose**; `ensure_workspace()` RPC creates the user's workspace on first login. App = e-mail/password login → `ensure_workspace` → push each changed key, poll/pull others (fast sync was Round 43, device list + sync fixes R46/R48). Conflict policy: same field edited on two devices at once → this device wins, other value goes to `cloud_conflicts_v1`. Data compared by content, not text order (BUGFIXES #1). The publishable key is sent only as `apikey`, not as a bearer token (BUGFIXES #3). Pending incoming updates while typing/in a popup show an "Apply" bar instead of reloading (BUGFIXES #2). Free Supabase pauses after ~1 week of inactivity and has no automatic backups – Backup/Restore buttons exist.

### Service worker / PWA
`cloud/sw.js` (cache `dayend-v3`, network-first, never caches cross-origin/cloud calls), `manifest.webmanifest`, icon = Abi's own blue clock-face artwork (icon only). Bump `V` in `sw.js` if cached-asset behaviour ever needs forcing.

### Phone UI (R49/R50)
At ≤ 820 px the original top bar is moved to the **bottom dock** `#dock49`: `.dk-sc` = every section tab, scrolling sideways (active one centred, badges kept, follows Abi's top-bar hide/reorder choices because it reads the real tabs); `.dk-pn` = pinned Quick Add (round raised button) · Menu · Search (Search last). Customisable by long-press / Settings → Menus; config key `hub_dock_phone_v1` (entry `secs` = "All sections"). Files: `script-72-dock.js`, `style-17-mobile49.css`, `script-71-r49.js`, `script-66-mob41.js`, `script-52-mobile.js`.

---

## 5. Owner's standing rules (Abi's instructions – obey every round)

1. **Only add and fix. Never change or remove anything not explicitly named.** (Improvement-only; the Day End Report must not be altered except as asked.)
2. **Write an `.md` first, then implement.** Bigger rounds: suggest features → she confirms → md → implement. She sometimes says "just implement after writing a md" – then don't ask questions. Name new files `FEATURES_V<N>_<TOPIC>.md`; fill its "## Status" honestly at the end (done / tested / not done / not tested on a real iPhone).
3. **Highest quality first time**, nothing needing redo; don't stop until everything discussed is implemented; don't skip features from the md or implementation.
4. **Always apply all features everywhere applicable** (every section, phone *and* PC). **Sweep rule**: every round, scan the whole software for sections missing a feature they should have and apply the newest/best version there.
5. **Baseline rule**: when a feature/design exists in several places, the newest/best version becomes the baseline for all. Themed checkbox is the checkbox baseline.
6. **Design alignment**: `DESIGN_BASE.md`; the new section/feature must copy design + main features (import/export, Quick Add, filters, bulk, …) of the other sections; problems must not repeat. Everything except Day End itself uses the Day End headline look (accent-gradient titles/cards, no extra category colours). Pitch black, glass scrollbars, equal-size tiles that scroll sideways like the pipeline, soft neutral separators (not harsh red borders). The **moon must work everywhere**.
7. **No overflow / leaks**, buttons not big, popups never covering the box being typed in.
8. **No automatic light/dark by time of day.**
9. **Be honest** about what isn't done or isn't verified; state clearly that nothing was deployed; list interpretations you made.
10. **PRIVACY (hard rule)**: the data is confidential. **Never store phone numbers, e-mails or other personal contact data anywhere** (storage, exports, templates, examples, tests). Keep only deal names, ticket names, and a **HubSpot deal link** instead of a number. Round 47 removed number/email fields and sanitises old data; Quick Add/Day End "contact buttons" now act on names/links only. Any new field must respect this.
11. **Never mention the reference mobile app** (Ewity) anywhere – code, md, UI, comments.
12. Prefers to receive additions as they happen and to see drafts early; wants to be told when something changes what she'll get.
13. Preview locally before deploying (Netlify credit story). She cannot be asked to run commands; she uploads files by hand.

---

## 6. Testing

### Run
```
source tools/dev/serve.sh                 # serves dist/ on :8765 (python http.server, background)
python3 tests/test_vNN.py                 # any single Playwright test (Chromium + Python playwright pre-installed)
bash tools/dev/run_all_tests.sh > /tmp/out 2>&1   # full regression (~25+ min; don't rebuild while it runs; run in background and watch the file)
python3 tests/test_v21.py                 # palette scan: no hard-coded colours
python3 tools/check_parity.py --skip-bytes   # parity vs golden (see below)
```
Tests print `FAIL …` lines and `FAILS n`; the runner prints `== name: fails=N tb=N` (tb = tracebacks). `tests/_kit.py` has shared helpers; `mock_supabase.py` fakes the cloud; `seed47*.js` seed data. Screenshots for visual checks go to `/tmp/sc/shots` – look at them (PC 1200 px and phone 390 px, dark + light + a palette) – a green test does not prove the look.
Test conventions: wait for frames (`pg.frame(name='fDay')` / `'fDeals'`), seed via `hubTasksAdd` with unique ids; add `localStorage` init script `hub_rem_dismiss`/`hub_backup_snooze` to suppress banners.

### Known baseline failures (not regressions – don't "fix" without asking)
- `test_v31`: "tools menu has no emoji icons" (old).
- `test_v38`: "separate folders", "unable text makes no to-do" (superseded by R45+).
- `test_v7`: "renewal-due rule made a task".
- `test_cloud`: "without keys: only a Sync set-up button" – now **expected** to fail (keys are built in; update the test when convenient).
- Stale/superseded: `test_v45_msg`, `test_v46`, `test_v46b`, `test_v46c`.
- Flaky when the machine is loaded (pass alone): `test_v31` "time chips borderless", `test_v27` "PHONE moon not covered by HR page".
- `tools/check_parity.py` / `capture.py` currently exit non-zero in this sandbox (capture step errors; the run before Round 51 had the same trouble) – investigate before relying on it. Golden baseline in `tests/golden/` is only meant to differ from the original by changes Abi asked for (`tests/allowed_changes.txt`).
- Sandbox facts: no network for pip/npm (use what is installed), Google Fonts 403, Chromium + Playwright preinstalled (never `playwright install`).

### What to verify for any UI change
Dark + light + at least one palette · PC 1200 and phone 390 · moon/popup z-order · no horizontal overflow (`scrollWidth ≤ innerWidth`) · no duplicate rows · state survives re-render · feature present in Day End form, Day End Quick Add, Won Deals form, Won Deals Quick Add and hub where it makes sense · listed in `FEATURE_LIST.md`.

---

## 7. Delivery procedure (every round)

1. md written (`FEATURES_V<N>_*.md`) → implement → `make_assets.py` + `build.py` → targeted tests + screenshots → full regression (compare to baseline list) → palette scan.
2. Fill the md "## Status", append a "## Round N" block to `FEATURE_LIST.md`.
3. Package:
```
rm -rf deploy; python3 tools/build.py --deploy deploy; cp *.md deploy/; cp cloud/schema.sql deploy/
rm -f /home/claude/abi-deploy.zip; (cd deploy && zip -qr /home/claude/abi-deploy.zip .)
```
(`CLAUDE.md` is copied into deploy by `cp *.md` – harmless but remove it from `deploy/` if you don't want it public: the repo is public.)
4. Send `abi-deploy.zip` + the round md to Abi; final message: what changed, interpretations, what wasn't tested, **"nothing is deployed"**.
5. Memory/project rules: private notes about her standing rules live in her memory store (`areas/day-end-crm`, `abi-app`).

---

## 8. Key decisions and why (so nobody re-litigates them)

- **Single HTML file + iframes** (not a framework): original constraint; Abi can open/host it anywhere; `original/` + parity tests guarantee nothing she had gets lost.
- **Local-first + Supabase kv store**, not a normalised schema: one row per storage key keeps sync trivial and lets every feature stay local-first. Single workspace per user.
- **GitHub Pages + Vercel** instead of Netlify (credits). Uploading files by hand → deploy zip is the unit of release, config values built into the script so uploads can't switch sync off (R48) and new devices need no keys (R51).
- **Message tasks** (R45): automations auto-create WhatsApp/Email message tasks in folders WhatsApp Today / Email Today (+ "unable" variants for no number/no e-mail); Day End entries have a tick/cross to confirm sent. Tasks have a per-day view from 22 Nov 2026. Day End entry icons/ticks drive them; the "Day End report" itself no longer lists WhatsApp/Email Today (R51).
- **Icon set (R51)**: the *original* WhatsApp (speech-bubble + handset) and Email (envelope) icons, defined once (`qn39.tpl.js` `CXI`, `MK_ICON` in fDay `script-02-day-main.js` + hub `script-67-msgauto.js`, `SVGP` in `script-13-deals.js`). Under each icon a separate **Tick** button of the same size/design (✓ green / ✗ red / faint), arranged 2×2 like a Windows logo, in Day End entries, Day End filter row, Deals cards/record page, and next to the WhatsApp/Email Today folders in Tasks as a filter (tri-state off → green → red, combinable; WhatsApp/Email = folder, tick = done/open).
- **Shortcuts only in Quick Add (R51)**: call-outcome ("No answer"…), contact buttons, quick-note chips, template rows are hidden everywhere else (Day End normal entries, Won Deals forms, Deals, Tickets, record pages) via CSS in `theme47.tpl.css`; Quick Add keeps them. Don't re-add them elsewhere.
- **Filters & more pop-up (R51)**: Deals/Tickets/Lost show one "⚙ Filters & more" button opening a pop-up (not a drop-down; phone = bottom sheet) holding filters and actions (`hubKit.filters.attachOne` `pop`/`merge`, `script-15-header.js`, `style-18-r51.css`). Tasks folder = compact `tkdd` drop-down with short scrollable list (`script-06-tasks-and-scroll-nav.js`).
- **Deals cards**: name copy button kept; "Copy notes" removed from Deals forms (fDeals `phNoteTools` no longer appends it); `.dl-mv` "Move to…" made small (max 112 px, 24 px high) in `style-18-r51.css`. (Day End's own "Copy notes" in the Day End form is untouched.)
- **Tickets**: types Demo, Support, Product List, Setup, Hardware Delivery, Printer Setup, Training × Online/Physical/AnyDesk (plain "Demo" = Physical Demo); multi-type names appear under each; types editable; phrase automations file tickets; tickets link to deals by name; "use last details" under the deal stage auto-fills HubSpot link + stage.
- **Deal stage order**: Lead, Interested, Demo Completed, Going Live, Closed Won All, No response, Waiting on Contact, Overdue, Churn, Closed Lost All; stage auto-updates from latest task/note. Deals pipeline and Contacts pipeline must be consistent.
- **HR/time**: clock in/out & breaks with exact times in Day End; exact timestamps on all entries; full HR section (R25/26).
- **Moon**: hold the moon 0.4 s → opens Day End Quick Add wherever you are; stars appear only after a 5-second rest and in Day End only inside the shift box.
- **Day End filters**: WhatsApp/Email/tick tri-state toggles; ticking an entry completes its task, ticked entries make no task.
- **Response-time ordering** (R35): tasks auto-ordered by the hours each contact answers most (per contact + average).
- **Automations / Studio** (R45): rules engine must be powerful enough (separate sections, any trigger/action) that Abi can build message-type automations herself without a new dev round.

---

## 9. State at hand-over (end of Round 56, 25 Nov 2026)

Round 56 (moon missing in the desktop app – cause not reproducible; the moon's hide flag/position are per-device, so the desktop app most likely had it hidden with an almost invisible restore tab: now a labelled glowing "Moon" tab, Alt+M toggle, `window.hubMoon` {show,hide,reset,hidden}, position re-fit on resize/focus; edits in `tools/script29.tpl.js`, `tools/style09.tpl.css`, `src/hub/style-17-mobile49.css`; test `tests/test_v56.py`) is in `FEATURES_V56_*.md`.

Round 55 (HubSpot links: `hubLink` helper in `tools/links55.tpl.js` emitted to all three docs by `make_assets.py` — `clean()` strips `?taskId…`, `key()/same()/id()` compare by HubSpot record id; input/paste/blur cleaning, setItem hook + per-load migration for data keys; `tail()` in `tools/entry41.tpl.js`, `dup()` in `src/fDay/script-17-copy-emails.js` and link dedupe in `src/hub/script-13-deals.js` use it; test `tests/test_v55.py`) is in `FEATURES_V55_*.md`.

Round 54 (quick notes/templates activate Smart text: `doc.__stActivate(el)` hook in `src/hub/script-04-smart-text.js`, called from `tools/qn39.tpl.js` and `src/fDay/script-17-copy-emails.js`; hub doc gets a scoped Smart text attach – only note boxes with `.q39-wrap` chips; test `tests/test_v54.py`) is in `FEATURES_V54_*.md`. Tests `v34`, `v37`, `v38` also fail because Round 51 hid chips/edit buttons in normal entries (stale tests).

Round 53 (bug fix: `.e41-hint` "Seen N× · last … ago" squeezed the HubSpot link input; now full-width line under it, CSS in `tools/theme47.tpl.css`, test `tests/test_v53.py`) is in `FEATURES_V53_*.md`.

Round 52 (compact + Tickets type tabs + phone stage strip) is in `FEATURES_V52_*.md`; files `src/hub/style-19-r52.css`, `script-73-r52.js`, `tests/test_v52.py`. Stale/failing tests to retire or update: `test_tickets`, `test_lost`, `test_v34` (click timeouts: buttons moved into the Filters & more pop-up), `test_v48`/`test_v49` (R51 changes), `test_v30` snippet. Remaining sections not yet individually compacted: Tasks, Contacts, Dashboard, Analytics, HR.

### Round 51 detail

Delivered and zipped (not deployed): R47 privacy/HubSpot link/speed · R48 sync/login/link/calls/reach buttons · R49 icon filter/task days/Quick Add anywhere/ticket types/mobile overhaul · R50 bottom bar = original top bar · **R51** (icons+ticks, filter 2×2, Tasks filter, WhatsApp/Email Today removed from Day End report, built-in login keys, Day End normal entries cleaned and un-squeezed, shortcuts only in Quick Add, Filters & more pop-up, compact Tasks folder drop-down, smaller Move to, Copy notes removed from Deals forms). R51 md status is filled in.

### Open items / honest gaps
- **Day End + Won Deals full rebuild from scratch** – Abi said she will ask for it "tomorrow" (24 Nov 2026). For R51 she only wanted them "as they were before, just without the numbers and contacts". Expect a big round: write the md first, ask questions (expensive/ambiguous), keep every existing feature, privacy rule applies.
- Unverified in R51: a Deals-board card with "Move to…" was never screenshotted (no deals in the test data) – seed a deal and check size vs. name copy button on PC + phone; Lost Deals pop-up and phone Deals header should get a visual pass; fDeals (Won Deals) forms were checked for shortcuts only via tests.
- Parity check (`check_parity.py`) not runnable here; `test_cloud` "without keys" assertion should be rewritten for built-in keys; stale tests listed in §6 can be retired.
- Nothing has been tested on a real iPhone (only 390 px Chromium emulation).
- The Tasks 2×2 filter semantics are Claude's interpretation of "contacts today" (WhatsApp Today / Email Today folders) – ask Abi if she meant something else.
- Pop-up (not drop-down) applies on both PC and phone by interpretation.

### Gotchas that cost time before
- Forgetting `make_assets.py` after editing a `tools/*.tpl.*` → change "doesn't show".
- `hubTasksAdd` without unique ids silently overwrites.
- Registering a new iframe script requires the manifest entry *and* template marker (use `addblock.py`).
- Blanket regex replaces of icon paths hit the section-header WhatsApp icon by accident (R51) – check each occurrence.
- A flex-basis rule in a column layout made Day End inputs 160 px tall on phone → phone media rule `flex:0 0 auto; width:100%`.
- `display:contents` header bars + new bars jumbled Tickets/Deals header → explicit `order` rules at ≥ 821 px.
- Built-in cloud keys cause the login gate in tests → dist-only `CLOUD_CONFIG.disabled` injection (already in `build.py`).
- Don't rebuild `dist/` while the regression runs; don't start a second runner.
- `rm`-style cleanup and the Playwright browser: never reinstall Playwright.


---

# PART 2 – Where the app must go: one whole, fully fledged app (decisions of 24 Nov 2026)

Nothing in Part 2 has been built yet. It was written 24 Nov 2026 after Abi answered the design questions.


### 0. Abi's answers (24 Nov) – these are decided, don't re-ask
1. **The phone bottom bar must be an exact copy of the PC top bar** (same buttons, same look, same behaviour), only moved to the bottom.
2. **Filled red buttons only for "add" actions** (+ New, Add, Save, Quick Add …). Everything else is borderless.
3. **One shared app, two separate sections, as now**: Day End Report and Won Deals stay two sections (own pages, own look) but become parts of **one** codebase, one data layer, one theme, one navigation – not two embedded pages.
4. **Deals and Tickets are the sections she likes least** – redo them completely (see §6).
5. She **likes Day End Report and Analytics** but says both "could be better" – improve them without changing what she likes (see §7). Their **data boxes are the base for every data box** in the app.
6. Everything not tidy must be tidier and **a lot more compact**; the whole app uses the **borderless, smooth** button/chip look.

Hard rules still apply (details in Part 1 §5): add/fix only, never remove her features; write an md before each round; **privacy – never store phone numbers, e-mails or contacts**, only deal names, ticket names and a HubSpot link; never mention the reference mobile app; nothing is deployed by the assistant (Abi uploads); be honest about what isn't tested.

---

### 1. Design bases (the "base" for each kind of element)

#### 1.1 Navigation bar – THE base for every button/tab/chip (Abi's favourite)
Measured on the live PC top bar (`#bar`, `.tab`):
- Height 52 px, no background, no border on the bar itself, side padding 10 px.
- Tab: **text only, no icon**, 13.3 px, weight 400, padding 8 × 18 px, radius 999 px, 1 px border that is **transparent**, no fill.
- Idle colour muted (≈ `rgb(171,159,162)`); active colour white with a **soft red text glow** (`text-shadow: 0 0 12px rgba(254,89,104,.75), 0 0 3px rgba(255,160,170,.45)`); badges are small dark counters next to the label.
- Right side of the bar: borderless action items with a small line icon + label (Search, Smart text, Backup, Restore, Clock in, Today, Colours, Settings, Tools).
- **Phone**: the same bar (all section tabs scrolling sideways + the right-side items) fixed at the bottom, **exactly this look: text only, borderless, glow on active**, same order, same badges, safe-area aware. Today's phone dock (`#dock49`, icons above labels, round raised Quick Add) must be replaced by this exact copy. Quick Add and Search stay reachable (pinned at the end) but styled like the bar items, except Quick Add which is an "add" action and may be the one filled red button. Customisation (hide/reorder sections) keeps working.
- **Every other tab-like control** (type tabs in Tickets, stage tabs, day/folder strips, segmented switches such as Board/List, filter chips, tabs inside sections) is a variant of this: borderless, 999 px radius, muted → glowing active, `.74–.82rem`, ≥ 30 px high on phone, one scrolling row instead of wrapping.

#### 1.2 Buttons
| Kind | Look |
|---|---|
| Tab / chip / filter / segmented / toolbar button | the nav-bar look above (borderless, no fill; active = glow + very faint accent wash) |
| **Add / create / save** (the only filled ones) | red gradient fill, white text, soft glow, radius 999 or 9 px (pick one and keep it), compact (padding ≤ 8 × 16) |
| Destructive | borderless text in `--rose`, confirm in a small pop-up |
| Icon buttons (WhatsApp, Email, ticks, copy) | one fixed square size (32 px phone-safe), the original WhatsApp/Email icon set, tick under each (2 × 2), states off/green/red |
Target: replace the ~14 different button looks counted on 24 Nov (borders 0/1 px, radii 8–999, sizes 10.5–16 px) by exactly the kinds above. One shared stylesheet/component, no per-section overrides.

##### 1.2a Glow rule – the very base of every button (added 24 Nov 19:52)
Abi: *most buttons must be like the top navigation bar: borderless and seamless, with a glow when you hover over them – whether it is text or an icon. Icons glow too; e.g. the WhatsApp icon glows when toggled.* This is **the base for all buttons**.
- **No box, no outline, no fill** on idle buttons/chips/icons. The glow follows the glyph (text or icon shape), never a rectangular box shadow – that keeps it seamless.
- **Hover (devices with hover)**: text goes from muted to white and gets the nav-bar glow (`text-shadow: 0 0 10px rgba(var(--accent-rgb),.65), 0 0 3px rgba(255,255,255,.35)`); icons brighten and get `filter: drop-shadow(0 0 6px rgba(var(--accent-rgb),.7))`. Transition 150–200 ms (`var(--ease)`). Wrap in `@media (hover:hover)`.
- **Touch / keyboard**: no hover on phone, so the same glow shows on `:active` (press) and `:focus-visible`; toggled state (below) is the main feedback on phone.
- **Toggled / on state is a persistent glow**: the active tab keeps its glow; a toggled icon button keeps a stronger, steady glow in its state colour – WhatsApp on = **green** glow (`--green`), Email on = green, tick on = green, "unable / not possible" state = **red** glow (`--rose`), off = faint grey, no glow. Example: WhatsApp icon toggled on in the filter or on an entry → glowing green speech-bubble, no border, no tile. The tick under each icon follows the same rule (tri-state off → green → red).
- **Add buttons** (filled red) are the only exception to "no fill"; they also get a slightly stronger glow on hover.
- **Colour tokens only** (`--accent-rgb`, `--green`, `--rose`) so every palette and the light theme work; in the light theme the glow is a soft accent tint at lower opacity (a white glow is invisible on white).
- Respect `prefers-reduced-motion` (no transition), and keep a ≥ 30 px tap area on phone even though nothing is drawn around the button.
- Implement once as shared classes/tokens (e.g. `.btn-flat`, `.btn-icon`, `.is-on`, `.is-on--bad`) in the design-system stylesheet and delete per-section button overrides; add a Playwright test that scans for buttons with a visible border/fill outside the allowed kinds and checks the hover/toggle glow on one text button, one icon button, one WhatsApp toggle.

#### 1.3 Data boxes – base = the tiles in Analytics and Day End
Small uppercase label (`.62–.66rem`, `letter-spacing .06–.1em`, `--text3`), big JetBrains-Mono number (`1.7rem`, bold; accent colour only when meaningful), one line of caption, `--card-solid` fill, 1 px `--border`, radius 12, padding 12 × 14, soft inner filigree texture. Equal-size tiles that scroll sideways when they don't fit. **All stat boxes in every section use this one component** (Dashboard, Deals, Tickets, Tasks, Contacts, HR, Lost Deals).

#### 1.4 Overall look
Black + red filigree identity, pitch-black `#000`, palettes via accent tokens, light theme, blood-moon artwork, glass scrollbars, `DESIGN_BASE.md` as the reference. Abi will re-send the reference image; until then `DESIGN_BASE.md` + the current Analytics/Day End screens are the design source of truth.

#### 1.5 Other bases that must be written down (proposed defaults – Abi may change)
| Base | Proposal |
|---|---|
| Inputs / selects / search | one height (36 px phone 38), radius 10, 1 px quiet border, accent border on focus, 16 px font on phone (no iOS zoom) |
| List rows & cards (deal, ticket, task, contact) | one card anatomy: title, one key sub-line, ≤ 3 small pills, optional 2-line note; secondary info smaller; one overflow menu for actions |
| Page header | icon · gradient title · one-line subtitle; one row of controls: view switch · search · "Filters & more" · add button |
| Pop-ups / sheets | desktop centred pop-up, phone bottom sheet; one component for filters, forms, menus; max-height with inner scroll |
| Empty states / badges / counts | one text style, one badge style (small dark pill, red only for "needs attention") |
| Icons | one outline set, 1.7 stroke, 18/20 px; remove remaining emoji |
| Spacing & type scale | 4-px spacing scale (4/6/8/12/16/24), type scale (caption .66, chip .76, body .85, title 1.2, big number 1.7) |
| Motion | moon hold, stars (only after 5 s rest; in Day End only inside the shift box), glow, 150–200 ms transitions; no other animation |
| PC vs phone | same components, same look; only layout changes (columns → one column / bottom sheet / bottom bar) |

---

### 2. Target architecture (Vercel + Supabase)

**Yes, Vercel + Supabase can host a fully fledged app.** Recommended target:
- **Frontend**: Vite + TypeScript (+ React or Preact), PWA, deployed as a static site on Vercel from the `Abi-App` GitHub repo (Vercel auto-deploys on push; Abi can keep uploading by phone, or Claude Code can push via git). Next.js is not needed (no SEO/server rendering).
- **Backend**: Supabase – Postgres tables (§3), Auth (e-mail + password, later teammates), Row Level Security, Realtime for live updates, Storage for attachments, Edge Functions for scheduled jobs (reminders, backups, automation runs) and web-push.
- **Quality**: TypeScript types generated from the DB schema, Playwright end-to-end tests (reuse the ones that still apply), component library = the bases in §1.
- **Not a rewrite-from-zero in one go.** The current app (single 3 MB HTML) must keep working for Abi every day. Migrate section by section ("strangler" approach): new shell + design system first, then move sections one at a time behind the same navigation, with the old data migrated, never lost.

#### One app, two sections (Day End Report + Won Deals)
Today they are two `srcdoc` iframes (`fDay`, `fDeals`) with duplicated CSS/JS and message-passing glue. Target: **one app shell, one router, one store, one theme**; Day End Report and Won Deals are two routes/sections with their own pages and designs (as now) but share components (entry forms, Quick Add, filters, copy, message ticks, reach buttons, clock/HR), one data layer and one set of settings. Their shared features must come from one implementation (the old template-sharing trick in `tools/*.tpl.*` disappears).

---

### 3. Data model (proposed – Claude Code to refine)
Today everything is one `kv(key,value)` row per storage key (JSON blobs). Move to proper tables, all with `workspace_id` + RLS (`is_member`), `created_at/updated_at/updated_by`, soft delete, `version`:
`profiles`, `workspaces`, `workspace_members(role)`, `contacts` (**name + HubSpot link only – no phone/e-mail**), `deals` (stage, plan, price, MVR, owner, HubSpot link, tags, renewal), `deal_notes`, `tickets` (+ `ticket_types`, `ticket_type_links` for multi-type, pipeline/stage, deal link by name), `tasks` (+ `task_folders`), `day_entries` (Day End: hour block, section, text, outcome flags, wa/email/tick state, timestamps), `won_entries`, `lost_deals`, `shifts`/`hr_events` (clock in/out/breaks), `automation_rules`, `message_tasks`, `dashboards`/`reports`, `settings` (per user and per device), `activity_log`, `attachments`.
- **Migration**: one-time script reads the existing `kv` rows + localStorage backup JSON and fills the tables; keep the old `kv` table untouched as a rollback; run on a copy first.
- **Sync model**: keep local-first (IndexedDB cache + optimistic writes) with realtime subscriptions; replace the current "push whole key" with per-row upserts; conflict rule = last write per field, conflicts kept in a log (as now).
- **Privacy**: no column may hold phone numbers/e-mails; the importer must strip them; add a DB check/trigger and a test that fails if a phone/e-mail pattern is stored.
- **Backups**: daily automatic export (Edge Function → Storage or e-mailed to Abi's own address) plus Supabase Pro daily backups if she upgrades; keep the manual Backup/Restore buttons. Avoid free-tier pausing (keep-alive ping) or document it.

---

### 4. Fully-fledged checklist (what "fully fledged" means here)
- Installable PWA with proper icons, offline start, update prompt (service worker versioning).
- **Push notifications** (iOS 16.4+ installed PWA): task reminders, follow-ups, clock-out reminder.
- Fast: code-split per section, < 1 s to interactive on the phone, no 3 MB single file.
- Secure: RLS on every table, no service key in the client, rate-limited auth, optional 2FA later.
- Roles and teammates (owner/member) ready in the schema, UI later.
- Observability: error reporting (e.g. Sentry free) and a simple health page.
- Accessibility basics: labels, focus order, contrast in light/dark, ≥ 30 px targets on phone.
- Tested on a real iPhone (Safari + installed PWA) – never done so far; schedule it.
- Docs: README for running locally, env vars, deploy, restore from backup.

---

### 5. Navigation and phone shell
Build the shell first (the base Abi loves): top bar on desktop, **exact copy at the bottom on phone** (§1.1). All sections, Quick Add, Search, Menu behave as today. Keep the 0.4 s moon-hold to Day End Quick Add and the moon everywhere.

---

### 6. Deals and Tickets – complete redo (Abi: "completely")
Goals: organised, compact, same anatomy as the best sections, no button clutter.
- **Header**: icon · title · subtitle; one controls row = pipeline picker · Board/List switch · search · **one "Filters & more" pop-up** · **+ New** (the only filled button). Nothing else on the page.
- **Deals board**: stages as borderless stage tabs (phone: one stage per screen, swipe + tab strip; PC: columns). Stage order: Lead, Interested, Demo Completed, Going Live, Closed Won All, No response, Waiting on Contact, Overdue, Churn, Closed Lost All; stage auto-updates from latest task/note. Deal card: name (with copy-name button), stage pill, plan/price, HubSpot link icon, open-ticket count, renewal; "Move to…" small and out of the way; no "Copy notes" button; no call-outcome/quick-note shortcuts (those live only in Quick Add).
- **Tickets**: **one tab per type** (Demo, Support, Product List, Setup, Hardware Delivery, Printer Setup, Training + custom), each type with Online / Physical / AnyDesk sub-tabs (plain "Demo" = Physical Demo; multi-type tickets appear under each; types editable), then stage tabs/board under it – same pattern as the mobile pipeline. Tickets link to deals by name; "use last details" under the deal stage; phrase automations file tickets; closing needs a resolution.
- **Record pages** (deal, ticket, contact): compact header with key fields, timeline, linked items, one actions menu.
- Both: bulk select, import/export (Excel, report), saved views, owner filter, Go-to-entry from stage breakdown, dark/light/palettes, phone + PC.

### 7. Day End Report and Analytics – improve, keep what she likes
Keep: hour blocks, shift box with moon/stars, data tiles, filters (WhatsApp/Email/ticks tri-state), Quick Add, clock/HR times, copy, per-day navigation, Analytics reports and drill-downs.
Improve (propose, confirm with Abi): tighter entry rows and hour blocks, faster Quick Add, clearer filter row, better empty states; Analytics: tiles from the common data-box component, report builder easier, clearer charts (follow the dataviz skill's rules: accessible palette, direct labels), saved reports, date presets, export. **Ask Abi for the specific irritations before redesigning** – she said "could be better" without details.

### 8. Other sections (Tasks, Contacts, Dashboard, HR, Automations, Lost Deals, Settings, Tools)
Apply the bases; Tasks first (worst on phone: double "Filters" buttons, stacked control rows, misaligned title). Tasks: day navigation like Day End, folders drop-down, WhatsApp/Email Today 2 × 2 filter, best-time ordering, automations that file message tasks. Automations/Studio stays powerful enough for Abi to build rules herself.

---

### 9. Suggested order of work (each phase = md → implement → tests → zip/deploy by Abi)
0. **Safety net**: read-only snapshot of Supabase data + localStorage Backup file; confirm restore works. Fix/retire stale tests (list in Part 1 §6).
1. **Design system**: tokens + components for §1 (nav bar, buttons, chips, data box, inputs, header, sheet, card) in one stylesheet; apply to the shell; phone bottom bar = exact copy of PC bar.
2. **Tasks, Tickets, Deals, Lost Deals** redo with those components (§6, §8).
3. **Day End + Analytics** polish with the shared data box (§7).
4. **One app**: merge the two iframes into the single shell (shared store/components), keeping both sections' look.
5. **Database migration** to tables with RLS, realtime, per-row sync, privacy checks, automatic backups.
6. **PWA/push/performance/observability**, then real-iPhone test pass.
7. Teammates/roles only if Abi asks.
Each phase must leave the app usable and every existing feature present (sweep rule: after each phase compare against `FEATURE_LIST.md` and the old tests).

### 10. Acceptance (per phase)
No lost feature · same data after migration (row counts + spot checks) · privacy test passes · no horizontal overflow at 390 px · dark/light/palette checked by screenshots · all remaining tests green or consciously retired · honest status in the round's md · Abi told plainly what is deployed.

### 11. Still-open questions for Abi (defaults in brackets – use them if she doesn't answer)
1. Phone bottom bar: confirm the right-side items (Smart text, Backup, Restore, Clock in, Today, Colours, Settings, Tools) all appear in it, scrolling [yes, scrolling after the section tabs; Menu keeps overflow].
2. Add-button shape: pill or 9 px rounded square [pill, as the tabs].
3. What exactly would make Day End Report and Analytics "better" for her (speed, spacing, specific screens, new charts)? [do the polish in §7 and ask while doing it].
4. Is a native App Store app wanted, or is the installed PWA enough [PWA].
5. Teammates soon? [no – single user, roles ready in schema].
6. OK to move hosting updates to git push (Claude Code pushes to GitHub, Vercel auto-deploys) so she no longer uploads zips? [yes, with her approval of each release].
7. Daily automatic backup: to Supabase storage, or e-mailed to her? [Supabase storage + manual download button].
8. Can Claude Code test against a **separate** Supabase project (not her live data) [yes – create a second free project for dev/staging].

---

## Round 64 notes (one whole app)
- **No more iframes.** `src/index.template.html` has `<div id="fDay">@@VFRAME:fDay@@</div>` (same for fDeals). `tools/build.py` → `build_vframe()` turns each section into a data block (`vfData-<name>`: HTML + CSS + global names) and a code block (`window.__vfCode[name]`), prepared by `tools/vframe_prep.js` (needs `@babel/parser` from `../app/node_modules`).
- **Runtime:** `src/hub/script-00-vframe.js` (first script in the page). Each section lives in a shadow root (`host > .vf-scroll > .vf-html > .vf-body`) with its own `window` (Proxy) and `document` (Proxy). `f.contentWindow`, `f.contentDocument`, `'load'`, `contentWindow.eval`, `location.reload()` (= rebuild in place) all still work. CSS `html`/`:root` → `.vf-html`, `body` → `.vf-body` (also for styles added later). Coordinates (`getBoundingClientRect`, mouse/touch `clientX/Y`) are section-relative, as in an iframe; `el.ownerDocument` of section nodes returns the section's document.
- **Tests:** Python tests that use `pg.frame(name='fDay')` need locators instead (`page.locator('#fDay …')` pierces the shadow root). New Node tests: `tests/node/behaviour.test.cjs <old dist> <new dist>` and `tests/node/sync.test.cjs <old cloud build> <new cloud build>` (fake Supabase, never the real project).
- **Sync (script-10):** `cloud_base_meta_v1` safety record, `zipSlot/unzipSlot` (entry + time merged together), `ST.stale` + `staleMerge` (merge-on-save), `refreshInPlace`, `rtToken/rtWake`, keepalive on hide.
- **Phone bar:** `src/hub/style-20-r64-phone.css`.
- **Deploy:** `python3 tools/build.py --deploy <dir>` then copy `index.html`, `sw.js`, `manifest.webmanifest` to the repo root (icons are kept; `cloud/logo.png` is not in the repo).
