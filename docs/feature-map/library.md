# مدونتي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/library.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مدونتي"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الاختبارات"]) --> me
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"LifeSheet"}}
  me -.-> sheet3{{"NoteSheet"}}
  me -.-> sheet4{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:230](../../mobile/src/components/DarkSea.tsx#L230) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:231](../../mobile/src/components/DarkSea.tsx#L231) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:92](../../mobile/src/components/EventPlaces.tsx#L92) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:106](../../mobile/src/components/EventPlaces.tsx#L106) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:116](../../mobile/src/components/EventPlaces.tsx#L116) |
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
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:334](../../mobile/src/components/HomeFeed.tsx#L334) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:335](../../mobile/src/components/HomeFeed.tsx#L335) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:335](../../mobile/src/components/HomeFeed.tsx#L335) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:493](../../mobile/src/components/HomeFeed.tsx#L493) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:495](../../mobile/src/components/HomeFeed.tsx#L495) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:514](../../mobile/src/components/HomeFeed.tsx#L514) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:532](../../mobile/src/components/HomeFeed.tsx#L532) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:535](../../mobile/src/components/HomeFeed.tsx#L535) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:552](../../mobile/src/components/HomeFeed.tsx#L552) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:554](../../mobile/src/components/HomeFeed.tsx#L554) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:569](../../mobile/src/components/HomeFeed.tsx#L569) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:571](../../mobile/src/components/HomeFeed.tsx#L571) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:585](../../mobile/src/components/HomeFeed.tsx#L585) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:587](../../mobile/src/components/HomeFeed.tsx#L587) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:591](../../mobile/src/components/HomeFeed.tsx#L591) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:610](../../mobile/src/components/HomeFeed.tsx#L610) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:612](../../mobile/src/components/HomeFeed.tsx#L612) |
| `LivesPost` | قارن حياة ‹› و‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:630](../../mobile/src/components/HomeFeed.tsx#L630) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:632](../../mobile/src/components/HomeFeed.tsx#L632) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:648](../../mobile/src/components/HomeFeed.tsx#L648) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:651](../../mobile/src/components/HomeFeed.tsx#L651) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:672](../../mobile/src/components/HomeFeed.tsx#L672) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:686](../../mobile/src/components/HomeFeed.tsx#L686) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:687](../../mobile/src/components/HomeFeed.tsx#L687) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:687](../../mobile/src/components/HomeFeed.tsx#L687) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:688](../../mobile/src/components/HomeFeed.tsx#L688) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:689](../../mobile/src/components/HomeFeed.tsx#L689) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:690](../../mobile/src/components/HomeFeed.tsx#L690) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:713](../../mobile/src/components/HomeFeed.tsx#L713) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:715](../../mobile/src/components/HomeFeed.tsx#L715) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:736](../../mobile/src/components/HomeFeed.tsx#L736) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:746](../../mobile/src/components/HomeFeed.tsx#L746) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:765](../../mobile/src/components/HomeFeed.tsx#L765) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:766](../../mobile/src/components/HomeFeed.tsx#L766) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:775](../../mobile/src/components/HomeFeed.tsx#L775) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:793](../../mobile/src/components/HomeFeed.tsx#L793) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:795](../../mobile/src/components/HomeFeed.tsx#L795) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:813](../../mobile/src/components/HomeFeed.tsx#L813) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:815](../../mobile/src/components/HomeFeed.tsx#L815) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:828](../../mobile/src/components/HomeFeed.tsx#L828) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:830](../../mobile/src/components/HomeFeed.tsx#L830) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:832](../../mobile/src/components/HomeFeed.tsx#L832) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:846](../../mobile/src/components/HomeFeed.tsx#L846) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:847](../../mobile/src/components/HomeFeed.tsx#L847) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:859](../../mobile/src/components/HomeFeed.tsx#L859) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:860](../../mobile/src/components/HomeFeed.tsx#L860) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:876](../../mobile/src/components/HomeFeed.tsx#L876) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:878](../../mobile/src/components/HomeFeed.tsx#L878) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:938](../../mobile/src/components/HomeFeed.tsx#L938) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:940](../../mobile/src/components/HomeFeed.tsx#L940) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1063](../../mobile/src/components/HomeFeed.tsx#L1063) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1065](../../mobile/src/components/HomeFeed.tsx#L1065) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1070](../../mobile/src/components/HomeFeed.tsx#L1070) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1073](../../mobile/src/components/HomeFeed.tsx#L1073) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1083](../../mobile/src/components/HomeFeed.tsx#L1083) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1085](../../mobile/src/components/HomeFeed.tsx#L1085) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1119](../../mobile/src/components/HomeFeed.tsx#L1119) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1121](../../mobile/src/components/HomeFeed.tsx#L1121) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1134](../../mobile/src/components/HomeFeed.tsx#L1134) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1136](../../mobile/src/components/HomeFeed.tsx#L1136) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1154](../../mobile/src/components/HomeFeed.tsx#L1154) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1157](../../mobile/src/components/HomeFeed.tsx#L1157) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1170](../../mobile/src/components/HomeFeed.tsx#L1170) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1172](../../mobile/src/components/HomeFeed.tsx#L1172) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1192](../../mobile/src/components/HomeFeed.tsx#L1192) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1194](../../mobile/src/components/HomeFeed.tsx#L1194) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1196](../../mobile/src/components/HomeFeed.tsx#L1196) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1227](../../mobile/src/components/HomeFeed.tsx#L1227) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1227](../../mobile/src/components/HomeFeed.tsx#L1227) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1229](../../mobile/src/components/HomeFeed.tsx#L1229) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1268](../../mobile/src/components/HomeFeed.tsx#L1268) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1270](../../mobile/src/components/HomeFeed.tsx#L1270) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1290](../../mobile/src/components/HomeFeed.tsx#L1290) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1292](../../mobile/src/components/HomeFeed.tsx#L1292) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1312](../../mobile/src/components/HomeFeed.tsx#L1312) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1314](../../mobile/src/components/HomeFeed.tsx#L1314) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1349](../../mobile/src/components/HomeFeed.tsx#L1349) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1350](../../mobile/src/components/HomeFeed.tsx#L1350) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1351](../../mobile/src/components/HomeFeed.tsx#L1351) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1352](../../mobile/src/components/HomeFeed.tsx#L1352) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1364](../../mobile/src/components/HomeFeed.tsx#L1364) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1393](../../mobile/src/components/HomeFeed.tsx#L1393) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1394](../../mobile/src/components/HomeFeed.tsx#L1394) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1408](../../mobile/src/components/HomeFeed.tsx#L1408) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1409](../../mobile/src/components/HomeFeed.tsx#L1409) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:24](../../mobile/src/components/NasabTree.tsx#L24) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:175](../../mobile/src/components/RahmanScene.tsx#L175) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `TiesChain` | (open) | [الصلات](ties.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:119](../../mobile/src/components/scenes/RahmanPage.tsx#L119) |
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
