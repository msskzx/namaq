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
- No straight paths, straight walls or evenly spaced rows. The owner said a garden drawn that way looked like a parking lot.

## Adding or replacing a picture

1. Save it as WebP, 1200 by 672, in `mobile/assets/chapters/`.
2. Add its file to `mobile/src/components/stories/chapterPictureFiles.ts`.
3. Add its crop to `shared/stories/chapterPictures.ts` as left, top and side. Left is a fraction of the width. Top and side are fractions of the height.

`shared/stories/chapterPictures.test.ts` checks the names, the crops and the files.
