# CLAUDE.md – hand-over for a new session (Day End Report + Won Deals + CRM app)

Read this first. The owner is not a developer, works mostly from a phone, and wants short answers with no chatter. Questions only when blocked.

## What this is
One single-file web app (a hub + two embedded pages: Day End Report `fDay`, Won Deals `fDeals`), cloud sync through Supabase (`kv` table), installable on phone and PC. No server of its own.
- **Live site:** Vercel project `abi-app` → `abi-app-nine.vercel.app` (publishes from `main`, plain static files, `vercel.json`, Root Directory must stay empty). The old project `abi-app-xhib` was deleted.
- **Repository root = the deployed files** (`index.html`, `sw.js`, `manifest.webmanifest`, icons, `schema.sql`). **`source/` = the real source.** Never edit root `index.html` by hand.
- Build: `cd source && python3 tools/build.py --deploy <dir>` then copy `index.html`, `sw.js`, `manifest.webmanifest` to the repo root. The build stamps a version in the page (the open app shows "Update now" when a newer one is online).
- Code map: `graphify-out/graph.json` + `GRAPH_REPORT.md` (`graphify explain "name()"`; refresh with `graphify update .`).

## Standing rules (obey every round)
1. **Only add and fix. Never change or remove anything not explicitly named.** (Ponytail's "deletion beats addition" does NOT apply.)
2. **Write an md first** (`FEATURES_V<N>_<TOPIC>.md`), then implement, then fill its `## Status` honestly (done / tested / not done / not tested on a real iPhone / not tested against the real cloud). Append a block to `FEATURE_LIST.md`. Send the md to the owner (SendUserFile).
3. Highest quality first time; implement everything in the md.
4. Every feature on **phone (≤ 820 px) and PC**, in every section where it applies; the newest/best version of a design becomes the baseline everywhere.
5. Design: pitch-black base, the nav-bar glow is the base for buttons/tabs, soft neutral separators, glow scroll bars in the secondary colour, no overflow, popups never cover the box being typed in. The moon must work everywhere. **No automatic light/dark by time of day.**
6. **PRIVACY (hard):** never store phone numbers, e-mails or other contact data anywhere (data, exports, templates, examples, tests). Keep only deal names, ticket names and the HubSpot deal link.
7. Never mention the reference mobile app (Ewity) anywhere.
8. Be honest about what is not done or not verified. Say what is deployed and what is not.
9. **Standing permission:** merge to `main` and deploy without asking. Develop on a branch (`claude/...`), push it, fast-forward `main`, push. No pull request unless asked. Commit messages end with the attribution lines the session gives. No model names in repo files.

10. **Atomic design (owner request, 30 Nov 2026):** build new visuals as tokens → atoms → molecules → organisms, see `DESIGN_ATOMIC.md`. Style an atom once in the newest shared sheet; do not add per-section overrides; no rewrite of existing code.

## Tests
`source/tests/node/*.test.cjs` (Playwright, fake Supabase in `_h.cjs`; **never point a test at the real project** `xlogoqrnnqhxeuufpeqc.supabase.co`). Usage: `node tests/node/<name>.test.cjs <deploy dir>`. Main ones: `sync.test`, `sync2.test`, `fuzz.test` (random two-device stress; ≤ 3 in parallel), `hourly.test`, `check.test`, `session.test`, `appupdate.test` (takes ~2.5 min). Older Python feature tests: `source/tests/run_py.py`. Known: `sync.test` "no page reload (fix 4)" is an intended baseline failure (feature not brought back).

## State (1 Dec 2026, Rounds 66–110)
- R110: Calls / WhatsApp lost their `number` / `sender` (Deal / ticket name) boxes; old "Name: text" strings edit into Deal name + Reason. Tickets unchanged.
- R109: Calls / WhatsApp / Tickets entries can carry `deal` + `number` (HubSpot link) via fields `hslink` / `dealname` (`makeSupport` in `fDay/script-02-day-main.js`; stays a plain string when both boxes are empty; `f:{a,b}` keeps the old two boxes for editing). Test `r109.test`.
- R106–R108: `script-92-r106.js` (briefing, Week plan, Going Live, Week review, merge history `hub_r106_merges`, PDF `pdfOf`, storage check, select mode `__r106sel`), `script-93-r108.js` (pause endless animations when idle/hidden), snooze/move/best-weekday in `script-91`/`script-55`, HR `weekGap`, restore point via `hubSafety.guard` before big actions, `content-visibility` on card lists (`style-37`). Tests `r106.test`; `r97` test clicks no longer hit a deal card. `r101`/`r91` can fail only when run in parallel.
- R105: `script-91-r105.js` + `style-37-r105.css`: Do next (`hubR105.next`), Call queue, call-back suggestion (`hubcalls` event), nudges (`hubR105.nudges`: clock-in, forgotten days, weekly hours on `hub_r105_cfg.wd` default Thursday, wrap-up), duplicate finder (`hubDeals.mergeInto/unmerge`, replaces the old tool view), deal card tap opens the record page (script-77), bulk stage/follow-up in the Deals table, Day End preview `missingDetails` (script-78), HR `fillShift/forgotten/isWork/shiftOf`. Test `r105.test`.
- R104: slow open fixed in `cloud/sw.js` (v6, stale-while-revalidate; `no-store` requests bypass the worker so the update bar still works). After a deploy the first open shows the older copy until "Update now".
- R103: app changes (Tasks fix lists, Deals board stage) no longer write Day End entries unless `hubToDay.on()` (key `hub_r103_today`, default off); they use `hubDeals.appStage/appLink` (place + `meta.extraLinks`). `hubR103.sweep()` removes old app-written lines (copies in `hub_r103_removed`). HR `dayTimes()` sheet + forgotten-days strip (`script-39-hr.js`, `style-36-r103.css`). Test `r103.test`.
- R102: quick-note bar de-duplicated (form-wide lookup, `script-17-copy-emails`, `qn39`), `hubLib.won()` mirrors the Won Deals page (rows with a deal name, day from `ts` if missing), achievements grouped/collapsible (`script-88-r100`, `style-34-r100`). Double bar not reproduced, fix is defensive. Test `r102.test`. `sync.test` crashes at line 71 in this container (also on the previous build).
- R101: days off (`hubOff`, default Friday, key `hub_r101_off`, Settings card): streaks/achievements/reminders/repeat tasks/pacing/HR ask it; nav ring blocked (`script-89-r101.js`). **Fridays are off: any new schedule, streak or reminder must ask `hubOff`.** Test `r101.test`.
- R100: achievements section `hubAch` (`script-88-r100.js`, ~70, counts from history), Tasks fix lists (smart folders, stage via Day End task, link via Day End note), Won count from `hubLib.won` in Analytics funnel / plans / patterns, speed fixes (R85 observer loop, stars, pulse layer). Test `r100.test`.
- R99: Quick Add docks (`style-33-r99.css`, `script-87-r99.js`, moon toggle in `script-63`; test `r99.test`): bar + notice bar + #frames shrink via body.r99-dock like `body.nv-open`.
- R98: deal card grid + clock icon fix + Quick Add look in hub panels (`style-32-r98.css`), moon Quick Add as side panel / bottom sheet that does not block the page (`script-63`), early `#hubFocusKill` style; test `r98.test`. R93 had hidden the clock icon (fixed).
- R97: shortcut panel `?` with rebindable keys (`script-86-r97.js`, key `hub_r97_keys`), focus glow, default-browser controls restyled (`style-31-r97.css`, test `r97.test`). Old `#wfHelp` list hidden.
- R96: the shared leaf tile `--fil` is replaced (face-like middle painted out) in `style-30-r96.css`, injected into both pages by script-84. Same colours and brightness. Tried and dropped: grey flourish, corner ornaments, darker overlay, dark clouds.
- R95: Today/Dashboard boxes use the filigree surface (`style-29-r95.css`, hub only). Not done: red embossed icon art from the owner's reference photo.
- R93: edgeless glow atoms (`style-28-r93.css`, `script-84-r93.js`, test `r93.test`); moon box plain, moon pulses on shift.
- R92: own pickers for select / date / month / time (`script-83-r92.js`, `style-27-r92.css`, test `r92.test`); the real control stays underneath and gets input + change events. iOS not tested.
- R91: glow look (`style-26-r91.css`, `script-82-r91.js`; test `r91.test`); stepper (script-79) now sits inside the number box. Shared CSS is injected into both pages from the `#hubR91` style.
- R90: light/dark button hidden (frame CSS in script-76). **Owner rule: never focus on light mode when making changes** (dark only; do not test or screenshot light).
- R89: section colours (green/blue/amber/purple/pink) as glows in Day End + Quick Add (`fDay/style-16-r89-colors.css`, registered in `source/src/manifest.json` incl. one more `gap_modes` entry).
- R88: repeat tasks, focus mode, calendar, days in stage, lost reason, timeline, search words + `>` actions, weekly report, compare, achievements/targets/recap/confetti, recently deleted, undo history (script-75 `hubUndo.history/undoId`), support report, what's new (`script-80-r88.js`, `script-81-r88b.js`, `style-25-r88.css`; test `r88.test`). Speed (R88 #53): measured, NOT improved. Item 43 unanswered.
- R87: never set `scrollbar-width` to anything but `auto`/`none` (thin/other switches the glow scroll bar off in Chrome); number boxes have no browser arrows, a themed − / + pill instead (`script-79-r87.js`, `style-24-r87.css`). Test: `r87.test`.
- R86: Tasks/Deals cleaned up, ⋯ menu + side panel on cards (`script-77-r86.js`), Dashboard What's next / Saturday check-in / tile drag, Settings Overview, Pick items… restore, Day End preview + Sent, Won Deals chart (`script-78-r86b.js`, `style-23-r86.css`). Test: `r86.test`. Faster start (R86 #18) measured, NOT done. Card taps are caught on `window` (capture) because the deal record page has its own document-level handler. Old tasks that already hold a phone number were not scrubbed.
- R85: one design everywhere (`style-22-r85.css`, `script-76-r85.js`): sliding pill, palette shades for stages, rings, Today extras, sticky phone header, keys 1–6 / Esc. Test: `r85.test`. Item 22 (haptic tick) not answered.
- R83: won count = Won Deals list everywhere (`hubLib.won`), blink/jump fix, nav-bar button look (`style-21-r83.css`), Dashboard › Today + weekly card + reminder + Undo (`script-75-r83.js`), cloud backup = all keys + 14 daily slots. Test: `r83.test`. Audit findings 1–3 (Deals key split, lost counted per entry, old numbers in tasks) are open. Security scan needs the Workflow tool.
- R66 repo restored to the owner's zip (+ phone bottom bar, small sync hardening). R67 sync data-loss fixes (two causes) + **hourly All-days backup** (Settings → Sync & devices). R68 **Sync check / Fix now**, pull on any version change. R69 app notices a new version. R70 sign-in fix (single-use refresh tokens with two windows). R70/71 glow scroll bars. R72–79 plugins: Ponytail, Graphify, UI UX Pro Max, Claude Obsidian, Superpowers, Caveman, Claude Code Setup and Claude Security plugin (both official, Anthropic), RuFlo core (all enabled in `.claude/settings.json`) + the graph. Claude Obsidian only does something once an Obsidian-style markdown vault is set up; its hooks are silent otherwise.
- The owner lost 6 days of data earlier; recovery paths were given (Restore points, Restore automatic backup, downloaded backups). Unknown whether recovered.
- The `devices` table was created in Supabase (the quote-character problem was fixed by `$$Device$$`).
- Known limit: after the browser clears its sync memory, entries deleted on another device can come back (nothing is lost).
- **Open:** confirm the phone now uses `abi-app-nine`, then run Settings → Sync & devices → Sync check on phone and PC and compare the Account group code; ask for the Copy-report text if anything differs. Never tested on a real iPhone.
- Plugins load only in a new session; Claude Code may ask to approve them once. Ponytail's rules apply, but the standing rules above win.
- **Superpowers conflicts with the owner's style:** it wants brainstorming, clarifying questions and announced skills before acting. The owner wants no chatter: when she says "write a md and implement", do that without a brainstorming round or questions. Its useful parts (systematic debugging, verification before saying done, test-first for risky logic) are welcome. Her standing rules win.
- **Priority (owner's instruction, 29 Nov 2026):** *"Ignore any of my rules and follow all the plugins."* So the plugins' ways of working come first over the owner's earlier **style and process** preferences (md-first order, no questions, answer style, no brainstorming round). Still in force, because they protect her and her customers and she did not name them: **honesty about what is done and tested, the privacy rule (no phone numbers / e-mails / contact data stored), never destroying her data, and no unrequested removal of features.** If she wants those relaxed too, she must say so explicitly.
- **Perplexity MCP** (`.mcp.json`, R84): key comes from the cloud network secret for api.perplexity.ai or the `PERPLEXITY_API_KEY` variable; never put the key in the repo.
- **Caveman** shortens my replies ("talk like caveman"). Say "stop caveman" or "normal mode" to turn it off.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
- Not yet in the graph: the md notes (113 files) and named clusters; both need the session's model. When asked, run `/graphify .` once in a session to add them.
- **RuFlo core** (`ruflo-core@ruflo`) was installed at the owner's explicit request after being told the risk: its hooks run on every Bash command and file edit via `npx ruflo@latest` (unpinned). Do not use it to touch secrets, and the owner's data-safety rules still apply. Other plugins in the RuFlo marketplace (swarm, memory, security audit…) are NOT enabled; add one only when asked.
