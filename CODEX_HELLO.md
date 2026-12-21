# Repository setup check

## Status

- Read `AGENTS.md`, `CLAUDE.md`, `CODEX_SETUP.md`, and `CODEX_FIRST_TASK.md`. Reviewed `source/tests/node/r343.test.cjs` and its `_h.cjs` harness before running the browser test.
- Built commit `c931d9f7267cf5d8b61cbf73639e952a22e27194` from `main`. From `source/`, `python3 tools/build.py --deploy /tmp/dcodex` succeeded and wrote 25 JavaScript bundles to the temporary build.
- From `source/tests/node/`, `node r343.test.cjs /tmp/dcodex` finished with `ALL OK` after installing Playwright's matching Chromium headless shell and running outside the shell sandbox. All checks passed at the 1366 px desktop and 390 px phone viewports.
- The test ran with cloud sync disabled. A real phone, production Supabase, and the wider test suite were outside this check.
