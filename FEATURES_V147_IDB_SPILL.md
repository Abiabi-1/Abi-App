# R147 – Data beyond the 5 MB browser limit (IndexedDB spill)

## What changes for the user
Nothing on screen. When the saved data gets too big for the browser's 5 MB localStorage, the app no longer fails: the keys that do not fit move to IndexedDB (hundreds of MB). While everything fits, nothing is moved and the app starts exactly as before.

## How (design)
- `source/src/hub/shim-idb.js` is the FIRST script of the page. It wraps `localStorage.getItem/setItem/removeItem/clear` (hub and both embedded pages). All other code is unchanged and still calls localStorage.
- `setItem` tries localStorage first. On "quota exceeded" the key is "spilled": value kept in memory, written to IndexedDB (`hubData` / `kv`) in the background (batched, also when the page is hidden/closed), and a tiny stub stays in localStorage so key listing / counting still works. The small list of spilled keys is stored in `hub_idb_spill` (hidden from the app: reads null, cannot be overwritten).
- Start-up: when spilled keys exist, the app scripts and the two pages wait (inline scripts are marked `type="text/hub-gate"` by `tools/build.py`, `data-srcdoc` for the frames) until the data is back from IndexedDB, then run in the same order. When nothing is spilled they run at once, in the same order.
- If the spilled data cannot be read, the app does NOT start (it would see empty data and could overwrite it): a black screen explains it, with "Try again". Nothing is deleted.
- A spilled key whose IndexedDB write did not finish still has its older value in localStorage; start-up uses that rather than losing the key.
- Backups, cloud sync, restore points and the IndexedDB mirror read the real values through the same calls.

## Honest limits
- Writes of spilled keys reach IndexedDB a moment later (≈ 40 ms; flushed when the page hides). A crash in that moment loses that last change only.
- Two open windows do not live-share spilled keys (no browser "storage" event for them); a reload picks them up.
- The code still builds one big text for the day data on every save, so very large data can still feel slower; splitting days into separate records is a possible second step (not done).
- Not tested on a real iPhone (private mode / low storage on iOS may refuse IndexedDB: then the app behaves as before until the limit is hit, and shows the "could not open" screen if spilled data cannot be read).

## Status
- Done: shim, build gating, frame shim, tests `r135.test` (12 MB value, from hub and from Day End page, reload, remove, day data > 5 MB).
- Tested: `r135.test` passes (also phone layout while spilled). Regression: sync, sync2, check, session, hourly, r115, r92, r117, r128–r134 and older feature tests pass; r86 has 2 failures that the previous build has too (phone drop-on-column, Saturday card).
- Found and fixed on the way: delaying the calm / privacy / links scripts made the phone layout stop working; those three stay ungated (`tools/build.py`).
- Not tested: real iPhone, real cloud.


## Status after merging with main (R141 + R145)
- Bundles: gated runs are `<script type="text/hub-gate" data-src=app-NN.js>`; `__hubGo` fetches them in parallel and runs them in one go. Scripts with an `id` are gated too (left ungated they ran at parse time, before the gated scripts they wrap: that dropped the Analytics wrapper from the `hubShow` chain). Still ungated on purpose: `window.__r88e=` collector and `script-70/71/74`.
- Only events that really happened are replayed (`DOMContentLoaded` / `load`), tracked from the head.
- Tested on the merged build, same result as main's own build: `r147`, `r145`, `r133`, `r134`, `r100`, `r101`, `r83` (1 old failure), `r85`, `r98`, `r99`, `r141`, `r143` (test probe no longer waits: `hubDark` re-applies the look every 700 ms for 20 s after start), `sync`, `sync2`, `fuzz`, `behaviour`, `hourly`, `r115`, `r132`; `r86` Saturday card check fails on the current date (date-dependent; main's build crashes earlier in that test); `check`, `r106`, `r126`, `r137`, `r87` fail the same as on main.
- Test helper note: `r141` seeds in every frame; fine on this build.
- NOT tested: a real iPhone, the real cloud, a very slow device (hydrate waits for IndexedDB before the app starts).
