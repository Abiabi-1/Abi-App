# Codex setup (give this file to Codex)

Owner: Abi. Repo: `Abiabi-1/Abi-App`. Goal: Codex and Claude both work on this repo without breaking each other.

## Steps for Abi (phone or PC)
1. Open ChatGPT > Codex. Connect GitHub when asked. Choose the repository `Abiabi-1/Abi-App`.
2. Allow Codex to push branches (not to merge). Do NOT let it merge to `main`.
3. Open a new Codex task and paste the prompt in `CODEX_FIRST_TASK.md`.
4. When Codex says it is done, tell Claude the branch name (`codex/...`). Claude checks it, merges it, builds and deploys.

## Steps for Codex
1. Read `AGENTS.md`, then `CLAUDE.md`.
2. Work only on `codex/<topic>` branches from the latest `main`.
3. Edit only `source/`. Never touch root `index.html`, `sw.js`, `manifest.webmanifest`, `app-*.js`.
4. Never push to `main`.
5. Finish with the feature md (honest Status) and a `FEATURE_LIST.md` block.

## Who does what
- Codex: assigned features and fixes, on its own branch.
- Claude: builds, deploys, merges, checks Codex branches, owns the root build files.
- Abi: says who gets which task and approves.
