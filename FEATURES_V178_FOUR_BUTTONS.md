# R178 - WhatsApp / Email: 4 separate buttons

## Asked
WhatsApp icon, WhatsApp tick, Email icon, Email tick are 4 buttons. Icons switch by themselves from the note AND can be toggled by hand: green (sending / sent), red (unable), off (default). Ticks: green (confirmed), red (not confirmed), off, by hand.

## Done (Quick Add, Day End)
- Icon: auto from the note as before; a tap cycles off -> green -> red -> off (on an auto-lit icon: green -> red -> off -> green). The hand choice wins over the note (`form.__cxIc`), is saved on the entry (`entry.wa` / `entry.em`, same field the entry list uses) and resets after Add.
- Tick: unchanged, only by hand, independent of the icon.
- Test r175 extended; r134, r113 pass.

## Status
- Done, tested headless (state cycle + saved entry field). Not tested on a real iPhone; the full Add click path was tested via the saving hook, not by clicking Add.
