# R339 – Windows app works offline, syncs when online

## What
- The installer carries the app pages. The app opens them from local files (own address `abi://app/`), no internet needed to start. Data stays in local files (R338).
- When online: every 3 h (and 15 s after start) the app compares the website's build with its own. A newer one is downloaded into a staging folder (all script files must arrive, otherwise it is dropped). Then a bar "A new version of the app is ready / Update now" shows; Update now, Ctrl+R or a restart switches to it. So web changes reach the Windows app without a new installer.
- Cloud sync: unchanged code. Changes made offline stay in the local files and are pushed when the connection is back (the existing sync queue, tested with offline phases in `sync2`).
- A new installer version (package version) drops the downloaded pages and uses its own.

## Files
`desktop/site.js` (file list, build id, download, promote, which folder), `desktop/prep-site.js` (copies repo-root app files into `site/`, run by `npm run dist`), `desktop/main.js` (`abi` protocol, `checkSite`, update bar, menu Reload promotes), `desktop/preload.js` (`applySite`), `desktop/package.json` (1.2.0, `extraResources`). Test `r339` (site.js helpers).

## Status
- Done and tested: `r339` (file list without external/`..` paths, offline = no error, incomplete download dropped, download to staging, promote, reset on new installer version).
- NOT tested: real Electron / Windows (no Electron here): the `abi://` address, the update bar, the installer build, cloud sign-in and sync from that address (Supabase must accept the origin; browsers are allowed by default), service worker (not used there).
- Not done: shell updates (the Electron part itself) still need a new installer or a GitHub release; web changes do not.
- First offline start needs the installer built AFTER the latest web deploy (`npm run dist` copies the current files).
