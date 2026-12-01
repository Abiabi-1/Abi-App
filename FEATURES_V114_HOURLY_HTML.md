# Round 114 – hourly HTML report of all days, always replaced, never duplicated

Owner: make sure an HTML report of all days is saved every hour and replaced each time, not duplicated.

## What was already there (checked)
- Every hour (while the app is open) the "All days" report is saved **as text** on the device and in the cloud. It **replaces** the previous copy (one slot on the device, one "latest" row per device in the cloud, a 14-day rotating set and one "fullest copy" row), so nothing piles up.
- It was **not** an HTML file, and nothing was written to a file on its own. The only download was a manual Settings button (.txt / .json) whose file name carries the date, so a repeated download made `name (1).txt` copies.
- A web page cannot silently overwrite a file in Downloads. Chrome and Edge **on a computer** can, if you pick the file once; phones (iPhone, Android browsers) cannot.

## What changes
1. **HTML report** of all days: a readable page (title, saved time, days / entries, the full report). Settings → Sync & devices → Download gets **Report (.html)**; the file name is always `day-end-all-days.html` (no date), so a new download replaces the old name instead of adding a dated copy.
2. **Automatic file (computer, Chrome / Edge):** Settings → Hourly backup → **Choose file…** once. After that, every hourly backup rewrites **that same file** with the latest HTML (replace, no duplicates). **Write now** and **Change file** buttons; shows the last written time. If the browser asks for permission again (after a restart), a small notice with one **Allow** button appears; one tap and it writes.
3. **Phones / other browsers:** the Settings row says plainly that the browser cannot replace a file by itself; the app keeps the latest report ready (replaced every hour) and **Report (.html)** downloads it with the fixed name.
- Nothing is removed or renamed; the text and data downloads stay as they were.

## Status
- Checked: the existing hourly backup already replaces in place (device: one slot; cloud: one "latest" row per device, one "fullest copy", 14 rotating daily rows) – `hourly.test` still passes (one row, no growth after repeated backups).
- Done: HTML report builder; **Report (.html)** download with the fixed name `day-end-all-days.html`; "Hourly HTML file" row in Settings → Sync & devices (Choose file…, Change file…, Write now, last written time); hourly rewrite of the chosen file (computer Chrome / Edge); an "Allow" notice when the browser asks for permission again; plain explanation on phones. Built and deployed.
- Tested (fake cloud; the file picker is faked in the test): `r114.test` ALL OK – nothing written before a file is chosen; choosing writes the HTML once; later backups rewrite the same file (still one page, not appended) and show the newest data; permission lost → no write + Allow notice → Allow writes; download name is fixed and the body is the report; txt / json downloads keep their dated names; cloud rows do not grow; Settings rows; phone-style browser shows the explanation and no choose button. `hourly`, `check`, `session` pass.
- Not done / not verified: the real browser file picker and its permission prompt were not run (Playwright cannot drive them) – please try once on the computer; the chosen file can only be rewritten **while the app is open** (a web page cannot run when closed); on phones there is no way to replace a file by itself – the app keeps the latest report and Report (.html) downloads it with the same name (the phone's browser may still add "(1)" to a repeated download name – that is the browser, not the app). If the browser cannot store the file choice, you pick the file again after a restart. Not tested on a real iPhone.
