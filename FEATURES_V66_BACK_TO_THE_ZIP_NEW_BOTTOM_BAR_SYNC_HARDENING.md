# Round 66 – Back to the app in your `abi-deploy.zip`; only the bottom bar is new; sync hardened

Request (29 Nov 2026), with the new `abi-deploy.zip`: *"Is everything the same? Even the mobile app, everything should be the same as before except the bottom navigation bar. Write a md after checking thoroughly. Put everything back to this point. … There is a syncing issue right now that needs to be fixed. Just start from this point and replace what's already in the repository with this one. I'll tell you what to improve from there."*

## 1. Is everything the same? – No. What I found
| | Your zip (Round 55) | What was in the repository / on the site (Rounds 64–65) |
|---|---|---|
| Day End Report and Won Deals | Two embedded pages | Merged into the main page (my Round 64 "one whole app" runtime) |
| Sync engine | The app's own | Changed in several places (Round 64), including a "reload while the app is in the background" step |
| Phone bottom bar | The Round 50 dock | A new bar (text tabs) |
| Other code | – | A 116 KB larger file; Round 56's moon-tab change |
| Test results | – | Rounds 64/65 had compared them against this app; but you've told me the result is a regression, so the comparison was not enough |

Your zip's `index.html` is **byte-for-byte the same** as the first zip you sent me (Round 55, 25 Nov), so nothing changed on your side.

## 2. What I did
1. **The repository is replaced by the app in your zip.** The site files at the repository root are identical to the zip, with one exception: the new phone bottom bar (§3) and the sync hardening (§4). Everything else was checked as identical (§5).
2. **Its source is in `source/`.** I rebuilt your zip from the source project and it came out **byte-for-byte identical**. To make it identical I had to take out Round 56 (moon always findable), which was in the source but is not in your zip. Round 56 is not applied; say if you want it.
3. **Nothing was deleted for good.** The rebuild, the "one whole app" version (Round 64) and the audit (Round 65) are on the branch `backup-before-round66`. Their mds are in `docs/rebuild-history/`.
4. The private hand-over file (`CLAUDE.md`) is kept out of the repository.

## 3. The bottom navigation bar (phone ≤ 820 px only)
- The only change to the look: the bottom bar is the copy of the top bar. Text tabs, the active tab white with the soft red glow, badges, small icons for the actions, and Quick Add as the red button.
- It is a separate style block (`source/src/hub/style-20-phone-bar.css`) added after all the others, and only for phone width. Remove that block and the app is again exactly your zip.
- Bar height: 64 px, as Round 49 says.
- The PC is untouched.

## 4. Sync
- I could **not reproduce a sync problem on your zip's engine** with a fake cloud and two devices. The scenarios tested:
  - Day End entries and times, changes on both devices at the same time;
  - a Won Deal added on one device;
  - a change made while the other device is offline, and a deletion made then;
  - the same entry edited on both devices;
  - typing on one device while the other saves;
  - Safari clearing its database.

  All of these pass (`source/tests/node/sync.test.cjs` and `sync2.test.cjs`).
- So the problem you see is probably something I can't see from here. **Please tell me what happens** (for example: changes from the phone don't show on the PC, things disappear, the same entry twice, the "Update ready" bar, a login question, "Sync problem"), and on which device.
- Meanwhile, I added the small fixes that address how phones really behave. They were the safe ones from Round 64, all in the sync engine only:
  - **The live connection gets the refreshed sign-in token and is checked when the app wakes up.** Before, it could go quiet after about an hour or after the phone slept, and then updates only came every 6 seconds or not at all.
  - **A tiny safety record in the browser's own storage.** If Safari clears its database (it does for sites not opened in a week), the app still knows what was synced, so deleted entries don't come back and the "your cloud already has data" question doesn't return.
  - **A small save sent while the app is closing is allowed to finish.**
- **Not included from Round 64:** the changes that needed the sections to live inside the main page (merge-on-save for the sections, in-place redraw).

## 5. Checked
- **Pixel comparison of all 8 sections** on PC 1280 px and phone 390 px, same data and time, your zip against the new build:
  - PC: **0 different pixels** in all 8 sections.
  - Phone: the only differences are in the bottom bar area.
- **The feature tests of the rounds that touch the phone bar and the phone layout** were run on both builds. Results are in the Status.
- **Sync tests**, both files, on both builds: results in the Status.

## Status
**Done, merged into `main` and pushed.** GitHub Pages and Vercel publish from `main`. Not tested on a real iPhone.

| Part | State |
|---|---|
| The repository = the app in your zip | **Done.** The icons, manifest and `schema.sql` are byte-identical to the zip. `index.html` differs from the zip only by the phone bar block and the sync hardening (93 changed lines, checked by comparing the two files). `sw.js` has the cache name bumped to `dayend-v4` so every device picks up the new version. |
| Its source builds your zip exactly | **Done.** Byte-identical, with Round 56 taken out (§2). |
| Pixel comparison, PC | **0 different pixels** in all 8 sections. |
| Pixel comparison, phone | Differences **only in the bottom bar area**. |
| Feature tests (13 tests: phone bar, phone layout, header, moon, typing, HubSpot link rounds…) | Run on your zip and on the new build: **no differences**. |
| Sync tests | Both files pass on the new build, apart from one Round 64 check that is about a feature that was **not** brought back (redrawing the Day End without any reload). |
| The page opens with the sign-in screen, all 8 tabs, no errors | Yes (cloud blocked in the check). |

**What I need from you:** what exactly goes wrong with sync (see §4). I could not make it fail on your zip's engine, so a guess could change things you don't want changed.
