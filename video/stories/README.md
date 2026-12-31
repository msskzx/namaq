# Story and ayat videos

`make.sh` films one hadith story or passage of ayat into a 1080×1920 MP4 with drawn pictures, the book's words and synthesised sound. These are social media videos. `scene.sh` cuts the same pictures into the pieces that the app's scenes move.

```bash
cd video
npm install
cd stories
./make.sh qaf                          # films video/out/qaf.mp4 (gitignored)
PARTS=1 ./make.sh night                # the embroidery sews in rising time, so one browser draws every frame
node film.mjs qaf stills 1,5,20 /tmp/q # only those seconds, as JPEGs, to look before filming
npx vitest run video/stories           # from the repository root: compares every text with the app's own copy
```

In a cloud container set `CHROMIUM=/opt/pw-browsers/chromium`. The sound needs Python with numpy, and the MP4 needs ffmpeg.

## The videos

| Folder | Text | Drawn as |
| --- | --- | --- |
| `dimad` | Muslim 868 | brush strokes |
| `hudaybiyah` | al-Bukhari 4150 | stone mosaic |
| `trench` | al-Bukhari 4101 | torn paper |
| `suraqah` | al-Bukhari 3906 | manuscript ink |
| `rain` | al-Bukhari 1013 | risograph, three inks |
| `night` | al-Bukhari 2530 | embroidery |
| `hijr` | al-Bukhari 4419 | clay relief |
| `waqiah` | al-Waqi'ah 57 to 74 | watercolour |
| `qalam` | al-Qalam 17 to 33 | flat colour |
| `qaf` | Qaf 6 to 11 | wool felt |
| `hashr` | al-Hashr 21 | poster |
| `naba` | al-Naba 6 to 16 | gouache |
| `adiyat` | al-'Adiyat 1 to 8 | scratchboard |
| `qamar` | al-Qamar 11 to 15 | inlaid wood |
| `shams` | al-Shams 1 to 10 | impressionist strokes |
| `abasa` | 'Abasa 17 to 32 | glazed tiles |
| `naziat` | al-Nazi'at 27 to 33 | palette knife |
| `ibrahim` | Ibrahim 24 to 26 | stippled dots |
| `saba` | Saba 15 to 17 | Arabic manuscript miniature |
| `sahab` | al-Nur 43 | block print with fading colours |
| `habbah` | al-Baqarah 261 | straw inlay |
| `falak` | Ya-Sin 33 to 40 | quilled paper strips |
| `wadi` | al-Ra'd 16 and 17 | one valley in brush strokes, for the app only |
| `fulk` | Hud 42 to 44 | oil painting |
| `falaq` | al-An'am 95 to 99 | cyanotype sun print |
| `rabwah` | al-Baqarah 265 and 266 | ink and watercolour |
| `zill` | al-Furqan 45 to 49 | white plaster relief under a moving sun |
| `zawra` | al-Bukhari 3572 | paper marbling |
| `qiblah` | al-Bukhari 40 | dark ink with gold lines |
| `jidh` | al-Bukhari 2095 | inlaid palm wood |
| `citron` | al-Bukhari 5020 | engraved botanical plates |
| `ship` | al-Bukhari 2493 | fresco |
| `ghayth` | al-Bukhari 79 | woven tapestry |
| `river` | al-Bukhari 528 | coloured pencil |
| `duha` | al-Duha 1 to 11 | beaten brass |
| `inshiqaq` | al-Inshiqaq 16 to 19 | mother-of-pearl inlay |
| `maeen` | al-Mulk 30 | coloured sand |
| `mahd` | al-Zukhruf 10 to 14 | patchwork quilt |
| `farsh` | al-Dhariyat 47 to 51 | night ink with gold, made by image generation |
| `sabeel` | al-Bukhari 6416 | aquatint |
| `salman` | Siyar 1/506 to 509 | manhwa panels |
| `itq` | Siyar 1/506 to 511 | manhwa panels |
| `jiwar` | al-Bukhari 3905 | manhwa panels |
| `sargh` | al-Bukhari 5729 | manhwa panels |
| `haya` | Muslim 2401 | manhwa panels |
| `tasbih` | al-Bukhari 3705 | manhwa panels, moving |
| `castle` | al-Bukhari 4039 | dark manga panels, hatched in ink |
| `hudhayfah` | Muslim 1788 | dark manga panels, hatched in ink |
| `ukhdud` | Muslim 3005 | dark manga panels, hatched in ink |
| `qarad` | Muslim 1807 | dark manga panels, hatched in ink |
| `tabuk` | al-Bukhari 1481 | dark manga panels, hatched in ink |
| `fatiha` | al-Fatihah, whole | gouache, for the app only |
| `ikhlas` | al-Ikhlas, with tafsir and hadith | leather and ribbons |

`subh` (Surah al-Falaq) and `nas` (Surah al-Nas), both in broad brush dabs, are scenes of the app only and have no video.

## How a video is made

- `styles/` has one file per drawing style. A style knows nothing of any story.
- `<story>/story.js` has the pictures (`SCENES`), and says when each one shows and how it moves (`STORY`).
- `<story>/text.js` has the pages of text. For a hadith, `pages.py` cuts it from the printed text at the first words listed in `cuts.txt`, and stops if the joined pages differ from the print. `python3 pages.py <book.json> <page indexes> <first words> <story>/cuts.txt <out.js>` reads a JSON list of printed pages, each with its `text`.
- `MEANINGS` in an ayat `text.js` gives word meanings for a page, shown under the ayah after its words. Each word is copied from its page. Each meaning is copied from «تفسير غريب القرآن» of Ibn Qutaybah, from al-Raghib's «المفردات» where he has none, or from al-Sa'di's tafsir where a word's meaning doesn't make the ayah clear. `shared/scenes/drawn/meanings.ts` looks for it in the three books in that order, and the last page names those used. For some words he adds a second view that the page leaves out: `adiyat` 1, `qalam` 20 and 25, `naba` 14, `waqiah` 65, `mahd` 13 and `saba` 16.
- `citron` is a hadith with `MEANINGS` (owner, 2026-12-24). Both are cut from «المعجم الوسيط», volume 1, pages [4](https://shamela.ws/book/7028/4) and [202](https://shamela.ws/book/7028/202), which is a modern work, so quote only a short line. Left out are «ذكي الرائحة حامض الماء», since the hadith itself speaks of the citron's scent and taste, and «ولونها», since the colocynth is drawn unripe and green. The hadith's words stand between « » and in Amiri, because ﴿ ﴾ and the Hafs font are for the Quran.
- All scenes and videos treat text in one way (owner, 2026-12-24). Nothing on the page is brighter than the ayah, and there is no frame and no gold. A veil in the page's own colour lies behind the words and fades out under them. The meanings stand below a short line, smaller and quieter, each word between ﴿ ﴾ as the books print it, so that nobody reads a meaning as part of the ayah. `veilOf` in `film.js` takes the colour from the top of the page's picture, and `palette.test.ts` checks that the words read over it.
- `<story>/sound.py` makes the sound with `sndlib.py`. There is no recitation and no music. A video may use recorded sounds with a CC0 licence instead; the rules are in the `namaq-scenes` skill.
- `film.js` draws the title and the words, and works out the timing.
- `make.sh` lays the 2-second moving logo of `video/logo/` over the last two seconds, while the picture goes on under its waves (owner, 2026-12-24).

`beat` in `STORY` gives every page the same number of seconds. `salman` uses it because its 30 pages, timed for reading aloud, would make a sound file of almost six minutes. A video of it needs its own timing.

There are two clocks. Every page stays long enough to be read aloud (`READ` in `film.js`), since the owner may put his own voice on a video. A video without his voice sets `silent` in its `STORY`: each page then lasts exactly its `d`, and `cover` shortens the title. `citron` and `dimad` do so. `chain` on a page counts the words of its isnad, which come quickly and in a softer ink, so that the eye finds where the report begins. `film` in a `STORY` lists the seconds of each page in the video, when it moves faster than the scene in the app. In new stories `film` is an object that replaces fields of `STORY` in the video only, as in `tabuk`: `push` brings the picture slowly closer, and `over` draws moving things over a picture, such as the dust in the storm. The video holds everything the scene holds, all its word meanings too; leave something out only after the owner says yes (owner, 2026-12-27). Its lines stand 2 times the text size apart, and its meanings 96 pixels, so that the marks of one line never touch the next (owner, 2026-12-27). Its pages get their seconds from `calmly` in `film.js`, about three words a second plus a pause (owner, 2026-12-27), because a viewer who didn't know the story found `dimad` too fast. `habbah` has the owner's voice: `VOICE=<file> ./make.sh habbah`, with the recording kept outside this public repo. `leading` sets the space between the lines of a hadith; at the usual 1.62 the tashkeel of two lines can touch, so `citron` has 2.05 and `dimad` 1.95. The pictures and sounds keep the times written in the story, and `STORY.PIX` stretches those to the length of the pages.

## The app's scenes

A scene in «مشاهد» draws the picture live on the phone, so it follows the reader's finger. The ayat stories are all made for it. Their `story.js` has only the painted layers (`LAYERS`). How they move is in `shared/scenes/live/<story>.ts`, which the video and the app both run. Each has its own pen (`pen.js` here on a canvas, `mobile/src/components/scenes/drawnPen.ts` in the app with Skia), with the same few actions, listed in `shared/scenes/live/pen.ts`.

A frame gets two clocks. `grown` is how far the page's picture has come, which the finger moves back and forth. `clock` never stops, and moves the wind, the rain and the fire. In a video both are the video's time.

`overPages` (`shared/scenes/live/shots.ts`) spreads one picture over several pages. `grown` then goes on from page to page, and `since` says how far one thing has come since its page began. Dragging to the next page moves the same picture on, without a fade.

`./scene.sh waqiah 3` prepares the app's files, with page 3 as the cover. It puts the layers of each page on one sheet, without their empty edges, and writes three files to `mobile/assets/scenes/`: the cover, the sound, and `layers/<story>.pack` with all the sheets. The pack has its own folder because Android names a sound and a pack by path without the ending, so `x.m4a` beside `x.pack` stops the store build. An Expo update holds at most 1,000 files, so a scene never adds more (the app passed that number on 2026-12-24). It writes the place of every sheet in the pack and of every layer on its sheet to `mobile/src/components/scenes/drawn/`, and the pages, their sound times, their veil colours, the word meanings and the number of isnad words on each page to `shared/scenes/drawn/<story>.json`. Never edit those by hand. After a change in `text.js` alone, `node film.mjs qaf pages /tmp/qaf.json && node pages.mjs qaf /tmp/qaf.json` writes only that JSON. It keeps a sound file that is already there, and the page times that go with it; delete the file to make both again. A new scene is then added to `DRAWN_SCENES` in `shared/scenes/drawn/index.ts`, `LIVE_SHOTS` in `shared/scenes/live/index.ts` and `DRAWN_ASSETS` in `mobile/src/components/scenes/drawn/index.ts`. Its id goes at the end of the list in `shared/scenes/added.ts`, which puts it at the top of the scenes page. The app draws the words itself, from its own mushaf and its own copy of the book. A hadith scene reads its words from the app's copy of the Sahih, and its last page names the hadith's number. `salman` reads his entry in the Siyar, from the printed pages in `texts.mjs`, starting at the word `first`, and its `text.js` is cut from the same copy.

A scene of a whole surah mixes ayat, hadith and scholars' words, so it has no `text.js`. Its pages are written by hand in `shared/scenes/drawn/<story>.json`, in the shape of `shared/scenes/drawn/surah.ts`. `CHROMIUM=… node surah.mjs subh 1` then writes its three files, the places of its layers, and each page's sound times and veil colour.

A manhwa scene is a strip of still panels (owner, 2026-12-24), so that the owner can compare it with the scenes that move. A shot with `below` lies under the one before it. The app pulls the two up together through the black between them, where other scenes fade. In `salman` only the fire and the door move, and in `itq` only the scale.

Four stories of the caliphs use the same look (owner, 2026-12-24). In the first three one thing moves: the courtyard lamp in `jiwar`, the grass in `sargh`, the door in `haya`. In `tasbih` everything moves, so that the owner can compare.

`castle` is the first of five dark manga scenes (owner, 2026-12-26). Its panels lie on the same black strip as a manhwa scene. `styles/hatch.js` draws them: a picture is a list of blocks and rods with one light, and `draw` traces it into five flat tones of one colour world, then adds broken outlines and thousands of separate pen strokes along the surfaces. `burning` sets a flame in a bowl of the picture, by the bowl's own place and the picture's `view`, so never type its place by hand. `tent`, `flames`, `gusts`, `sparks`, `blaze` for one unbroken fire along a line, `massif` for mountains, `field` for uneven earth given as a height at each point, `strata` for a banded sky, `stones`, `view` and a water material are there too, for `hudhayfah` and the stories after it. One picture takes about 20 seconds in the browser, so look at one at a time: `BARE=1 node film.mjs castle stills 28 /tmp/keys keys`.

A page usually ends with an ayah number. One that does not is carried on by the next page, and `pages.mjs` writes at which word the ayah is cut (`until`, then `skip`).

`fatiha` is a scene of a whole surah and has no video. Its pages also show hadith and the words of named scholars, so `shared/scenes/drawn/fatiha.json` holds them by hand as blocks, in the shape of `shared/scenes/drawn/surah.ts`. The hadith is read from the app's copy of the Sahih. `drawn.test.ts` finds the words of al-Sa'di and al-Itqan in the app's texts. The words of al-Tabari and Ibn Kathir have no copy in the app, so compare them with the linked page after any change. `fatiha/scene.sh` paints the valley in Python (numpy, scipy and Pillow) at the four lights of `lights.json`, and writes the app's three files, the places, and the sound times and veil colours in that JSON.

A pack is files joined end to end (`pack.mjs`). The app reads one of them by its place (`readPacked` in `mobile/src/lib/pack.ts`), so it opens only what a page needs. With Reduce Motion on, the scene draws each page's finished picture and does not move.

The app holds the sheets of the page being read and its two neighbours only, at most 51 MB by their pixel sizes. A layer that fills the canvas is packed at half size, and the rest at three quarters. A layer can ask for another size with `scale`, as `duha` does for its fine relief. So cut a sky to the canvas, and cut land that the next strip hides, both with `seenIn` (`pen.js`). A scene is 2 to 4 MB on disk with its sound.

## Rules

- The words are the book's, whole and in order. `text.test.ts` compares them with the mushaf data and with the app's copies of al-Bukhari, Muslim and the Siyar, and `make.sh` runs it before filming. `texts.mjs` names the source of every story.
- `dimad` follows the print of Muslim (ed. Abd al-Baqi, 2/593 to 594, [scan](https://archive.org/details/sahih_moslim_abdelbaki)). The app's copy writes "…" and a colon where the print has «…», and `AS_PRINTED` in `texts.mjs` lists those three places. Its two meanings are from «الكوكب الوهاج» 10/343 and 344; a hadith meaning that names its page in `text.js` is shown in the app's scene too. The app tells the whole hadith on 11 pages, and so does the video, in 52 seconds (owner, 2026-12-26). It is painted at full size: `Under` at a quarter of the size made it blurry.
- `suraqah`, `salman`, `jiwar`, `qarad` and `itq` stop early. `jiwar` ends where Abu Bakr gives back the protection of Ibn al-Daghinah, and al-Bukhari 3905 goes on to the hijra. `salman` opens at Ibn Ishaq, where al-Dhahabi's chains to the report meet, and leaves out the chains before him. It ends where Salman knows Madinah by its description, and the report goes on in the book. `suraqah` tells only Suraqah's own narration, and the «…» that `story.js` adds marks where al-Bukhari 3906 goes on. That hadith opens at Ibn Shihab, because al-Bukhari's chain to him is printed with 3905.
- The smallest moving piece is a word. Ayat are in the Hafs font.
- The reference is on the title and on the last page only. The title is one line.
- Al-Hashr 21 says «لو», so its mountain splits only on the first page and stands whole on the second. No picture shows the seven heavens of al-Naba 12, only the open sky.
- `adiyat` draws no horse and no lone hoofprint (owner, 2026-12-24). The horses are far off in the night or hidden in their own dust, and each of ayat 1 to 5 looks from another place: afar, among the stones, between the tents, under the dust and from above. The tents are imagined.
- Al-'Adiyat 6 is drawn as barren ground because Ibn Qutaybah explains «الأرض الكنود» as ground that grows nothing. The last four ayat of al-Shams 1 to 10, on the soul, keep the same calm picture and add no symbol.
- `river` shows five skies for the five prayers, and only Zuhr and 'Asr have a sun above the horizon.
- Stars stay away from the ayah, where a small dot reads as a mark on a letter. A live scene filters its stars with `clearOfWords` (`shared/scenes/live/shots.ts`), since the words reach further to the sides in the app than in the video.
- Ibrahim 24 to 26 draws a date palm and an uprooted colocynth because Ibn Qutaybah names them («يقال: هي النخلة», and the colocynth from Anas ibn Malik). The dam and houses of Saba 15 to 17 are imagined.
- `salman` shows places and things only. The look of its cities, the church and the fire hall is imagined. The seven jars are the «سبع قلال» of the text. The palms between two lava fields appear dark where they are foretold, and in daylight where he arrives.
- `itq` carries on `salman` from the same report: after the chain it goes on at «فأقمت في رقي» and stops at «ثم لم يفتني معه مشهد», with «…» at both cuts. `skip` in `texts.mjs` says which words it leaves out. It shows places and things only. The food is under a woven lid, because the report doesn't say what it was. The three pages of the seal show a bare wall and nothing else. The holes, the planted palms and the gold come from the report; how they looked is imagined, and so is the last picture, of the palms grown tall. Each meaning was compared between «مختار الصحاح» and a commentary where both explain the word. «الفقير» is a hole, as al-Dhahabi himself explains after this report (1/512), and he explains «بنو قيلة» there too. The dictionary has only the poor man.
- `jiwar`, `sargh`, `haya` and `tasbih` show places and things only, and how those looked is imagined. The knotted rope in `jiwar` stands for the pact («عقدت له»).
- `haya` stays outside the door of 'A'ishah's room. The open door shows darkness and nothing of the room. The light changes from one visit to the next, because the narrator says that he doesn't place them on one day.
- `castle` shows people only as shadows, stretched so that no one takes them for a figure (owner, 2026-12-28): the doorkeeper's on the ground before the closing gate, and the hider's over the floor and up the wall by the keys. `person` is a solid shape and the lamp casts it; never draw such a shadow by hand. Page 15 is the bare wall at dawn, without the caller. The scene's card shows the castle from the front (owner, 2026-12-28), a picture no page has: `far` in `castle/lib.js` at commit 8d64417, on black from y 620. So put `castle.jpg` back after `scene.sh`. Nothing is drawn of the killing or of the healed leg: the pages of the killing show only the dark doorway, a shut door seen from inside the dark room with the light outside it, an empty corridor and a door ajar (owner, 2026-12-28), and the last pages the road home. How the castle, its keys and its doors looked is imagined. The hadith gives the setting sun, the keys on a peg, the doors shut from inside, the dark room, the steps, the moonlit night and the wall. Its meanings are from Fath al-Bari 7/343 to 345, and from «مختار الصحاح» for «دهش» and «أثخنته». `book` on a meaning names its book, and `drawn.test.ts` finds the words there.
- `hudhayfah` shows places and things only. The hadith says that he walked in the cold as if in a warm bath, and al-Nawawi calls that a miracle, so the pages say it in words and no picture shows it. Nothing is drawn of the Prophet's ﷺ cloak either. The hadith gives the wind, the cold, the fire, the bow with an arrow at its grip and the dawn. How the camp, the tents, the trench and the lamp looked is imagined. Its meanings are from «الكوكب الوهاج» 19/304 to 307, and the text was corrected from the print in seven places (`data/hadith/sahih-text-decisions.json`).
- `ukhdud` shows places and things only: the king's hall, the hermit's cell, the street, the gifts at a door, the prison, the mountain, the boat, the palm trunk with a quiver, the city and the ditch. No picture shows a person, the animal in the road, the saw, the mountain shaking, the boat turning over or anyone near the fire. The pages say those in words. How the places looked is imagined. Its meanings are from «الكوكب الوهاج» 26/452 to 459, and from «مختار الصحاح» for «صدغه». The text of 3005 had almost no vowels in the export and was set from the print.
- `qarad` tells one part of Muslim 1807, the raid of Dhu Qarad. After the chain it goes on at «ثم قدمنا المدينة» and stops at «وخير رجالتنا سلمة», and «…» marks both cuts. The hadith tells of al-Hudaybiyah before that part, and of the race to Medina and of Khaybar after it. `after` and `from` in `texts.mjs` say which words it leaves out. It shows places and things only: the pasture, the fold, the hill, a tree with a bow and a quiver, the narrow pass, the stones Salamah heaped to mark the cloaks and spears, the peak, the trees, a spear, the water, two skins, the night fire and the morning. No picture shows a person, a camel, a horse or the fighting. How the places looked is imagined. Its meanings are from «الكوكب الوهاج» 19/371 to 392.
- `tabuk` shows places and things only: the road, the walled garden, a date palm, the camp, a hobbling rope, the storm, the two mountains of Tayyi, a striped cloak on a pole, the sea at Ayla, the baskets of dates, Medina, Uhud and a lane between houses. No picture shows a person, the man whom the wind carried off, a camel or the mule. The pages say those in words. The hadith says that the camels were tied, and the rope stands for that. How the places looked is imagined. Its meanings are from «فتح الباري» 3/344 to 346, 7/115 and 8/111, and from «الكوكب الوهاج» 23/29 to 32 on the same report in Muslim.
- `tasbih` lights 34 grains, then 33, then 33, for the three counts of the hadith.
- `ikhlas` draws nothing for the surah's own meaning, because it describes Allah. Its picture is one closed mushaf. The three ribbons (أحكام، أخبار، توحيد) appear only on the page where Ibn Hajar divides the Quran's meanings into three (Fath al-Bari 9/61). The picture never divides the mushaf by size, since he says there that a third of the written size is not meant.
- The first two pages of `zill` follow Ibn Qutaybah: the shade spreads from dawn to sunrise, so the land lies in one even shade until the sun rises.
- Lightning in `sahab` brightens slowly, once in about four seconds, never as a fast flicker.
- `habbah` draws what the ayah counts: seven ears, and exactly 100 grains (20 rows of 5) in every ear.
- `falak` says what Ibn Qutaybah says of the old «عرجون»: a date stalk a year old that has bent and grown thin, drawn beside the last moon. The rings of its last page stand for «فلك» and are no map of the sky.
- `wadi` follows Ibn Qutaybah: a wide and a narrow valley each fill to their own size, the foam rides above the water, and it ends on the two banks («ما رمى به الوادي إلى جنباته»). Its valley keeps one place and size on every page (owner, 2026-12-26), and only the light, the water, the foam and the fire change. It opens with ayah 16 and four places of it in al-Sa'di's words, because ﴿أَنزَلَ﴾ names no doer, and the scene stays about ayah 17 (`topic`). Its last three pages hold all that al-Sa'di says of ayah 17, a paragraph a page (`explains`). It has no film: `wadi/scene.sh` paints it (`paint.py`), makes its sound and writes the app's files. The words of its pages are in `shared/scenes/drawn/wadi.json`, and the two beds, which the painting and the moving water share, are in `shared/scenes/live/wadiRivers.json`.
- `fulk` shows the ship, the waves and the mountains only, and nobody in or near them. The shape of the ship is imagined.
- `falaq` draws nothing for al-An'am 98, on the creation of man: the night sky of ayah 97 stays.
- `rabwah` draws the garden and the fire only, never the old man or his children. Its whirlwind is a column because Ibn Qutaybah describes it so («كأنه عمود»). The owner chose the style on 2026-12-27: thin ink lines over dull washes, landscape only. `styles/wash.js` has the brushes and `rabwah/lib.js` the drawings. The hill's fruit comes out in two halves for «ضعفين», and no stream runs on the hill. Page 5 has five steps (owner, 2026-12-27): the wind, the storm that fills the page, the strike in black and white with only the fire in colour, the fire over the whole garden, and the storm leaving. The strike darkens over half a second and stays for more than a second, so nothing flashes. The three hill pages share one sheet, and page 5 ends on the burnt garden of page 6.
- A page may explain fewer words than the book's headword, as `maeen` does with «غَوۡرٗا» from «أَصْبَحَ مَاؤُكُمْ غَوْرًا», but it never splits a word from what changes its meaning. «وَمَا قَلَىٰ» is explained as «ما أبْغَضك», and dropping «ما» from either side reverses it. The test doesn't compare meanings with the book, so read each one beside it before filming.
- `farsh` doesn't show the sky growing at al-Dhariyat 47, because Ibn Qutaybah explains «لموسعون» as «قادرون». Its pictures are generated from our prompts, cleaned by code and kept in `farsh/pictures` (owner, 2026-12-30): `painted` in `story.js` names them, and nothing in them moves. The male and the female palm at 49 are one example of «ذكرًا وأنثى»; the male has no dates. The dark plain of 50 stays under 51.
- `mahd` shows only the ship for al-Zukhruf 12, since no animals are drawn.
- `duha` takes the meaning of «ضَآلّٗا» from al-Raghib, who explains this very ayah, because Ibn Qutaybah has no entry for it. Its last page names both books.
- `fatiha` keeps its land, mountains and road at one place and size on every page (owner, 2026-12-26), and long words go on to another page. The road appears at «ٱهۡدِنَا ٱلصِّرَٰطَ ٱلۡمُسۡتَقِيمَ» and passes out of sight with no light at its end, because al-Sa'di says that it leads to Allah and to His Paradise, and neither is drawn. The valley is green, so that nobody takes it for the land of the Last Day behind «مَٰلِكِ يَوۡمِ ٱلدِّينِ».
- `subh` keeps one mountain pass at one size on every page, and only its light changes. Its first word is «الصبح», as Ibn Qutaybah explains «الفلق». Nothing is drawn for the knots or the envier: those pages stay in the dark of the night. The moon stands only over the hadith that names it.
- `nas` draws wooded hills at night with the small lights of far-off homes, for «الناس». The homes are all alike and none is near, so no single thing takes the eye from the words. The view moves along the same land from page to page. Nothing is drawn for the whisperer.
- No people, no animals, no picture of the unseen, and the Prophet ﷺ is never drawn.
- Each video has its own drawing style.
- Text stays between y 230 and y 1490 and left of x 888, clear of the social apps' buttons.
