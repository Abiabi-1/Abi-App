# Round 70 – Glowing, on-theme scroll bars; "Your session ended" fixed

Request (29 Nov 2026): *"I want all scroll bars to emit a little light and be on theme. Like the secondary color instead of black. And it keeps signing me out now saying session expired. I do not need that. It did not do that before. Could you implement a fix for it?"*

## 1. Scroll bars
- **Colour:** the theme's **secondary colour** (the one the palette calls "accent 2"). It follows whatever palette you pick, in the top bar, the Day End Report and Won Deals.
- **Light:** the bar is a thin, bright core that fades softly to both sides, so it looks like a thin light, not a flat grey stick. Hover and drag make it brighter.
- Same look on vertical and horizontal bars, in dark and light themes.
- **Width:** 11 px (was 8 px), so the glow has room. The track stays invisible.
- **What I took out:** a few lists (the Deals / Tickets / CRM boards, the HR sub-menu, the ticket drop-down) asked the browser for its own thin bar, in the primary colour. Chrome ignores a custom bar in that case, so these lists did not get the glow. I removed those requests, so every list has the same bar.
- **Firefox:** it can't draw a glow, so it gets a thin bar in the secondary colour.
- **iPhone / Android:** the phone draws its own scroll indicator on touch screens, and the browser doesn't let a page change it. So on the phone you won't see the glowing bar; on a PC (and on a tablet with a mouse) you will.
- Bars that were already hidden on purpose (the tab strips, the phone bottom bar) stay hidden.

## 2. "Your session ended" – the cause and the fix
**Cause (found and reproduced):** the cloud gives you a sign-in that lasts one hour, and a "refresh token" that can be used **only once** to get the next one. When the app is open in **two places at once** (the installed app plus a browser tab, or two browser windows), both share one saved sign-in, and both try to renew it at about the same time. The second one uses the token the first one already used, is refused, signs itself out **and deletes the saved sign-in for both**. In the test, the old app did exactly this.

**Why "it did not do that before":** in Round 67 I made the app renew the sign-in earlier and more often, so that the live connection doesn't go quiet. That made this overlap far more likely.

**Fix:**
1. Before it renews, a window now looks at the saved sign-in and uses a newer one if another window already renewed it.
2. If the cloud refuses a renewal, it takes the other window's newer sign-in, or waits a moment and tries once more.
3. It only signs you out when the saved sign-in itself is refused, and even then it never deletes a newer saved sign-in that another window made.
4. A window also picks up the other window's new sign-in right away, and when you come back to the app.

Nothing else about signing in changed. If you sign out yourself, or use "Sign out" on another device, it works as before. If you still see the message, it means the cloud really did end the sign-in (for example you changed the password or pressed "Sign out all other devices"), and I'd need to know when.

## Status
**Done, merged into `main` and pushed.** Not tested on a real iPhone, and not against your real cloud.

| Part | State |
|---|---|
| Glowing secondary-colour scroll bars (hub, Day End, Won Deals) | Done. Checked on a rendered screenshot in Chromium: glowing red core fading to both sides, vertical and horizontal. Not checked in every palette or in the light theme by eye; they use the same colour variable as the rest of the palette. |
| Phone scroll bars | Not changeable: the phone draws its own (see §1). |
| "Your session ended" | Fixed. The test opens two windows that share one sign-in against a cloud that accepts each token once: **the old app signs window 2 out and deletes the saved sign-in; the new one stays signed in in both.** |
| Earlier tests (check, sync2, sync, hourly) | Pass on the final build. |

**What I could not confirm:** that two windows are what signed you out. It is the cause I could reproduce. If the message comes back, tell me when and which device.
