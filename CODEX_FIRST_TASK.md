# First task for Codex (paste into Codex)

You are working on Abi's repo `Abiabi-1/Abi-App`. Read `AGENTS.md` and `CLAUDE.md` first and follow them exactly.

Task 1 - safe check only, no app changes:
1. Create the branch `codex/hello` from the latest `main`.
2. Run the build: `cd source && python3 tools/build.py --deploy /tmp/dcodex`.
3. Run the test `cd source/tests/node && node r343.test.cjs /tmp/dcodex`.
4. Create `CODEX_HELLO.md` in the repo root. It must say: which files you read, the build result, the test result, and anything you could not run (say so honestly, do not guess).
5. Push the branch `codex/hello`. Do not push to `main`. Do not touch root `index.html`, `sw.js`, `manifest.webmanifest` or `app-*.js`.
6. Reply with the branch name and the result.

If you cannot run the build or the tests, stop and say why.
