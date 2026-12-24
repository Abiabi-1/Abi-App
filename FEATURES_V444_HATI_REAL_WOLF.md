# R444: Hati becomes a real wolf

Owner request (24 Dec 2026): the R443 wolf looks bad and cartoonish; make it look like a real wolf. Reference picture given: a dark northern-lights wolf with glowing eyes, light marks, ice on its head and swirls of aurora. It is used for the mood only. The body, the marks and the crown are our own design.

## How it is made
The wolf is no longer sculpted inside the small phone shader. It is a full animal (bones, muscles, about 200,000 single hairs) rendered beforehand by a film-quality renderer. The app plays the finished pictures. This looks far better and is lighter for the phone.

## Look
1. Night-dark coat with a lighter mask, cold light along the edges of the fur.
2. Burning ice-blue eyes with a soft glow.
3. Marks of light on forehead and shoulder: a crescent moon with branches (Hati chases the moon).
4. A crown of ice crystals in the shape of a crescent.
5. Swirls of northern light behind it instead of straight curtains.

## Stages (the item, its owners and its progress stay as they are)
1 and 2 unchanged. **3** a wolf sleeps in the ice. **4** its head looks out of the open ice, eyes burning. **5** the whole wolf stands on the frozen rock; in fast flight it runs; about every 46 seconds it howls.

## Approved ideas (from the last list)
1. Cold breath, stronger after a run.
2. A soft, distant howl, with its own off switch.
3. Snow settles on it while it sleeps; it shakes it off when it wakes.
4. Wind in the fur in fast flight.
5. At T8 the young wolves howl too.
6. The coat turns more silver when the real moon is full.
Kept from R443: looks at the finger, yawns in an empty hour, alert at the hour goal, leaps on a hard throw, green light on the moon, wolf in the snow after a hard hit, young wolves at T8, sleeps after 90 seconds.

## Status
- Built: the wolf is now rendered beforehand with real fur (about 210,000 hairs) in 54 poses (`source/tools/wolf`, sheet `source/cloud/art/hati_sheet.webp`, 420 KB) and played by the shader in `hub/script-274`. The cartoon-like wolf is gone.
- Built: cold breath, distant howl (at most once in 5 minutes, own switch in Settings > Rocket), snow on the coat after a while asleep and shaking it off, fur and tail in the wind while running, young wolves howl at T8, silver coat near the real full moon.
- Tested: `r444`, `r443`, `r442` and the related shop / tier tests, in a simulated phone.
- Simpler than a film: 54 fixed poses with soft changes between them, so a very slow turn of the head shows small steps.
- Not done: nobody has heard the howl or watched the wolf move live. Not tested on a real iPhone or PC. Without 3D a finished picture is shown.
