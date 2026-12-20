# R338 – Windows app keeps its data in local files

## What
In the Windows app (Electron shell `source/desktop/`) the app data no longer lives in the browser storage. It is held in memory and written to one file per key in `%APPDATA%\<app>\store`. A copy of the store goes to `Documents\AbiApp\auto-backup\<date>` once a day (last 7 kept). The web version (phone, browser) is unchanged.

## How
- `desktop/main.js`: file store (`abi:kvload/kvset/kvdel/kvclear/kvready/storefolder`), atomic writes (tmp + rename), daily copy.
- `desktop/preload.js`: `window.abiDesktop.kv`.
- `hub/shim-idb.js`: when `abiDesktop.kv` exists, reads and writes use the in-memory copy; writes go to disk in batches (300 ms); storage events are sent to the other pages; the real browser storage keeps only an index (key names, small values). First start copies the existing browser data (and IndexedDB spill) into the files, then marks the store ready.
- `hub/script-00b-storage.js`: IndexedDB mirror switched off in the app (the files replace it).

## Status
- Done and tested (Playwright, fake file store): first-start copy, writes/deletes batched to the files, big values not kept in the browser storage, keys/length/enumeration, storage events hub<->frame, reload reads from the files, no page errors. Test `r338`. Browser path re-checked: `r115`, `r336`, `r337` pass.
- `r147` "phone layout starts while something is spilled" fails, also on the build before this change.
- NOT tested: a real Electron / Windows build (no Electron here), real disk speed, upgrade of a real install.
- NOT done: the app still opens the live web address, so it needs internet for the app files (data is local). Bundling the app files for offline use is a separate step. A menu item to open the store folder is not added.
- You must rebuild/reinstall the Windows app: `cd source/desktop && npm install && npm run dist`.
