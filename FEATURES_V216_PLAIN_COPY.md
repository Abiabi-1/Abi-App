# R216 - copied text: default font (second pass)

Owner report (12 Dec 2026): text copied from the app pastes in an odd, non-default font.

## What is known
- The app loads two web fonts (JetBrains Mono, Sora). When text is copied by selecting it on the page, the browser puts the styled HTML (those fonts) on the clipboard, so other apps show the odd font.
- R214 already puts only plain text on the clipboard for that case. It is live, but it only takes effect after the open app has updated ("Update now").
- All Copy buttons and chips already write plain text (checked in code: `writeText`, and a hidden textarea as fallback).
- I could not reproduce a remaining rich-text path in a headless browser, and I could not reach the owner's Chrome or iPhone to test the real clipboard.

## Changes (only adds)
1. The plain-text copy listener now runs in the capture phase on `window` as well, so no other handler can get in first. It also handles `cut` (text cut from a non-typing area) and dragging selected text out of the app (drag also carries styled text).
2. The first time a page runs it logs nothing and stores nothing; no contact data is touched.
3. Test `r216.test.cjs`: copy, cut and drag events in the hub, Day End and Won Deals frames carry only `text/plain`.

## Status
See the end of this file.

## Status (12 Dec 2026)
- Done and deployed: capture-phase listeners for copy and cut, plus drag-out, in the hub, Day End and Won Deals (`hub/script-112-r214-plaincopy.js`).
- Tested (headless Chromium, simulated events): `r216.test` and `r214.test` pass; r123 and r194 (copy buttons) still pass.
- NOT tested: the real clipboard on a real iPhone or in the owner's Chrome, and pasting into WhatsApp / HubSpot. I could not reach her Chrome from here.
- If the odd font still shows after "Update now", the source may be somewhere else: tell me which app you paste into and what you copied (a Copy button, a deal name, the report, or selected text).
