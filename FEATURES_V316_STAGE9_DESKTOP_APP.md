# V316 - Stage 9: Windows desktop app (started)

## Built
- `source/desktop/` Electron shell: opens the live site in its own window (single instance), keeps links to other sites in the browser, shows an offline page, saves every download and backup into `Documents\AbiApp`, menu entry "Open backup folder", `window.abiDesktop.save/list/openFolder` for page code. Installer via `npm run dist` (electron-builder, Windows NSIS).

## Status
- Code written and syntax-checked only. NOT built into an .exe (no network here for npm, and this is a Linux box), NOT run, NOT tested on Windows.
- You build it on the PC: install Node.js, open a terminal in `source/desktop`, `npm install`, `npm start` to try, `npm run dist` for the installer.
- NOT done: reading and writing the app's own data as local files (it still lives in the browser store and the cloud), automatic daily backup into the folder, auto-update, app icon.
