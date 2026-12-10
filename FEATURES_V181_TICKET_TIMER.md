# R181 - Ticket timer (Start / Pause / Continue later / Finish / Reopen) + ticket type picker

Source: owner request 10 Dec 2026 (pasted text). Decisions where the text left room are marked **(decided)**.

## 1. What is added (Quick Add > Ticket, Day End)
Under the stage row of the Ticket form, a strip in the clock look (`.clk-strip`: buttons left, editable time chips right).

**Buttons** (only the ones that make sense show):
| State | Buttons |
|---|---|
| no ticket yet | Start |
| running | Pause, Finish |
| paused | Continue, Continue later, Finish  (Continue later sits between Pause and Finish) |
| name matches a closed ticket (and no paused one) | Start, Reopen |
| name matches a paused ticket | Continue (instead of Start) and the rest of the form fills itself |

**Time chips** Start / Pause / Finish: tap to edit (same time dialog as clock in / out). Empty Pause/Finish chip on a running ticket: tap = pause / finish at that time. Shows total time too.

## 2. Behaviour
- **Start**: needs a ticket name (type + deal name). Creates a ticket record (status open, session starts now) and puts a ticket entry, without note, into the hour it started. The form stays on screen with the times. While it runs, every hour that has started gets the entry (checked every 30 s, also on reload). **(decided)** if the PC is closed, hours are filled when the app is opened again (up to now).
- **Note / deal / link / stage edits** while the ticket is attached update every hour entry.
- **Pause**: closes the session, hours are filled to the pause time. **Continue later**: clears the form like Add (ticket stays paused). **Continue**: new session starts now, entries extend to the new hours. **Finish**: closes the session, status closed, form clears.
- A ticket over many hours/days = one ticket (`tid`, existing R134 rule): counted once per day everywhere.
- Closed tickets cannot be continued. **Reopen** turns a closed ticket into a paused one; then its name autofills + Continue. Closed tickets with the same name can still be started as a new ticket.
- Only paused tickets autofill. Match is by ticket name (type + deal name without its `[TAG]`), typed in the Type box or composed from the two boxes.
- Time data lives in the day object (`day.tt[id]`, on the day the ticket started), so it syncs with the day data. Entries sit in the hour slots like normal ticket entries (`tid`, `tt:1`).

## 3. Ticket type picker
Button at the end of the Type box opens a pop-down (scrollable, fits the screen, opens below the box or above if there is no room, never over the box):
Demo (Online Demo, Physical Demo), Support (Online Support, Physical Support, AnyDesk Support), Product List, Setup (Physical Setup, Online Setup), Hardware Delivery, Printer Setup (Online Printer Setup, Physical Printer Setup), Training (Online Training, Physical Training). Main category = tick; small arrow at the end opens its sub categories; any number can be ticked and unticked with one click. A main and its own subs exclude each other.
**Format** `[A/B]`: items in the category order above; the first one is written in full, a later one drops the Online/Physical/AnyDesk word when it equals the first one's: Physical Demo + Physical Support = `[Physical Demo/Support]`, Physical Demo + Support = `[Physical Demo/Support]`, Online Demo + Online Support = `[Online Demo/Support]`, Demo + Support = `[Demo/Support]`. **(decided)** order follows the category list (the text gave `[Support/Demo]` once and Demo-first in the other examples).

## 4. Ticket name
Ticket name = type tag + deal name without its own leading `[TAG]`: deal `[SIGNUP] Abi` + type `[Online Demo]` = `[Online Demo] Abi`. Used as the entry name in the hours and in the report. Pasting `[Online Demo] Abi` into the Type box keeps only `[Online Demo]` there (the deal box is filled with `Abi` only if it was empty). Selecting or pasting only `[Online Demo]` gives the same name. Plain typed types (no brackets) work as before.

## 5. Report
Day End report (single day, week/month period): new section **Ticket time** listing each timed ticket of the day: name, time that day, status; if it spans days: per day + total.

## 6. Not included / limits (stated up front)
- Deleting a running ticket's hour entry by hand: it is put back at the next 30 s check (pause/finish the ticket first).
- Editing one hour entry's text by hand does not change the others (use the Quick Add note while attached).
- Hub Reports section and Analytics do not show ticket time yet.
- Tickets are timed in the Day End frame only; the Deals/Tickets hub pages show the entries as usual.

## Status
- **Done and tested headless** (`r181.test`, 31 checks, all pass): picker (7 categories, sub arrows, tick / untick, format rules, scroll + fits, closes outside), paste of a full ticket name, Start / Pause / Continue later / Continue / Finish / Reopen, entries in every covered hour with one `tid`, note sync to all hours, autofill only for paused tickets, closed = Reopen, report section with per-day + total, normal Add with a picked type. Regression: r134, r174, r175, r109, r111, r113, r123 pass (r112 still has its old R175 expectations).
- **Lag check** (headless, running 6 h ticket + typing in Quick Add): 56 frames over 50 ms in 14 s, max 229 ms, same range as the earlier baseline (headless is paint-bound). Not measured on a real device.
- **Not done / limits**: see section 6 (hub Reports / Analytics do not show ticket time; a hand-deleted hour entry of a RUNNING ticket comes back at the next 30 s check; editing one hour entry by hand does not change the others). Time chips only edit the current/last part of a ticket. No Finish edit after the ticket is closed (use Reopen).
- Not tested on a real iPhone, not against the real cloud. Time is only filled while the app is open (catch-up on open).
- Files: `fDay/script-31-r181-tickets.js`, `fDay/style-19-r181-tickets.css`, small hooks in `fDay/script-02` (badge, report) and `fDay/script-04` (name on Add).
