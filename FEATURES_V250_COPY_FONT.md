# R250 - Copy buttons paste in the chat font

## What
Every copy button now puts two formats on the clipboard: plain text and formatted text whose font is a clean sans-serif (Segoe UI, then system UI, Arial). Rich editors (mail, Word, Docs, many chat boxes) paste it in that font; plain boxes still get plain text. Covers deal name, HubSpot link, entries, reports (all buttons that use the clipboard API or the hidden-box copy command).

## Not changed
Selecting text by hand and copying stays plain text only (R214/R216). No contact data is stored or added; only the copied text is wrapped.

## Status
- Done: wrapper in `hub/script-112-r214-plaincopy.js` (hub + Day End + Won Deals).
- Tested: real Chromium clipboard read-back (plain + html for writeText and the hidden-box path; hand selection stays plain); tests r214, r216, r123 pass.
- Not tested: a real iPhone, and pasting into the actual chat app. The font only shows where the destination accepts formatted text; Claude's own web chat font is not installed on a PC, so a system sans-serif is used.
