# Pictures of the sira chapters

Each chapter of «قصص السيرة» has one picture. The chapter's card, its page and the circle over its story in the home feed all show it. A chapter without a picture shows the placeholder scene and the stories icon.

## The owner's rules (2026-12-23)

- The scene comes from exact words in the chapter's stories. What the words do not say is named as imagination when the picture is shown to him.
- Flat illustrated shapes fill the picture, under a texture that suits the scene. He turned down a realistic 3D look.
- Textures come from the boards he chose. Never use chalk, one line, Chinese ink, shadow puppets, map contour lines or linocut with carved lines. Stained glass needs a story that calls for it.
- Every picture has dignity (وقار): a calm sky, real scale, nothing playful.
- Mountains are rugged ridges, never pyramids.
- The picture is not composed around the circle. Each picture has its own crop.

## Rules we added

- No people and no animals.
- Nothing that reads as a historical claim the sources do not make. The Kaaba appears only in «فتح مكة».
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
- «الغزوات والمعارك» is a map in cut paper, `battles.webp`, 1600 by 896 (owner, 2026-12-26). Its coasts come from the app's own relief picture, and Bahrain is added by hand because that relief lacks it. The dots, without names, are Makkah and al-Madinah (large), then Badr, Khaybar and Tabuk. Green is kept to the Nile, lower Iraq and the southern heights. The map page itself keeps its relief.
- The seal of the Prophet ﷺ stands on `prophet.webp`, 1600 by 896: a night meadow where the rain is leaving, with a river under the moon. The strokes are fine and quiet, because the owner found thick strokes playful, and the grass bows over instead of standing in spikes (2026-12-26). It shows no known place and stands for no text.
