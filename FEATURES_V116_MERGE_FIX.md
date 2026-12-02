# Round 116 – deal merge and duplicate finder fixed

Owner: Deals merge is not working; the duplicate finder finds nothing and cannot merge properly.

## What I found (reproduced)
1. **Merges were being broken by the privacy clean-up.** A merge is saved as "this deal → that deal", where a deal's id looks like `222222222|island spa` (digits from its HubSpot link + the name). The clean-up that removes phone numbers from saved data treats those digits as a phone number and cuts them out of the **target** (it became `island spa`), so the target no longer matches any deal and the merge silently does nothing. The same happened to the "Not duplicates" list. This affected the Analytics → Review duplicates panel and every merge before this round.
2. **The finder only matched identical names or links.** Café / Cafe, double spaces, "Sunrise Hotel" vs "Sunrise Hotel & Resort", "Luna Cafe" vs "Cafe Luna" were never found.
3. Two separate duplicate tools (Tools and Analytics) with different rules.

## What changes
- Merges (and "Not duplicates") are saved in a shape the clean-up leaves alone. Old merges that were damaged are repaired when the app loads (matched by name when it is unique; ones that cannot be matched stay listed so you can undo them).
- **One finder everywhere** (Tools → Duplicate deals, Analytics → Review duplicates): groups by same HubSpot link (any link format), same name (ignoring capitals, accents, punctuation, extra spaces), and similar name (one name starts the other, same words in another order, or one letter off). Each group says why. Default "keep" is the deal that has a link and the most entries; you can pick another.
- Merge puts the others' entries, link and stage history under the kept deal, takes a restore point first, has an Undo, and is listed in Merge history. Merged deals disappear from the finder and from Deals; they stay merged after a reload, a sync and the privacy clean-up (tested with a reload).
- Not touched: the Won Deals page's own "Merge with another deal" (it worked in my test) and the data in Day End.

## Status
- Done: merge target saved as `{to}` (safe from the privacy clean-up); damaged old merges (target and/or key without digits) are matched back by name when unique and repaired on load; one finder everywhere (Tools and Analytics → Review duplicates both open it); groups by same link (any format), same name (capitals / accents / punctuation / spaces ignored), similar name (one starts the other, same words in another order, one letter off); default keep = has a link, then most entries; Not duplicates saved as `{id}`; "Merged deals" list with Undo; restore point before a merge. Built and deployed.
- Tested (fake cloud, PC + phone width, with a reload and a wait for the privacy clean-up): `r116.test` ALL OK – finds the pairs listed above; Merge takes effect at once and after a reload; the saved merge keeps its link digits; Not duplicates stays hidden after a reload; Undo from "Merged deals"; a damaged old merge is repaired. `r105`, `r106`, `r111`, `r100`, `r103`, `r88` pass.
- Why it was missed before: the earlier tests read the data right after merging, before the privacy clean-up ran; the new test reloads and waits.
- Not done / not verified: a merge that was damaged **and** whose target name is shared by two deals cannot be matched and stays as it is (undo it from Merged deals and merge again); the Won Deals page's own merge was not changed; Day End entries are never rewritten (a merge is a link between deals, undoable). Not tested with your real data or the real cloud.
