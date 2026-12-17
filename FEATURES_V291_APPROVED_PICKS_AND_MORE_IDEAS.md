# R291 - Approved picks (round 2), pick 8 plan, level-up ideas, more suggestions

Status: NOTED ONLY. Nothing is built, tested or deployed yet.
Builds on `FEATURES_V289_SCROLL_METEOR_SUGGESTIONS.md` and `FEATURES_V290_SCROLL_PICKS_AND_TIER_IDEAS.md`.

## A. Approved so far (owner replies of 17 Dec 2026)
Scroll fix, computer only: 1, 2, 3, 4, 5, 6, 8 (plan below), 9, 10, 11, 13, 12 (tests for wheel, touchpad, arrow keys, Page Down, scroll-bar drag).
Tier upgrades, phone + computer: meteor 14, 15, 16, 17, 18, 19, 20, 21; moonlets 22, 23, 24, 26, 28, 29.
NO: 7, 27, 30, 32. NOT ANSWERED: 25 (hit moonlet keeps a crater) - left out until you say.
31 (a different level-up animation per tier): ideas in section C, waiting for your OK.

## B. Pick 8 - how I will build it (computer only)
Your words: if it is not orbiting, it hits the ceiling and bounces, then breaks through and follows the screen.
Plan, for a meteor / moonlet that is flying free (mode fly) while the page scrolls:
1. Soft first hit. The page scrolls the box up; the free body reaches the top edge of the Day End area. First contact = ONE soft bounce: restitution 0.5, speed capped at 500 px/s, no scroll kick (picks 2 + 3), a crack mark appears on the edge at that spot with a rock-knock sound.
2. Break through. If the page is still scrolling (or the body touches the same edge again within 1.2 s), the crack opens: the edge lets it pass (crack flash + whoosh, pick 13). The body is then tied to the page (`dkShift`) and follows the screen / scroll out of view. Its tail uses speed relative to the page (pick 3).
3. If you stop scrolling after the bounce, the crack heals after 1.5 s, the body stays in view and the 7 s idle-home rule applies (pick 6).
4. Coming back. Scrolling back up shows the body where it was; it flies home when the box is in view again or after 7 s out of view (pick 6).
5. The same on the bottom edge when you scroll up.
6. Not touched: orbiting bodies (pick 4), a body you throw yourself at the ceiling (normal bounce, unchanged), the box-edge crack -> break -> close (10 s) that exists today.
7. Lag (pick 8 as first worded): a small inertia so the body trails the page a little, same code path.
Tell me if "follows the screen" meant something else (for example: stays on screen and follows you down instead of leaving with the page) and I will change step 2 before building.

## C. Pick 31 - level-up animation per tier (suggestions, phone + computer, meteor and moonlets)
- T1: small ember puff + soft ping.
- T2: the dust ring expands once from the meteor.
- T3: the meteor swells with one ring pulse.
- T4: the companion rock spirals in from the screen edge and locks into orbit.
- T5: the hum swells in and a glow ripple runs along the screen edge.
- T6: shock ring, then a star-twinkle sweep across the sky.
- T7: crown shards fly in from the sides and lock one by one.
- T8: gold flash, the ghost twin splits off, the moonlets flash in turn around the moon with a soft chord.

## D. More improvements (new numbers; platform stated)
Meteor
33. Both: tier names (Ember, Dust, Swell, Companion, Hum, Shock, Crown, Gold) shown on the meteor card.
34. Both: tier-based impact sound: T0-2 dull rock knock, T3-5 sharper crack, T6-8 deep boom + ring (same WebAudio helpers, no bell).
35. Both: returning home = a short fire streak from the screen edge, longer with the tier.
36. Computer: hover on the meteor shows a small tier tooltip (phone already has the tap card).
37. Both: meteor spin speed and rim light strength rise slowly with the tier.
Moonlets
38. Both: busier hours orbit a little faster than quiet hours.
39. Both: when an hour reaches goal its moonlet pops in with a spark ring (birth animation).
40. Both: the moonlet of the CURRENT hour is slightly brighter (a "now" marker).
41. Both: the moonlet card also shows the mix for that hour (deals / calls / tickets) as a thin bar. Phone = tap, computer = hover (hover also pauses that moonlet).
42. Both: moonlet rim colour by the hour's top entry type, using the existing section colours (different from the rejected 27, which was by count).
43. Both: when the meteor passes in front of a moonlet it dims for a moment (eclipse).
44. Both: yesterday's and the day before's moonlets stay as faint ghost rings, so you can compare days.
Both bodies
45. Both: a tier progress line on the card ("2 more hours at goal -> next tier") was REJECTED as 30; instead a thin progress arc around the meteor itself that fills toward the next tier.
46. Both: automatic fewer particles only when the frame rate drops (not a switch, not Reduce Motion).

## E. Not done / not verified
- Nothing built. Computer scroll behaviour was reproduced headless only; the plan in B is a design, not tested.
- Phone parts need a real iPhone; sounds are only checked by name.
- Rules kept: add / fix only, no light mode, no cursor glow in Day End, nothing switched off by Reduce Motion.
