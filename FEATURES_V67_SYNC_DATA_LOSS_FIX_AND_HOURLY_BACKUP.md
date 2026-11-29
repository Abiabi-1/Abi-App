# Round 67 – The sync data-loss bug found and fixed; the All days report backed up every hour

Request (29 Nov 2026), with a photo of Settings → Sync & devices: *"There is a sync issue still present. … And I have lost 6 days of data now. I want it to be backed up into the system via an all days report every hour. And I want the file to be replaced every hour so it won't get too full. And I want you to find the sync issue and fix it."*

## 1. The sync problem – how I found it
Last round I could not make the sync fail with hand-written scenarios. This time I wrote a **random stress test** (`source/tests/node/fuzz.test.cjs`): two devices on a fake cloud (never your real one), 16 random steps each time:
- add an entry on a random day, delete one;
- go offline, add something, come back online;
- reload;
- the browser clears its stored database (what Safari and Chrome apps do for sites not opened for a while), then reload.

The Day End is changed the way the app itself does it. At the end, both devices must hold **exactly** the entries that were added and not deleted.

**On the app you had (Round 55 / the zip): 5 of 6 runs lost entries.** Two real causes, both of which can lose days of work:

1. **"Use the cloud data" threw away everything this device had not sent yet.** This is the dialog "Your cloud already has data". It appears when a device signs in again, or the browser cleared its stored copy of the sync state. Choosing "Use the cloud data (recommended for a new device)" **replaced** this device's data with the cloud copy. Work done offline, or since the last send, was deleted. Then the cloud copy won everywhere, so the other device lost it too. That is how days of data disappear on both devices.
2. **When a day became empty, an entry deleted on one device came back, or a changed day overwrote the deletion.** The Day End drops a day with no entries left. The merge then treated "the day is gone" as "nobody touched it" and kept the other device's whole copy of that day, including the entries that had just been deleted.

(The "device list needs one more step" message in your photo is something else: the optional `devices` table is missing in your cloud. It is not the cause. How to add it is in §4.)

## 2. The fixes (sync engine only: `script-10-cloud-sync.js`)
| # | Fix |
|---|---|
| S1 | **Both choices in "Your cloud already has data" now keep everything.** "Use the cloud data" means: the cloud wins where the two disagree, and anything that exists only on this device is **added**, not thrown away. A copy of this device's data is also kept in the browser (`hub_preconnect_v1`). |
| S2 | **A deleted day stays deleted.** When one device removed a whole day (or a list) and the other changed it a little, only what was really added or changed survives. Deleted entries no longer come back. |
| S3 | **A safety record of the last synced version of each key is also kept in the browser's normal storage.** If the browser clears its database, the app still knows what was synced, so a deletion isn't mistaken for an addition and the dialog doesn't come back. |
| S4 | **If an update from the cloud would leave this device with fewer Day End entries, this device is backed up first** (§3). |
| S5 | **The live connection gets the refreshed sign-in token and is checked when the app wakes up** (before: it could go quiet after about an hour or after the phone slept). |
| S6 | **Every save also raises the version itself**, so two devices saving at the same time are noticed even if the cloud's own counter is missing. |
| S7 | A small save sent while the app is closing is allowed to finish. |

**Result of the stress test, same 16-step random runs:**

| | Runs that lost entries |
|---|---|
| Your zip (Round 55) | 5 of 6 |
| With the fixes | **0 of 12** |

**What is still possible, and I want to be honest about it:** if the browser has cleared its sync memory **and** this device had unsent changes **and** some entries were deleted on the other device in the meantime, those deleted entries can come back after the question. Nothing is lost, but you may have to delete one again. This happened in 3 of the 12 runs. It can't be told apart from "added on this device" without the memory the browser cleared.

## 3. The hourly backup
- **Every hour** the app makes an **All days report** (the same text as Day End → All days → Copy) and saves it together with the data needed to rebuild it (the Day End and the Won Deals).
- It is saved:
  - **on this device** (`hub_hourly_v1`), and
  - **in the cloud**, in one row for this device.
- **The file is replaced every hour**, in place, so it never grows. The cloud keeps at most **two rows per device**:
  - the latest backup;
  - **the fullest copy** that was replaced when the data got smaller. This is the protection against exactly what happened to you: if the data ever shrinks, the full copy is still there, and later hours don't overwrite it with smaller ones.
- The normal sync never downloads these rows, so they can't slow it down.
- **Where to see it:** Settings → Sync & devices → **Hourly backup**:
  - last backup time, days and entries;
  - **Back up now**;
  - **Download** the report (.txt) or the data (.json);
  - **Restore from a cloud backup** (shows the latest and the fullest copy of every device).

  Restoring only **adds** what is missing (days, entries, Won Deals); nothing that is there now is removed, and the current data is backed up first.
- It runs even when you are not signed in (on this device only). The first cloud backup happens about 45 seconds after the app opens, then every hour.

## 4. Recovering the 6 days you lost
I can't reach your data from here. These may still hold it, so try them **on the phone and on the PC, before using the app much more**:
1. **Tools → Restore points…** keeps a snapshot per day (the last 6) on each device. If one is from before the loss, restoring it brings the days back.
2. **Tools → Restore automatic backup**, and any **backup file** the app downloaded when you answered "Your cloud already has data" (the dialog says it downloads one first). Look in the Downloads folder for a `.json` backup file (the **Restore** button in the top bar reads it).
3. **Another device that has not synced yet.** If one device is old and hasn't been opened since before the loss, do not open it online. Turn off its internet first, open the app, and use Backup to save a file.

To add the missing **devices table** in the cloud (so the device list works): Supabase → SQL Editor → paste the part of `schema.sql` that starts with `-- Round 46: devices` and run it. It is safe to run again.

## 5. Not changed
Everything else is exactly as in your zip: the pages, the phone bottom bar from Round 66, all features.

## Status
**Done, merged into `main` and pushed** (GitHub Pages / Vercel publish from `main`). Not tested on a real iPhone, and not against your real cloud (all tests ran on a fake cloud).

| Part | State |
|---|---|
| Sync fixes S1–S7 | Done. Random two-device test, 12 runs: **0 runs lost any entry**; 9 ended exactly right; 3 only brought back entries that had been deleted (the limit in §2). Your zip: 5 of 6 runs lost entries. |
| One more fix found while testing | A device that was only opened (it holds just the app's built-in starter days) counts as empty when it first connects, so the starter days are not pushed into your cloud. |
| Hourly backup | Done. Tests: one replaced row per device, the fullest copy kept when data shrinks, restore adds only what is missing, the Settings panel. All pass. The row format was tested only on the fake cloud; real Supabase should accept it (same table, same calls as normal sync), but I have not seen it there. |
| Other sync tests | `sync2` passes. `sync`: passes apart from the known Round 64 check for a feature that was not brought back. |
| Page opens, no errors | Yes. `sw.js` cache name `dayend-v4` as in Round 66 (new `index.html` is picked up on update). |
| Your 6 lost days | I cannot recover them from here; see §4. |

**What I still don't know:** whether the data loss you had came from exactly these two causes. They are the ones I could reproduce, and both are fixed. If something goes missing again, tell me which device and what you did just before.
