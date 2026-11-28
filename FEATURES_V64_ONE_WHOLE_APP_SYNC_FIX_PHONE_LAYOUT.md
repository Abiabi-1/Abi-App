# Round 64 – Your app, exactly as it is, made into one whole app: sync fixed, and the rebuild's phone layout

Request (28 Nov 2026), with `abi-deploy.zip`:
- *"Make this into a fully fledged app first. Exactly the way it is."*
- *"Remake the separate sections to be one whole app."*
- *"I want the sync issues to be resolved along with whatever else."*
- *"Make sure all the features are intact and any additional feature is added properly without removing anything."*
- *"I love the mobile app implementation that was made … implement it without remaking the whole thing. Only remake anything to be a whole app."*

Your answer to my question: "the mobile app implementation" = **the rebuild's phone layout**.

## 0. The base
- The base is **your app itself**: its source project, which builds the same `index.html` you sent. It is not a rewrite.
- Every section, button, look and feature on PC stays exactly as in your file.
- The source project is one round newer than the zip. Its only extra is Round 56, "Moon always findable": the moon goes back to a visible spot if it ends up off screen. That is an addition, so it stays.
- From now on the source project lives in the repository (`source/`). Every change is made there and built into the site files.

## 1. One whole app (no more embedded pages)
**Today:**
- Day End Report and Won Deals are two separate pages embedded inside the main page (two `iframe`s).
- Each has its own copy of the styles and code, and they talk to the main page through glue code.
- That is the "separate sections".

**Now: one page, one document.**
- Day End Report and Won Deals are built straight into the main page as two sections. Each keeps its own look, so their styles don't mix with the rest.
- Their code runs in the main page, sharing one memory, one storage and one navigation. Their layout, sizes, scrolling, pop-ups, Quick Add and moon behave as before.
- The main page's existing code keeps working unchanged, because each section still offers the same handles the old embedded pages had.
- Settings changes (palette, calm mode, privacy, links) reach the sections at once. Updates from sync no longer need a page reload (§2).

## 2. Sync – the old problems, fixed inside the old engine
These are the root causes found in Round 57 §3, now fixed in your app's own sync code:

| # | Problem | Fix |
|---|---|---|
| 1 | Changes from the other device disappeared again: a section held an old copy in memory and saved it back over the new data | Before a section saves, it first takes in the latest saved data (merge on save). Incoming cloud changes are put straight into the open sections, so their memory is never stale. |
| 2 | Deleted items came back after Safari cleared its database | The merge "base" copy is also kept in local storage, so a deletion is still recognised as a deletion. |
| 3 | Entry times moved to the wrong entries | Each Day End entry and its time are merged together, as one unit, instead of as two loose lists. |
| 4 | Updates waited for a page reload, or the "Update ready" bar appeared | With one whole app, the sections update in place. There are no reloads and no waiting while you type. |
| 5 | Live updates stopped after about an hour | The live connection gets the refreshed sign-in token and reconnects by itself, also after the phone wakes up. |
| 6 | "Your cloud already has data" appeared again | It is gone with fix 2, because the base copy survives. |
| 7 | Changes made just before closing could stay unsent | Unsent keys are remembered in local storage and sent at the next start, as well as on leaving the app. |

No database change and no SQL to run. Same table, same keys, same sign-in.

## 3. The rebuild's phone layout (phone ≤ 820 px only; PC untouched)
- **Bottom bar = an exact copy of the top bar:**
  - text tabs, borderless, with the glowing active tab;
  - the section tabs scroll sideways, and the active one is kept in view;
  - Search, Smart text, Menu and the other right-side items sit at the end;
  - Quick Add is the one filled red button;
  - your hide / reorder choices still apply.
- **Compact pages, as in the rebuild:**
  - one row of controls per page that doesn't wrap;
  - data boxes in one row that scrolls sideways;
  - sheets open from the bottom;
  - bigger tap targets (≥ 30 px);
  - no sideways page scroll.
- Notices sit above the bottom bar. The moon stays above the bar and stays findable.
- Day End Report and Won Deals keep their own look on phone.

## 4. Nothing removed
- Every feature in `FEATURE_LIST.md` stays.
- The rebuild's separate files (`app/`, `next/`) stay in the repository, unused, as a reference.

## 5. Deploy
- After testing, everything is merged into `main` and pushed. Per your hand-over notes, GitHub Pages and Vercel publish from `main` by themselves.
- The site files at the repository root are rebuilt from `source/`.

## Status
(filled in after implementation)
