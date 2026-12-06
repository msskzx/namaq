# مدونتي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/library.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مدونتي"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["عادت إليك"]) --> me
  in2(["العلم"]) --> me
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"LifeSheet"}}
  me -.-> sheet3{{"NoteSheet"}}
  me -.-> sheet4{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:230](../../mobile/src/components/DarkSea.tsx#L230) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:231](../../mobile/src/components/DarkSea.tsx#L231) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:91](../../mobile/src/components/EventPlaces.tsx#L91) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:105](../../mobile/src/components/EventPlaces.tsx#L105) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:115](../../mobile/src/components/EventPlaces.tsx#L115) |
| `useHomeCards` | (onPress) | [المصحف عند آية](mushaf.md) | [components/HomeCards.tsx:82](../../mobile/src/components/HomeCards.tsx#L82) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:82](../../mobile/src/components/HomeCards.tsx#L82) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/HomeCards.tsx:82](../../mobile/src/components/HomeCards.tsx#L82) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeCards.tsx:101](../../mobile/src/components/HomeCards.tsx#L101) |
|  | افتح المقارنة | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:104](../../mobile/src/components/HomeCards.tsx#L104) |
|  | افتح المقارنة | [مقارنة السور](compare.md) | [components/HomeCards.tsx:104](../../mobile/src/components/HomeCards.tsx#L104) |
|  | افتح المقارنة | [المصحف](read.md) | [components/HomeCards.tsx:104](../../mobile/src/components/HomeCards.tsx#L104) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeCards.tsx:108](../../mobile/src/components/HomeCards.tsx#L108) |
|  | (onPick) | [المصحف عند آية](mushaf.md) | [components/HomeCards.tsx:111](../../mobile/src/components/HomeCards.tsx#L111) |
|  | (onPick) | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:111](../../mobile/src/components/HomeCards.tsx#L111) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/HomeCards.tsx:111](../../mobile/src/components/HomeCards.tsx#L111) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:343](../../mobile/src/components/HomeFeed.tsx#L343) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:344](../../mobile/src/components/HomeFeed.tsx#L344) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:344](../../mobile/src/components/HomeFeed.tsx#L344) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:503](../../mobile/src/components/HomeFeed.tsx#L503) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:505](../../mobile/src/components/HomeFeed.tsx#L505) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:522](../../mobile/src/components/HomeFeed.tsx#L522) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:524](../../mobile/src/components/HomeFeed.tsx#L524) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:551](../../mobile/src/components/HomeFeed.tsx#L551) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:555](../../mobile/src/components/HomeFeed.tsx#L555) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:584](../../mobile/src/components/HomeFeed.tsx#L584) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:586](../../mobile/src/components/HomeFeed.tsx#L586) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:601](../../mobile/src/components/HomeFeed.tsx#L601) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:603](../../mobile/src/components/HomeFeed.tsx#L603) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:617](../../mobile/src/components/HomeFeed.tsx#L617) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:619](../../mobile/src/components/HomeFeed.tsx#L619) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:623](../../mobile/src/components/HomeFeed.tsx#L623) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:642](../../mobile/src/components/HomeFeed.tsx#L642) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:644](../../mobile/src/components/HomeFeed.tsx#L644) |
| `LivesPost` | قارن حياة ‹› و‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:662](../../mobile/src/components/HomeFeed.tsx#L662) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:664](../../mobile/src/components/HomeFeed.tsx#L664) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:680](../../mobile/src/components/HomeFeed.tsx#L680) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:685](../../mobile/src/components/HomeFeed.tsx#L685) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:714](../../mobile/src/components/HomeFeed.tsx#L714) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:728](../../mobile/src/components/HomeFeed.tsx#L728) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:729](../../mobile/src/components/HomeFeed.tsx#L729) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:729](../../mobile/src/components/HomeFeed.tsx#L729) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:730](../../mobile/src/components/HomeFeed.tsx#L730) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:731](../../mobile/src/components/HomeFeed.tsx#L731) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:755](../../mobile/src/components/HomeFeed.tsx#L755) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:757](../../mobile/src/components/HomeFeed.tsx#L757) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:774](../../mobile/src/components/HomeFeed.tsx#L774) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:778](../../mobile/src/components/HomeFeed.tsx#L778) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:788](../../mobile/src/components/HomeFeed.tsx#L788) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:806](../../mobile/src/components/HomeFeed.tsx#L806) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:807](../../mobile/src/components/HomeFeed.tsx#L807) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:815](../../mobile/src/components/HomeFeed.tsx#L815) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:833](../../mobile/src/components/HomeFeed.tsx#L833) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:835](../../mobile/src/components/HomeFeed.tsx#L835) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:853](../../mobile/src/components/HomeFeed.tsx#L853) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:871](../../mobile/src/components/HomeFeed.tsx#L871) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:873](../../mobile/src/components/HomeFeed.tsx#L873) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:888](../../mobile/src/components/HomeFeed.tsx#L888) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:889](../../mobile/src/components/HomeFeed.tsx#L889) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:902](../../mobile/src/components/HomeFeed.tsx#L902) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:903](../../mobile/src/components/HomeFeed.tsx#L903) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:919](../../mobile/src/components/HomeFeed.tsx#L919) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:921](../../mobile/src/components/HomeFeed.tsx#L921) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:980](../../mobile/src/components/HomeFeed.tsx#L980) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:982](../../mobile/src/components/HomeFeed.tsx#L982) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1103](../../mobile/src/components/HomeFeed.tsx#L1103) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1105](../../mobile/src/components/HomeFeed.tsx#L1105) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1110](../../mobile/src/components/HomeFeed.tsx#L1110) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1113](../../mobile/src/components/HomeFeed.tsx#L1113) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1123](../../mobile/src/components/HomeFeed.tsx#L1123) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1125](../../mobile/src/components/HomeFeed.tsx#L1125) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1159](../../mobile/src/components/HomeFeed.tsx#L1159) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1161](../../mobile/src/components/HomeFeed.tsx#L1161) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1174](../../mobile/src/components/HomeFeed.tsx#L1174) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1176](../../mobile/src/components/HomeFeed.tsx#L1176) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1194](../../mobile/src/components/HomeFeed.tsx#L1194) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1197](../../mobile/src/components/HomeFeed.tsx#L1197) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1213](../../mobile/src/components/HomeFeed.tsx#L1213) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1216](../../mobile/src/components/HomeFeed.tsx#L1216) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1241](../../mobile/src/components/HomeFeed.tsx#L1241) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1243](../../mobile/src/components/HomeFeed.tsx#L1243) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1245](../../mobile/src/components/HomeFeed.tsx#L1245) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1275](../../mobile/src/components/HomeFeed.tsx#L1275) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1275](../../mobile/src/components/HomeFeed.tsx#L1275) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1277](../../mobile/src/components/HomeFeed.tsx#L1277) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1316](../../mobile/src/components/HomeFeed.tsx#L1316) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1318](../../mobile/src/components/HomeFeed.tsx#L1318) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1338](../../mobile/src/components/HomeFeed.tsx#L1338) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1340](../../mobile/src/components/HomeFeed.tsx#L1340) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1361](../../mobile/src/components/HomeFeed.tsx#L1361) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1363](../../mobile/src/components/HomeFeed.tsx#L1363) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1400](../../mobile/src/components/HomeFeed.tsx#L1400) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1401](../../mobile/src/components/HomeFeed.tsx#L1401) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1402](../../mobile/src/components/HomeFeed.tsx#L1402) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1403](../../mobile/src/components/HomeFeed.tsx#L1403) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1415](../../mobile/src/components/HomeFeed.tsx#L1415) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1448](../../mobile/src/components/HomeFeed.tsx#L1448) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1449](../../mobile/src/components/HomeFeed.tsx#L1449) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1463](../../mobile/src/components/HomeFeed.tsx#L1463) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1464](../../mobile/src/components/HomeFeed.tsx#L1464) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:26](../../mobile/src/components/NasabTree.tsx#L26) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:174](../../mobile/src/components/RahmanScene.tsx#L174) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `TiesChain` | (open) | [الصلات](ties.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `LibraryScreen` | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف عند آية](mushaf.md) | [screens/library.tsx:86](../../mobile/src/screens/library.tsx#L86) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [متشابهات القرآن](branches.md) | [screens/library.tsx:86](../../mobile/src/screens/library.tsx#L86) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [مقارنة السور](compare.md) | [screens/library.tsx:86](../../mobile/src/screens/library.tsx#L86) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [صفحة الآية](ayah.md) | [screens/library.tsx:86](../../mobile/src/screens/library.tsx#L86) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف](read.md) | [screens/library.tsx:86](../../mobile/src/screens/library.tsx#L86) |
|  | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [screens/library.tsx:129](../../mobile/src/screens/library.tsx#L129) |
|  | (back) | [الرئيسية](home.md) | [screens/library.tsx:147](../../mobile/src/screens/library.tsx#L147) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `LifeSheet`
- `NoteSheet`
- `TieSheet`
