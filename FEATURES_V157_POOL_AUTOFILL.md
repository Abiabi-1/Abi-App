# R157 – Shared pool works for an empty account; autofill fills the stage; Smart text never shared

Owner (9 Dec 2026): the shared pool must work even if the other person has entered nothing; autofill must recognise any HubSpot link or deal name and fill the deal stage too; the only thing that must NOT sync is Smart text.

## Plan
1. Pool names carry the latest stage: `[name, link, stage, ts]` (old 2-item rows still read). Merge keeps the most recent stage. Stage text is cleaned like names (no contact data).
2. Pull does not depend on own data: first sync 8 s after start (was 45 s), re-sync when older than 2 min, and `hubPool.touch()` when a deal / link box is focused and the copy is older than 1 min.
3. Autofill (Day End + Quick Add): name match ignores case / spaces / punctuation; HubSpot link match as before; pool stage fills an empty stage box; a local deal with no stage takes the pool's stage.
4. Smart text phrases are no longer sent to or read from the pool (code removed from `sync`; card text updated). Phrases already in the cloud are left alone, never read.

## Status
**Done and tested:** `r157.test` (account with no data of its own joins, gets name+link+stage, new shared names arrive via touch(), typing a name or pasting a link fills link/name + stage, Smart text not sent) 8/8; `r154.test` updated (phrases no longer come in) passes.
**Not done / not verified:** not run against the real Supabase; `schema_pool.sql` still has to be run by the owner; only the first HubSpot link per deal is shared; the stage must be one of the app's stage names to fill the stage box; a stage is only as new as the sender's last Day End entry.
