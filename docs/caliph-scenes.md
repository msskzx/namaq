# The scenes of the caliphs

Umar's scene is made of words alone. The scenes of Abu Bakr, Uthman and Ali add a picture to each report. Each has its own style: Abu Bakr on stone, Uthman in wash, Ali in print grain.

## How a scene moves

- One scroll step shows one phrase. The words a page is titled with light up when the report reaches them.
- A picture moves only when its phrase is read. `cues` in `shared/scenes/caliphs.ts` names those phrases, so changing a report's words fails the scene's tests.
- `/scene?id=abu-bakr&film=1` plays the same scene on a clock inside the video's safe area.
- With Reduce Motion or VoiceOver one swipe moves to the next full part, with nothing in between.

## Rules

- The narration and its whole printed isnad appear, from the hadith book's own text, with no word left out inside it.
- A page ends where its narration ends. Three pages leave out what al-Bukhari adds after it: Umar's words on his endowment (2778), Hammad's second route with Asim's addition (3695), and «وقال أبو داود…» (4416).
- al-Bukhari 2778 opens with «وقال عبدان», so al-Bukhari does not say that he heard it from him (معلّق). The page prints that opening.
- The Siyar page is al-Dhahabi's own line on Uthman (3/149), so it has no isnad.
- No people, no animals, no glow or particles, and no red line.
- Where a report speaks in the first person, its speaker leaves the muted isnad and stands in the text: «عن أبي بكر» (3653), «عن أبي موسى» (3695), «قال علي» (Muslim 78).
- A page's title stands alone first. It leaves when the report starts, and the report takes its room.
- A `note` is our own line under a report, in the title's colour. The only one explains «وزوج الابنتين»: Siyar 3/149 and 3/150 name the Prophet's ﷺ two daughters Ruqayyah and Umm Kulthum.
- Abu Bakr's lineage starts from his name, «عبد الله» (Siyar 5/287), with his kunya under it.
- Names carry al-Dhahabi's vowels or none.
- A style's `pose` receives the scroll position and the clock as arguments. Reanimated does not watch a shared value that is read only inside a function passed as a prop, so the picture would stay still.

## What is drawn from the words, and what is imagined

| Page | From the words | Imagined |
| --- | --- | --- |
| cave (al-Bukhari 3653) | the cave, the view from it | the dawn, the mountains outside |
| uhud (3675) | Uhud shakes, then holds still | its colours |
| doors (466) | doors closed, one left open | five doors, the wall, the palms |
| nurayn (Siyar 3/149) | the two lights, the marriages | lights as stars, a house whose doorway lights |
| rumah (2778) | the well dug, water | its shape |
| gate (3695) | the garden, its gate, three times | the palm-stalk door, the night, the well inside |
| afaq (4987) | the sheets, the mushaf, a copy to every horizon | five roads, the cover |
| masjid (441) | the mosque, the dust | the light shafts |
| rayah (4210) | the night, the morning, the banner | its dark colour, the fort's shape, the tents, their lamps, the palms |
| tabuk (4416) | the road out, those left in the town | the lamps |
| habbah (Muslim 78) | the grain splits, life comes out | the plant's leaves |

The layers are WebP files in `mobile/assets/caliphs`. `mobile/src/components/caliphs/art.ts` holds each one's place on a 440 by 528 page.
