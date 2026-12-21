# Codex + Claude workflow (shared)

- Roles: Codex writes proposals and code on `codex/<topic>` branches from the latest `main`; Claude reviews, builds, tests, copies the root files and deploys. Only Claude pushes to `main`.
- Before work: read `CLAUDE.md` and `AGENTS.md`. Hard rules there win (only add and fix, privacy, honesty, phone + PC, dark only).
- One task, one md: `FEATURES_V<N>_<TOPIC>.md` with a `## Status` that separates done / tested (headless, fake cloud) / not done / not tested on a real device.
- Handoff: Codex pushes the branch and names it to the owner. Claude checks the diff (`git diff main...codex/<topic>`), builds to a fresh folder, runs the named tests ONE AT A TIME, then merges and deploys.
- Read-only audit before big shop work: list the runtime catalogue (`hubR312.items`), check each item has a painter (`hubR349.has`), check each slot in `CATS` / `SO` (script-116) and the showroom `CS` sizes (script-145).
- Real-device checks (frame time, Safari crash, Stormheart) can only be done by the owner on the phone: see `REAL_DEVICE_CHECKLIST.md`.
