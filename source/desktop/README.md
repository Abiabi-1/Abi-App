# Abi App - Windows desktop shell
Build on a Windows PC (needs Node.js): `cd source/desktop && npm install && npm run dist` -> installer in `dist/`. Test without installing: `npm start`.
It opens the live site in its own window (one instance), opens other links in the browser, and saves every download (including backups) into `Documents\AbiApp`. `window.abiDesktop.save(name, text)` writes a file there for page code.

## Data store (R338)
Data lives in `%APPDATA%\<app>\store` (one file per key). Daily copy: `Documents\AbiApp\auto-backup\<date>` (last 7). Rebuild: `npm install && npm run dist`.
