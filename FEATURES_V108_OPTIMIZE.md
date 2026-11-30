# Round 108 – optimize the app

Measured first (own scripts, fake cloud, phone width, 120 days of data), then only changes that measure better. Nothing is removed.

## Findings (before)
- Opening: the page is 3.7 MB; since R104 the saved copy opens at once, the download happens in the background.
- Idle: scripts use almost nothing; the browser's own painting of always-running CSS animations is the cost (about 25 % of a core in a software-rendered test).
- Start-up: ~1.8 s of scripts, with several 100–180 ms blocks.

## Changes
1. **Idle pause:** after 60 s without touch / mouse / key (or when the window is in the background or loses focus) only the *endless* glow, star and pulse animations pause in the hub and both pages (one-time fade-ins are never touched); any input resumes them at once.
2. **Cards below the screen skip work:** Deals, Tasks and Lost cards use `content-visibility: auto` with a reserved height, so opening a long list does less style and layout work.
3. **Tried and dropped:** stripping CSS comments and spaces in the build saved only 1.3 % of the download (gzip), not worth the risk, so it is not in. The page size is mostly script and embedded images; splitting it into lazy pieces is a bigger change and is not part of this round.

## Status
- Done: idle pause of endless animations (`script-93-r108.js`), `content-visibility` for Deals / Tasks / Lost cards.
- Measured (own scripts, phone width, software-rendered headless browser, so numbers are relative): idle work per 6 s with animations running 1.70 s → 0.72 s paused (105 endless animations held); opening the Deals board with 200 deals four times: style work 15.8 s → 5.1 s, total 17.8 s → 7.5 s.
- Tried and dropped: CSS minify in the build (-1.3 % gzip only).
- Not done: splitting the 3.7 MB page into lazy pieces; start-up scripts (~1.8 s) not changed. Real-phone speed not measured.
- Tests: all round suites run; r97 test updated (its click landed on a deal card, which now opens the full record); r101 failed only when run in parallel with others and passes alone.
