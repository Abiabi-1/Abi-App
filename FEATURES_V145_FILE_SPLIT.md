# FEATURES V145 — splitting the single file, and keeping a one-file copy

Round 145. The app is one `index.html` of 3.92 MB. This round moves the code out into separate files
that your phone can cache, keeps a single self-contained file as a backup (your choice), and leaves
the way open for the storage move that needs it.

## First, a correction

I told you three times that the cold start was **6.1 seconds**. That was wrong — the number came out
of a script of mine that included its own four-second `sleep`. Measured properly:

| | |
|---|---|
| first paint | ~0.4 s |
| app usable, nothing cached | ~2.0 s |
| on reload | ~1.3–1.7 s |

I also cannot measure the service worker here at all: service workers need HTTPS or localhost, and
the test server is plain HTTP on a made-up hostname, so it never registers and every test load
re-downloads everything. **Your real repeat opens are probably already faster than anything I
measured, and I don't know by how much.**

So this round is **not** sold as a speed fix. Two things justify it, and neither depends on a timing
measurement:

1. **Every deploy currently makes every device re-download 3.92 MB.** One changed line, the whole
   file. That is a fact about the build, not a measurement.
2. **The storage move needs it.** Your data has to be read out of IndexedDB *before* any code looks
   at it, and that cannot happen while everything sits in one file that runs top to bottom as it
   downloads. This is the blocker, and clearing it is the real reason to do this now.

## What the file is made of

Measured on the built file:

| part | size | share |
|---|---|---|
| 113 `<script>` blocks | 2.36 MB | 60% |
| the two embedded pages (`srcdoc`) | 1.06 MB | 27% |
| 52 `<style>` blocks | 0.49 MB | 12% |

## What moves, and what must not

**The scripts move.** All 113, concatenated in exactly their existing order into a handful of files
with the content hash in the name (`app-03.a1b2c3d4.js`).

**The styles stay inline this round.** They are only 12% of the bytes, and pulling them out risks the
cascade: this app settles specificity fights by document order and by the `:not(#id)` trick, so
re-ordering stylesheets could change how it looks in ways a test would not catch. Not worth 0.49 MB.

**Sixteen style blocks could never move anyway.** `script-84-r93.js` copies shared sheets into both
embedded pages by reading `getElementById(id).textContent` — `hubR93`, `hubR96`, `hubR97`,
`hubFocusKill`, `hubR100`, `hubR101`, `hubR112`, `hubR117`, `hubR118`, `hubR128d`, `hubR135`,
`hubR140s`, `hubR140c`, `hubR143s`, plus `hubR92`. If those became external files, the lookup would
return nothing and both embedded pages would lose their styling. I checked every block id against
every line of JavaScript: **no script block is read that way**, so the scripts are safe to bundle.

My first two attempts at that check were wrong — one missed that `script-84` looks the ids up through
a variable, the other matched the template's own `id=` declarations and claimed almost everything had
to stay inline. The number above is from the third, correct check.

**The two embedded pages stay as they are.** Moving them out of `srcdoc` into their own files would
take another 1.06 MB out, but it changes when the frames load, and a lot of code assumes the current
timing. That is its own round.

Expected result: `index.html` **3.92 MB → about 1.56 MB**, with 2.36 MB in files that only change
when the code in them changes.

## How the bundling preserves behaviour

Order and position are what matter for scripts, so:

- Scripts are grouped only where they are **already adjacent** with nothing between them. Where a
  `<style>` or markup sits between two scripts, that is a bundle boundary, and the bundle is placed
  exactly where its run was. So nothing moves earlier or later relative to anything else.
- Bundles use a plain `<script src>` with no `defer` or `async`, so they still run in order at that
  point in the page, exactly as the inline blocks did.
- Bodies are joined with a newline, a semicolon and a newline, so a block that ends without a
  semicolon cannot merge into the next one.
- The build runs `node --check` on every bundle it writes. Inline blocks fail independently today; a
  bundle fails as a whole, so a syntax error must be caught at build time rather than in your face.
- The ten scripts that sit before the embedded pages keep their own bundles, so they still run before
  that markup is parsed.

## Caching and the update bar

- `vercel.json` gets headers: the hashed files `immutable` for a year, `index.html` never cached.
  Safe because the content hash is in the filename — a changed file is a new name.
- `sw.js` goes to v7: cache-first for the hashed bundles, unchanged handling for `index.html`.
- The existing update check still works. It compares `meta[name=app-build]` in `index.html`, and the
  stamp is computed over the final HTML — which now contains the hashed filenames, so changing any
  script still changes the stamp and still raises "Update now". The button already unregisters the
  service worker and clears every cache before reloading, so an update cannot leave you on a mix of
  old and new files.

## The one-file copy

You asked to keep one. The build also writes **`index.full.html`**, the same app with everything
inlined, exactly what ships today. It is not what the site serves; it is a single file you can email
to yourself or keep as a backup, and it opens on its own from `file:` like the current build does.
It is written to the deploy folder and to the repository root.

## Files

- `source/tools/build.py` — new `split()` step and the `index.full.html` export.
- `vercel.json` — cache headers.
- `source/src/cloud/sw.js` — v7.
- `source/tests/node/r145.test.cjs` — new.

## Status

**Done and tested in this container (headless Chromium, fake cloud):**

- **The split is done.** `index.html` **3.92 MB → 1.56 MB** (−60%). 2,408 KB moved into **23**
  content-hashed files. Every file the page asks for exists, every one parses under `node --check`,
  and no stale bundles are left behind.
- **The first load got faster, which I did not expect.** Median of 5 cold loads, same seeded data:
  app usable **1,989 ms → 1,691 ms, about 15% quicker**; first paint unchanged (332 → 320 ms). A
  shorter 3-run sample said 35%, so treat 15% as the honest figure and the spread as noise. The
  smaller page parses sooner and the bundles download in parallel. Total bytes on a first load are
  unchanged (~4 MB), as expected — the saving is on later loads, which I cannot measure here.
- **The embedded pages were not touched.** Their content is escaped inside the `srcdoc` attributes,
  so the split never saw their scripts. Asserted in the test (A6b).
- **The sheets the frames need are still inline** and still reach the Day End frame at runtime
  (checks B1 and E3). This was the most likely way to break the app and it is covered both
  statically and live.
- **The update bar still works:** both copies carry the same build stamp, and `appupdate.test`
  passes against the split build.
- **`index.full.html` is produced**, 3.92 MB, loads no bundles, same build stamp — your one-file
  backup, written to the deploy folder and the repository root.
- `sw.js` is at **v7** and serves a hashed bundle straight from the cache without re-checking it, so
  an open no longer re-validates 23 files.
- `vercel.json` now sets the hashed files `immutable` for a year and `index.html` never-cached.
- `r145.test.cjs`: 17 checks, all passing. Regressions green: `r144`, `r143`, `r142`, `r141`, `r140`,
  `r136`, `r134`, `r128`, `r122`, `r119`, `check`, `sync2`, `session`, `hourly`, `appupdate`.
- **`CLAUDE.md`'s build instructions were corrected.** They said to copy `index.html`, `sw.js` and
  `manifest.webmanifest` to the repo root. Following that now would ship a **broken app**, because
  the 23 `app-*.js` files would be missing. I changed that line; it was wrong rather than merely
  out of date.

**Not done / not verified:**

- **The caching benefit — the main reason for this round — is unverified by me.** Service workers
  need HTTPS, my test server is plain HTTP, so the service worker never registers in any test I can
  run. I am reasoning from the mechanism (content-hashed names, `immutable` headers, cache-first in
  `sw.js`), not from a measurement. Worth checking on your phone once this is live.
- **Not tested on a real iPhone**, and not against the real cloud.
- **Old bundles are deleted on each deploy.** If a device is holding a stale `index.html` *and* has
  lost its cached bundles, it would ask for files that no longer exist. In practice the service
  worker caches the page and its bundles together, and the "Update now" button clears both before
  reloading, so the window is small — but it is not zero, and I would rather you knew.
- **23 requests instead of 2** on a first load. Fine over HTTP/2 and good for caching, but it is a
  real change.
- **The styles did not move** (0.49 MB still inline), by choice, to protect the cascade.
- **The two embedded pages did not move** (1.06 MB still inline). That is the next 27% and it needs
  its own round, because it changes when the frames load.
- **This does not make the storage move safe on its own.** It removes the blocker: the boot sequence
  can now load data before the app code runs. Actually doing that is the next round.
