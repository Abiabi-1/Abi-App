# Round 68 – Phone and PC not in sync; cloud data disappearing

Request (29 Nov 2026): *"Mobile app is not in sync with the desktop app. It has not been in sync properly for a long time. And cloud data is disappearing too. Could you write a md and fix all of this."*

## 1. What I can and cannot see
I cannot open your phone or your cloud from here, so I cannot tell which of the causes below hit you. I looked for every way the engine can leave two devices apart, fixed the ones I found, and added a tool that shows **exactly** where a device and the cloud differ, so the rest is no longer a guess.

## 2. What I found and fixed
| # | Problem | Effect | Fix |
|---|---|---|---|
| 1 | **A device only pulled a cloud row when its version number was higher than the one it remembered.** If a cloud row is ever re-created (a restore, a reset, a project change), its version starts again at 1. | The device **never** pulls it again. It looks synced and is not. That fits "not in sync for a long time". | The device now pulls when the version is **different**, higher or lower. |
| 2 | **An update could wait forever and you were not told why.** A half-typed box, a pop-up, the app being in use, or "Apply updates automatically" switched off holds an update back. While it waits, this device's own changes to that part are **also not sent**. | Phone and PC drift apart in both directions. | The "Update ready" bar now says **why** it is waiting. The new **Fix now** button sends this device's changes, brings in the cloud's and applies them at once. Nothing is removed on either side. |
| 3 | **No way to see the state.** | Every sync problem had to be guessed. | New **Sync check** (§3). |
| 4 | Round 67: two causes of lost entries (the "Use the cloud data" choice, and deleted days coming back). | Data could vanish on both devices. | Fixed in Round 67 (see its md). The hourly backup (every hour, plus a copy of the fullest version) protects against what is left. |

**On "cloud data is disappearing":** the app never deletes anything in the cloud. The only ways I found for data to shrink there are (a) one device saving a smaller copy over it (Round 67 fixed the two ways that happened), and (b) the Day End dropping a day that has no entries left. If you mean something else, for example a row missing in Supabase itself, tell me what you saw and where.

## 3. Sync check (Settings → Sync & devices → Sync check)
- **Check now**: for every part of the app (Day End Report, Won Deals, CRM, Follow-up tasks, Lost deals, Tickets, Smart text, Deals) it shows whether this device and the cloud **agree**, and if not, the counts on each side and why: *this device has changes not sent*, *the cloud has changes not applied here*, *both changed*.
- It shows an **Account group** code (the first 8 characters of the cloud space). **It must be the same on the phone and on the PC.** If they differ, the two devices are signed in with different accounts and will never see each other's data. That is the first thing to check.
- It shows why an update is waiting, whether the live connection is on, and whether automatic apply is off.
- **Fix now**: sends and brings in everything, compares every part by its content, applies it now, and shows the new result.
- **Copy report**: copies a short report (no names, e-mails or contact data) that you can send me.

## 4. What to do now
1. Open Settings → Sync & devices → **Check now** on the **PC** and on the **phone**.
2. Compare the two **Account group** codes. If they differ, sign out on one device and sign in with the same account as the other.
3. On the device that shows differences, press **Fix now**. Then **Check now** again.
4. If anything still differs or goes missing, press **Copy report** on both devices and send it to me.

## 5. Not changed
Everything else (pages, the phone bar, the Round 67 backup and sync fixes) is as before.

## Status
**Done, merged into `main` and pushed.** Not tested on a real iPhone or against your real cloud (fake cloud only).

| Part | State |
|---|---|
| Pull on any version change | Done. Tested: a cloud row re-created with a lower version number is pulled. |
| Reason shown for a waiting update | Done. Tested: a half-typed box blocks the update, the check names the reason, the part shows "cloud has changes not applied here". |
| Fix now | Done. Tested: the update is applied and every part then matches. |
| Sync check in Settings | Done. Tested on the page (result, Account group, Fix now). |
| Earlier tests | `sync2`, `sync`, `hourly` pass. Random two-device test: seeds 1 and 3 exact; seed 2 again only brought back an entry that had been deleted (the Round 67 limit); nothing lost. |

**What I could not do:** find out which of these hit your phone. Run the Sync check on both devices (§4) and send me the copied reports if anything still differs.
