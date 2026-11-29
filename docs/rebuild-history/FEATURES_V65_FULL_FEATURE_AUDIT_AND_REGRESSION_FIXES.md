# Round 65 – Every round's features checked against the app as it is now; every regression fixed

Request (28 Nov 2026): *"You have regressed this app a ton. Go through all the mds in the repository and check if all the features are in place. If not, write a md and implement. Don't stop until you are done."*

## How the check is done
1. **The feature tests of every round.** The repository has 72 test files written over Rounds 2–56. Each one checks the features of its round's md: Day End, Won Deals, Deals, Tickets, Tasks, Lost Deals, Dashboard, Analytics, HR, Automations, Tools, Settings, sync, phone, palettes, moon and so on.
   - They were made for the old "embedded pages" app.
   - A small runner (`source/tests/run_py.py`) now lets every one of them run on the current app unchanged.
2. **Both builds are tested:**
   - the app exactly as you had it (`abi-deploy.zip`);
   - the app as it is now (Round 64: one whole app, sync fixes, phone bar).

   A test that passes on the old app but fails on the current one is a **regression**. Every regression is fixed in this round. Tests that already failed on the old app (the known stale ones listed in the hand-over notes) are reported separately, not hidden.
3. **Every md is read** (`FEATURES_V2` … `FEATURES_V64`, `FEATURE_LIST.md`). Features that no test covers are checked by hand in the browser, on PC 1280 px and phone 390 px.
4. Rounds 57–63 were the separate rebuild, which is no longer the app. Their features were mostly the old app's own, rebuilt, and are covered by step 1. Anything those mds promised that the old app never had is listed in §3.

## 1. Results – test suite, old app vs current app
All 67 feature tests (Rounds 3–56) were run on both builds: the app you had and the current app. The final run was made after the fixes in §2.

| | Result |
|---|---|
| Tests that give the **same result** on both builds | **66 of 67** |
| The one difference | Round 55 "typed link loses ?taskId" (phone). This check fails at random on **both** builds: it failed on the old app in the earlier runs and on the new app in the last one. Measured directly, the link cleaning takes the same time on both (≈ 0.46 s). Not a regression. |
| Tests that need the cloud switched on (cloud, sync, devices, Round 48) | Run on sync-enabled builds of both versions: **exactly the same checks pass and fail** on both. |
| PC look | Pixel comparison of all 8 sections: identical. The Day End differs only in 72 pixels of twinkling stars. |
| Phone look | Identical, except the bottom bar area: that is the rebuild's bar you asked for in Round 64. |
| Same-steps behaviour test (Round 64) | Identical on PC and phone: entries, calls, Quick Add, Smart text, Snippets, Won Deals, theme, moon hold, palettes, Day End Quick Add from anywhere. |
| Two-device sync test (Round 64) | All pass. |

**Checks that fail on both builds:** they were already failing in the app you had. Each one is explained in §3; none is a feature that went missing in the last rounds.

## 2. Regressions found and fixed
These were real, all caused by the Round 64 merge of Day End and Won Deals into the main page:

| # | What stopped working | Why | Fix |
|---|---|---|---|
| R1 | **Settings, snippets, phrases and other changes made in one part of the app no longer reached the others at once.** For example, a snippet made in the Snippets manager didn't expand in the Day End until a reload (Round 30 test). | When one page saved something, the browser told the other embedded pages, and many features relied on that. Inside one page the browser doesn't send that notice to itself. | The app now passes on every save exactly as the browser did: from the main page to the sections, from a section to the main page and to the other section. Changes from another tab still arrive too. |
| R2 | **Things that should hide when you leave the Day End or Won Deals stayed up.** For example, the sideways-scroll buttons. | The embedded page's own "window focus / blur" signals no longer fired. | The app now gives each section focus and blur signals: when you click or tab into it, when you leave it, and when the app loses focus. |
| R3 | **Code that reached a box by its `id` alone did nothing** (for example `fDeal` for the Won Deals deal box, Round 41 test). | In a page, every element with an id is also reachable by that name; the sections had lost this. | Restored for the sections. |
| R4 | **Phone bar was 58 px, smaller than the Round 49 rule** ("bigger than the old 56 px bar"). | Round 64's new bar used the rebuild's height. | Now 64 px (+ safe area), with bigger tap targets. The rebuild look is kept. |

**Speed:** startup on a quiet machine is the same as before, or slightly faster. Header buttons appear at about 1.1–1.25 s against 1.2–1.45 s before. The section stylesheets are now converted when the app is built, not on every start. Earlier slow readings were caused by running four test browsers at once.

## 3. Features from the mds that are not in the app (and what this round does about them)
I read every md (V2–V64) and `FEATURE_LIST.md`.

**Rounds 57–63 (the rebuild).** Their "missing feature" lists (Smart text, Snippets, HR tabs, Tools, Automation Studio, Dashboard builder, App lock, Jump to …) were things the *rebuild* lacked. They are all in your app, and a check confirmed the main ones are present: Settings, HR, Search, Backup, Snippets, palettes, Automations, message tasks, Tools, the moon, Day End Quick Add from anywhere, Today, Clock and Colours. Round 62's design was rejected by you in Round 63, so it is not wanted. Round 64's parts are in.

**Checks that fail on both builds.** These features were changed on purpose in later rounds, or the test is out of date. They are not brought back, because bringing them back would undo your later decisions:

| Test | Why it fails (on both builds) |
|---|---|
| Round 46b / 46c "double numbers", Round 48 call-outcome/number buttons | Phone numbers were removed for privacy in Round 47; these features worked on numbers. |
| Round 49 filter "Ticked green …", "icon buttons wa / em / tk" | Round 51 redesigned the filter (2 × 2: WhatsApp, Email and a tick under each). |
| Round 33 / 35 / 38 chips in normal Day End entries; Round 45 "tick buttons hidden until hover" | Round 51: the quick-note, call-outcome and contact shortcuts are only in Quick Add. They are there (checked); the tick buttons are always visible. |
| Round 46 "Settings in the Tools menu", "8 groups"; Round 31 "no emoji in the Tools menu" | Round 49 moved Settings next to Colours. The emoji check is on the stale list in your hand-over notes. |
| Lost Deals / Tickets / Tasks "click Excel / list / folder bar" | Round 51/52 moved these into "Filters & more" and the folder drop-down. Checked present on both builds: the Excel export, the List view and the folder drop-down. |
| Round 7 "renewal-due rule made a task", cloud "without keys: only a Sync set-up button", Round 48 "blank config" | On the stale list in your hand-over notes. The cloud keys are built in since Round 51. |
| Round 11 "search not full width", Round 14 "night sky off at first", Round 26c "grey palette red border" | Same on both. The grey-palette border turns grey a moment later (a 0.2 s colour transition); checked after 5 s, it is correct. |
| Round 34 "double tap hides moon", Round 39 "hold on ☾ tab" | Round 56 replaced the small ☾ tab with the labelled "Moon" tab (Alt+M); the moon can be hidden and brought back. |

Nothing from the mds that you kept is missing.

## Status
**Done, merged into `main` and pushed.**
- GitHub Pages and Vercel publish from `main`.
- Not tested on a real iPhone. Everything was tested in Chromium at PC 1200–1280 px and phone 390 px.

- The 4 regressions in §2 are fixed.
- The final comparison shows no other differences from the app you had, apart from the Round 64 phone bar you asked for.
- The test tools are now in the repository:
  - `source/tests/run_py.py` runs any old feature test on any build, without a web server and never touching the real cloud;
  - `source/tests/run_all_both.sh` and `source/tests/compare_runs.py` run every test on two builds and list the differences.

  The next round can use them to check for regressions in minutes.
