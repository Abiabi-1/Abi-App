# R134 – One ticket over many hours + WhatsApp/Email ticks in Quick Add

## 1. A ticket that takes several hours counts once per day
- Same ticket = same hidden `tid` (set by the **Continue** button), else same HubSpot link, else same text (case/spacing ignored). Works for old entries too – nothing to redo, nothing is changed in saved data.
- Every hour keeps its own entry, so the report shows all the time spent.
- First entry shows a purple `× N hours` chip; later ones show `continued`. Hour header: `Tickets 1 +1 cont.`
- **Continue** button on each ticket entry: copies it into the current hour (other day: next hour) with the same ticket id.
- Counted once per day (a ticket on two days = 1 on each day): Day End report text (per-hour label `Tickets Attended: 1 (+1 continued)`, each continued line ends `(continued)`, first line `(Ticket continues at 10:00 AM)`), Totals, day/period/month reports, Activity breakdown (types), Excel summary, Dashboard Today / weekly tiles (`hubTk`), r83 weekly numbers, Compare.
- Not changed on purpose: Tickets page (separate ticket list), "entries" totals used for hours/streaks.

## 2. WhatsApp + Email icons with ticks in Quick Add
- Quick Add (type Task): one line right under the Deal stage row: WhatsApp icon + tick, Email icon + tick.
- Icons light up from the note while typing (green = sent words such as "WhatsApp sent", rose = "unable to WhatsApp"; same words the entry list uses).
- The tick = "already sent": tap to toggle ✓ / ✗ / off. It is saved with the entry (`tk`) and shows on the entry as before.
- PC + phone. Existing Contact shortcut chips stay below.

## Status
- Done: all of the above, built.
- Tested: `r134.test` (see result in FEATURE_LIST.md).
- Not tested: real iPhone; real cloud. Matching is exact-after-cleaning: a ticket retyped with different words counts as a new ticket (use Continue).
