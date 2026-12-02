# Round 124 – deal merger check: finds all duplicates, merging never loses entries

Owner: check the deal merger, fix what is wrong, make sure it finds all the duplicates for all deals.

## What was checked (made-up deals, every kind of duplicate I could think of)
Found and fixed:
1. **Links:** two links to the same deal written differently were only matched for HubSpot links (`hs:` id). Other link forms (www / http / trailing slash) were compared as raw text. Now compared with the app's own link identity (`hubLink.key`).
2. **Names:** "The Green Hotel Pvt Ltd" vs "Green Hotel" (the / co / company / ltd / limited / pvt / private / inc / llc / pte / plc / corp / and are ignored); two neighbouring letters swapped ("Harbour" / "Harbuor"); two letters off in a long name; every word of a shorter name inside a longer one ("Royal Palm Resort" in "Royal Palm Garden Resort").
3. **False matches removed:** "Cafe 2" and "Cafe 3" (numbers must be equal) are no longer called a typo.
4. **Chains:** A merged into B, B merged into C used to lose A's entries (one level only). Now A and B both end in C. Merging into a deal that was itself merged goes to its final deal.

Already fine: same HubSpot link, same name (case, accents, punctuation), name starts the other name, same words in other order, group merges with undo, "Not duplicates".

## Status
- Done and tested (`r124.test`, PC + phone, 26 made-up deals): every duplicate kind above is found; numbered / different shops are not grouped; chain and merge-into-merged keep all entries; undo restores every deal.
- Regression OK: r116, r105, r106, r119, r120, r100, r103, r102, hourly, check.
- Not done / not verified: a link typed without http(s):// or www. is not a link anywhere in the app (not changed); similar-name chains can pull unrelated deals into one group (you pick what to merge); not run against the owner's real data, not on a real iPhone.
