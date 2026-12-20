# Abi App - Windows desktop shell
Build on a Windows PC (needs Node.js): `cd source/desktop && npm install && npm run dist` -> installer in `dist/`. Test without installing: `npm start`.
It opens the live site in its own window (one instance), opens other links in the browser, and saves every download (including backups) into `Documents\AbiApp`. `window.abiDesktop.save(name, text)` writes a file there for page code.

## Data store (R338)
Data lives in `%APPDATA%\<app>\store` (one file per key). Daily copy: `Documents\AbiApp\auto-backup\<date>` (last 7). Rebuild: `npm install && npm run dist`.

## Offline (R339)
The installer carries a copy of the app pages (`site/`, copied from the repository root by `prep-site.js` when you run `npm run dist`). The app opens them from local files (address `abi://app/`), so it starts with no internet. Data is in `userData\store`. When online, the app checks the website every 3 hours and downloads a newer copy of the pages into `userData\site-next`; a bar "A new version of the app is ready" appears, press Update now (or Ctrl+R, or restart). Cloud sync (Supabase) works as in the browser: changes made offline are kept and sent when the connection is back. A new installer version drops the downloaded copy and uses its own.
Build: install Node.js, then in `source\desktop`: `npm install` and `npm run dist`; installer in `dist\`.
