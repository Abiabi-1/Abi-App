# Round 119 – plan details stay safe, and can be edited in Deals

Owner: when I add a task / call for a deal that is already in the Won Deals tracker, it must never override the plan details. If I tick "already in Closed Won All", don't let me add plan details. In the Deals section let me see and adjust the plan details.

## What was checked (found in the code)
- Won Deals tracker (`script-03`): the deal = the FIRST Closed Won All entry; later ones go into its history and never change its plan. **Gap:** a Closed Won All added for an EARLIER day/hour became the deal and replaced the plan.
- Deals overview (`script-13` `deals()`): **the plan shown was the plan of the LATEST entry that had one** (a later task/call overrode it), and a merge also replaced it.
- "Already in Closed Won All" only kept the entry out of the tracker; plan boxes stayed open and plan data was still saved on it.

## What changes
1. **Tracker:** a deal already in the tracker keeps its own Closed Won All as the deal, even if an earlier-dated one is added (`dmGroups`).
2. **Deals overview:** plan details = the first entry that has them; later tasks/calls and merges never replace them; entries marked "already in Closed Won All" never count.
3. **Already in Closed Won All:** ticking it hides and clears plan / billing / price / MVR / registers (Day End blocks and Quick Add), and nothing of that is saved on the entry (tasks, calls, WhatsApp, tickets). Moving a deal to Closed Won All on the Deals board when it is already in the tracker adds the entry as "already in Closed Won All" without plan details.
4. **Deals overview, edit:** deal record page → new "Plan details" (plan, billing, extra registers, USD, MVR; price auto-fills as in the new-deal form). Saved on the deal's own Closed Won All, so Won Deals shows the same. Undo. By-hand deals are edited in place. Deals not Closed Won All yet show a short note instead.

## Status
- Done and tested (`r119.test`, PC + phone, made-up data): later task/call and backdated Closed Won All do not change the plan (tracker and Deals overview); "already in Closed Won All" hides/clears plan boxes and `makeTask` stores no plan; Plan button + Plan details form saves to the Won Deals tracker and the Deals overview shows it.
- Regression all OK: r116, r111, r112, r109, r105, r103, r102, r100, r106, r88, hourly, check, session.
- Not done / not verified: undo of a plan edit not tested; old entries that already carry a plan AND "already in Closed Won All" keep their data until edited (not scrubbed); the Deals table / cards show the plan but are not editable in place (edit via the record page Plan button); not tested on a real iPhone or the real cloud.
