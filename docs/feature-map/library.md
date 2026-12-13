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
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:283](../../mobile/src/components/DarkSea.tsx#L283) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:284](../../mobile/src/components/DarkSea.tsx#L284) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:95](../../mobile/src/components/EventPlaces.tsx#L95) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:109](../../mobile/src/components/EventPlaces.tsx#L109) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:119](../../mobile/src/components/EventPlaces.tsx#L119) |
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
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:345](../../mobile/src/components/HomeFeed.tsx#L345) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:346](../../mobile/src/components/HomeFeed.tsx#L346) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:346](../../mobile/src/components/HomeFeed.tsx#L346) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:506](../../mobile/src/components/HomeFeed.tsx#L506) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:508](../../mobile/src/components/HomeFeed.tsx#L508) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:554](../../mobile/src/components/HomeFeed.tsx#L554) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:558](../../mobile/src/components/HomeFeed.tsx#L558) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:587](../../mobile/src/components/HomeFeed.tsx#L587) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:589](../../mobile/src/components/HomeFeed.tsx#L589) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:604](../../mobile/src/components/HomeFeed.tsx#L604) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:606](../../mobile/src/components/HomeFeed.tsx#L606) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:620](../../mobile/src/components/HomeFeed.tsx#L620) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:622](../../mobile/src/components/HomeFeed.tsx#L622) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:626](../../mobile/src/components/HomeFeed.tsx#L626) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:645](../../mobile/src/components/HomeFeed.tsx#L645) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:647](../../mobile/src/components/HomeFeed.tsx#L647) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:665](../../mobile/src/components/HomeFeed.tsx#L665) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:667](../../mobile/src/components/HomeFeed.tsx#L667) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:687](../../mobile/src/components/HomeFeed.tsx#L687) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:692](../../mobile/src/components/HomeFeed.tsx#L692) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:716](../../mobile/src/components/HomeFeed.tsx#L716) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:730](../../mobile/src/components/HomeFeed.tsx#L730) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:731](../../mobile/src/components/HomeFeed.tsx#L731) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:733](../../mobile/src/components/HomeFeed.tsx#L733) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:752](../../mobile/src/components/HomeFeed.tsx#L752) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:754](../../mobile/src/components/HomeFeed.tsx#L754) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:771](../../mobile/src/components/HomeFeed.tsx#L771) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:775](../../mobile/src/components/HomeFeed.tsx#L775) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:785](../../mobile/src/components/HomeFeed.tsx#L785) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:803](../../mobile/src/components/HomeFeed.tsx#L803) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:804](../../mobile/src/components/HomeFeed.tsx#L804) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:812](../../mobile/src/components/HomeFeed.tsx#L812) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:830](../../mobile/src/components/HomeFeed.tsx#L830) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:832](../../mobile/src/components/HomeFeed.tsx#L832) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:850](../../mobile/src/components/HomeFeed.tsx#L850) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:852](../../mobile/src/components/HomeFeed.tsx#L852) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:868](../../mobile/src/components/HomeFeed.tsx#L868) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:870](../../mobile/src/components/HomeFeed.tsx#L870) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:886](../../mobile/src/components/HomeFeed.tsx#L886) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:899](../../mobile/src/components/HomeFeed.tsx#L899) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:900](../../mobile/src/components/HomeFeed.tsx#L900) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:916](../../mobile/src/components/HomeFeed.tsx#L916) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:918](../../mobile/src/components/HomeFeed.tsx#L918) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:977](../../mobile/src/components/HomeFeed.tsx#L977) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:979](../../mobile/src/components/HomeFeed.tsx#L979) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1100](../../mobile/src/components/HomeFeed.tsx#L1100) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1102](../../mobile/src/components/HomeFeed.tsx#L1102) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1107](../../mobile/src/components/HomeFeed.tsx#L1107) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1110](../../mobile/src/components/HomeFeed.tsx#L1110) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1120](../../mobile/src/components/HomeFeed.tsx#L1120) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1122](../../mobile/src/components/HomeFeed.tsx#L1122) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1156](../../mobile/src/components/HomeFeed.tsx#L1156) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1158](../../mobile/src/components/HomeFeed.tsx#L1158) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1171](../../mobile/src/components/HomeFeed.tsx#L1171) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1173](../../mobile/src/components/HomeFeed.tsx#L1173) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1191](../../mobile/src/components/HomeFeed.tsx#L1191) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1194](../../mobile/src/components/HomeFeed.tsx#L1194) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1210](../../mobile/src/components/HomeFeed.tsx#L1210) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1213](../../mobile/src/components/HomeFeed.tsx#L1213) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1238](../../mobile/src/components/HomeFeed.tsx#L1238) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1240](../../mobile/src/components/HomeFeed.tsx#L1240) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1242](../../mobile/src/components/HomeFeed.tsx#L1242) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1264](../../mobile/src/components/HomeFeed.tsx#L1264) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1264](../../mobile/src/components/HomeFeed.tsx#L1264) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1266](../../mobile/src/components/HomeFeed.tsx#L1266) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1286](../../mobile/src/components/HomeFeed.tsx#L1286) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1288](../../mobile/src/components/HomeFeed.tsx#L1288) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1308](../../mobile/src/components/HomeFeed.tsx#L1308) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1310](../../mobile/src/components/HomeFeed.tsx#L1310) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1331](../../mobile/src/components/HomeFeed.tsx#L1331) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1333](../../mobile/src/components/HomeFeed.tsx#L1333) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1370](../../mobile/src/components/HomeFeed.tsx#L1370) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1371](../../mobile/src/components/HomeFeed.tsx#L1371) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1372](../../mobile/src/components/HomeFeed.tsx#L1372) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1373](../../mobile/src/components/HomeFeed.tsx#L1373) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1386](../../mobile/src/components/HomeFeed.tsx#L1386) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1421](../../mobile/src/components/HomeFeed.tsx#L1421) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1422](../../mobile/src/components/HomeFeed.tsx#L1422) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1436](../../mobile/src/components/HomeFeed.tsx#L1436) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1437](../../mobile/src/components/HomeFeed.tsx#L1437) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1575](../../mobile/src/components/HomeFeed.tsx#L1575) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1576](../../mobile/src/components/HomeFeed.tsx#L1576) |
| `SavedMukhtarPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1585](../../mobile/src/components/HomeFeed.tsx#L1585) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1586](../../mobile/src/components/HomeFeed.tsx#L1586) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1596](../../mobile/src/components/HomeFeed.tsx#L1596) |
| `SavedMufradatPost` | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1611](../../mobile/src/components/HomeFeed.tsx#L1611) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1622](../../mobile/src/components/HomeFeed.tsx#L1622) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1623](../../mobile/src/components/HomeFeed.tsx#L1623) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1639](../../mobile/src/components/HomeFeed.tsx#L1639) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1641](../../mobile/src/components/HomeFeed.tsx#L1641) |
| `SavedParagraphPost` | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1657](../../mobile/src/components/HomeFeed.tsx#L1657) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:18](../../mobile/src/components/LifeColumns.tsx#L18) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:18](../../mobile/src/components/LifeColumns.tsx#L18) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:88](../../mobile/src/components/LifeTimeline.tsx#L88) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:88](../../mobile/src/components/LifeTimeline.tsx#L88) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:127](../../mobile/src/components/LifeTimeline.tsx#L127) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:127](../../mobile/src/components/LifeTimeline.tsx#L127) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:257](../../mobile/src/components/PersonView.tsx#L257) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:275](../../mobile/src/components/PersonView.tsx#L275) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:176](../../mobile/src/components/RahmanScene.tsx#L176) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |
| `LibraryScreen` | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف عند آية](mushaf.md) | [screens/library.tsx:93](../../mobile/src/screens/library.tsx#L93) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [متشابهات القرآن](branches.md) | [screens/library.tsx:93](../../mobile/src/screens/library.tsx#L93) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [مقارنة السور](compare.md) | [screens/library.tsx:93](../../mobile/src/screens/library.tsx#L93) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [صفحة الآية](ayah.md) | [screens/library.tsx:93](../../mobile/src/screens/library.tsx#L93) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف](read.md) | [screens/library.tsx:93](../../mobile/src/screens/library.tsx#L93) |
|  | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [screens/library.tsx:140](../../mobile/src/screens/library.tsx#L140) |
|  | (back) | [الرئيسية](home.md) | [screens/library.tsx:158](../../mobile/src/screens/library.tsx#L158) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `LifeSheet`
- `NoteSheet`
- `TieSheet`
