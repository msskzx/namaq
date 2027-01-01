# Pictures of the sira chapters

Each chapter of «قصص السيرة» has one picture. The chapter's card, its page and the circle over its story in the home feed all show it. A chapter without a picture shows the placeholder scene and the stories icon.

## The owner's rules (2026-12-23)

- The scene comes from exact words in the chapter's stories. What the words do not say is named as imagination when the picture is shown to him.
- Flat illustrated shapes fill the picture, under a texture that suits the scene. He turned down a realistic 3D look.
- Textures come from the boards he chose. Never use chalk, one line, Chinese ink, shadow puppets, map contour lines or linocut with carved lines. Stained glass needs a story that calls for it.
- Every picture has dignity (وقار): a calm sky, real scale, nothing playful.
- Mountains are rugged ridges, never pyramids.
- The picture is not composed around the circle. Each picture has its own crop.
- «انشقاق القمر» shows the two halves at the same height, close to the mountain, with Hira between them (Sahih al-Bukhari 3868; owner, 2026-12-28). The gold threads run on the outer side of each half only. Full rings around two level halves made the picture look like a face.
- «الإسراء والمعراج» is a plain starry night with no circles, over المسجد الحرام and المسجد الأقصى, both as they were around that night: no dome, no minaret, no gold band on the Kaaba (al-Isra 17:1, «لَيْلًا»; owner, 2026-12-30). No beam or light comes down from the sky. The owner painted it in Muse from our sketch; we lightened the ground so the Kaaba shows on a small card, and quieted the stars behind the name on the tall one. From imagination: both places in one view, the shape of the far wall, and the empty valley.

## Rules we added

- No people and no animals.
- Nothing that reads as a historical claim the sources do not make. The Kaaba appears only in «فتح مكة» and «الإسراء والمعراج».
- Chapters that touch on the page never share a composition or a texture.
- Draw each picture larger than any card needs, at least 1600 by 1280, with spare room on every side. Cut the wide and the tall picture from that one drawing. The main thing in the picture, such as the tree of «الجن», stays whole in both.
- No straight paths, straight walls or evenly spaced rows. The owner said a garden drawn that way looked like a parking lot.

## Adding or replacing a picture

1. Save it as WebP, 1200 by 672, in `mobile/assets/chapters/`.
2. Add its file to `mobile/src/components/stories/chapterPictureFiles.ts`.
3. Save its tall cut as WebP, 648 by 864, in `mobile/assets/chapters/tall/`, and add it to `mobile/src/components/stories/chapterTallFiles.ts`.
4. Add its crop to `shared/stories/chapterPictures.ts` as left, top and side. Left is a fraction of the width. Top and side are fractions of the height.

`shared/stories/chapterPictures.test.ts` checks the names, the crops and the files.

## The pictures of the التراجم page

They follow the same rules and are 1200 by 672 WebP too, in `mobile/assets/tarajim/`. `mobile/src/components/tarajim/PeoplePicture.tsx` matches each group to its file. The owner chose what they show (2026-12-23).

- «العشرة المبشرون بالجنة» is ten stars over a mountain, and «كل التراجم» is a sky of many stars. The words behind the stars are Sahih Muslim 2531, «النجوم أمنة للسماء». Never cite «أصحابي كالنجوم» for them, because hadith scholars reject it.
- «النقباء» uses the picture of the chapter «بيعة العقبة», so a new version of that picture shows in both places.
- The seal of the Prophet ﷺ stands on `prophet.webp`, 1600 by 896: a night meadow where the rain is leaving, with a river under the moon. The strokes are fine and quiet, because the owner found thick strokes playful, and the grass bows over instead of standing in spikes (2026-12-26). It shows no known place and stands for no text.

### The cards of the التراجم hub

Each card has a wide picture of its own in `mobile/assets/doors/`, 1600 by 504 WebP. The owner disliked a picture on the left with a blur or a flat colour beside it, so one scene runs across the whole card (2026-12-26). The main thing stands in the left 45%. The right side carries the same scene on, quiet and dark, for the cream name. Keep stars and other bright points out from behind the name, because they read as dots of its letters.

A group's card shows something from the group's own story, not a general scene.

| Card | Picture | From |
|---|---|---|
| «قصص السيرة» | a pale road through palms and hills | no text; the land that was painted on the section's scroll |
| «الغزوات والمعارك» | two banners, one black and one white, over lit tents at dusk | the page's own head picture (`assets/heads/battles.webp`), its right side made wider |
| «الخريطة» | the map in cut paper, in dark colours | the coasts come from the app's own relief picture. The marks, without names, are Makkah and al-Madinah (large), then Badr and Khaybar |
| «كل التراجم» | a night sky with a crescent and fine stars | «النجوم أمنة للسماء», Sahih Muslim 2531 |
| «العشرة المبشرون بالجنة» | ten stars over a mountain | the same hadith |
| «أمهات المؤمنين» | the sheets of the Quran, wrapped, on a shelf | «ثم عند حفصة بنت عمر», Sahih al-Bukhari 4986. No writing shows. The shelf, the cloth and the leather are imagined |
| «بنات النبي ﷺ» | four flowers on one branch | no text; four daughters |
| «السابقون» | the lit house by al-Safa | as in the older picture |
| «النقباء» | sleeping tents, a path, a tree under a moon almost full | «فلما استثقل الناس من النوم تسللنا من فرشنا … حتى اجتمعنا بالعقبة», «أوسط أيام التشريق» (Siyar 1/251), «عند العقبة تحت الشجرة» (Siyar 1/248). The shapes of the mountain and the tents are imagined |
| «النسب» | an old tree whose limbs part again and again | no text |
| «العلاقات» | two ropes tied together | no text; the section's own picture |
| «حياتهم معًا» | two streams that come from two sides and meet in one river going away to the light | no text; the place is imagined. The owner painted it in Muse, in cut paper, from our layout (2026-12-30). It has two streams, not two trails of steps, because the page can open with رسول الله ﷺ and a trail under his name could be taken as his |
