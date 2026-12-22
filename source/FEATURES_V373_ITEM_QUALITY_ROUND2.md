# R373 - Item quality brief 201-280, round 2: card states, default-look label, full names

## Request
Abi: "Okay next round for the item quality brief."

## What is built (`hub/script-173-r373-card-states.js`, `hubR373`, id `hubR373t`)
- 277: in the Looks tab a line above the grid says "Default look in use" for the chosen kind (asteroid, rocket, moonlet, portal) when nothing is equipped there, and under "All" lists the kinds that still use the default look. It disappears once an item is equipped.
- 279: every card says its state in words at the end of the rarity line: Equipped, Owned, Not enough points, Available or Crate only. Read from the card's own buttons, so it always matches what the buttons do.
- 278: every card (not only the staged ones of R372) carries name, rarity, kind and state as title / aria-label text; the flavour line is kept after it.
- 260: the state word sits in the text row, never over the art.
Nothing is saved, bought, equipped or priced here; art unchanged.

## Test
`tests/node/r373.test.cjs` at 390 / 820 / 1366 px: state word on every card in Looks, Daily and Wishlist; default line shown with nothing equipped, gone after equipping; unaffordable card says Not enough points; titles hold name + flavour; no horizontal overflow; shop data identical before and after opening.

## Status (honest)
Done + tested (fake cloud, DOM checks): 277, 278 (all cards), 279, 260, 270 (same card art canvas used in Looks, Daily, Wishlist, checked).
Still partly built / not done (unchanged from R372): 210 and 215 (live motion not watched), 243, 244 (simultaneous looks and sound balance need eyes / ears), 273, 280, all real-device items.
Not tested on a real iPhone or PC mouse.
