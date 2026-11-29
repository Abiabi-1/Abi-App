# Round 69 – "It does not update or sync": the app now notices a newer version

Request (29 Nov 2026): *"It does not update or sync."*

## 1. What I found
I can't see your phone, so I looked at how the app gets its own updates. **It never checked.** The page you have open stays the version it was when it opened. On a phone the installed app can stay open in the background for days, and the browser can also hand it a saved copy of the page for up to ten minutes. So after my fixes in Rounds 67 and 68 your phone and PC may still be running the **old** app, with the old sync problems, and nothing told you.

If the Settings → Sync & devices page on your phone has **no "Sync check" section**, that is exactly what happened.

## 2. What changed
- **Every published version carries a build stamp.** An open app asks the site for the latest page when it opens (after 8 seconds), whenever you come back to it, and every 10 minutes. If the stamp differs, a bar appears at the bottom: **"A new version of the app is ready. [Update now]"**.
- **Update now** refreshes the app's saved files and reloads it. Nothing in your data changes.
- The saved-copy file (`sw.js`) now always asks the site for the newest page instead of a copy the browser kept (cache name `dayend-v5`).
- Normal app use is not interrupted: only the bar appears, nothing reloads by itself.

## 3. What to do now (once)
Because the old app has no update check, **this one time you have to refresh by hand** on the phone and the PC:
1. **PC:** press Ctrl+Shift+R (twice).
2. **Phone:** fully close the app (swipe it away from the app switcher), wait a few seconds, open it again, and wait about 10 seconds. If the red bar appears, tap **Update now**. If you installed it to the home screen and it still looks old, open the site in Safari / Chrome, reload there, then reopen the home-screen app.
3. Check Settings → Sync & devices: there should be a **Sync check** section. Run **Check now** on both devices (Round 68).

From then on, updates arrive by themselves with the red bar.

## Status
**Done, merged into `main` and pushed.** Not tested on a real iPhone.

| Part | State |
|---|---|
| Build stamp + "Update now" bar | Done. Tested: no bar when the version is the same; the bar appears when a newer version is online; Update now reloads onto it. |
| `sw.js` asks the site for the newest page (`dayend-v5`) | Done. |
| Earlier tests (check, sync2, hourly) | Pass on the final build. |

**Limit:** the phone and PC that still run the old app cannot tell they are old, so the one-time manual refresh in §3 is needed. After it, updates announce themselves.
