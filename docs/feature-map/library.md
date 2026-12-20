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
  me -.-> sheet3{{"NameSheet"}}
  me -.-> sheet4{{"NoteSheet"}}
  me -.-> sheet5{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:296](../../mobile/src/components/DarkSea.tsx#L296) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:297](../../mobile/src/components/DarkSea.tsx#L297) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:102](../../mobile/src/components/EventPlaces.tsx#L102) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:119](../../mobile/src/components/EventPlaces.tsx#L119) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:129](../../mobile/src/components/EventPlaces.tsx#L129) |
| `useHomeCards` | (onPress) | [المصحف عند آية](mushaf.md) | [components/HomeCards.tsx:84](../../mobile/src/components/HomeCards.tsx#L84) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:84](../../mobile/src/components/HomeCards.tsx#L84) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/HomeCards.tsx:84](../../mobile/src/components/HomeCards.tsx#L84) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeCards.tsx:103](../../mobile/src/components/HomeCards.tsx#L103) |
|  | افتح المقارنة | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:106](../../mobile/src/components/HomeCards.tsx#L106) |
|  | افتح المقارنة | [مقارنة السور](compare.md) | [components/HomeCards.tsx:106](../../mobile/src/components/HomeCards.tsx#L106) |
|  | افتح المقارنة | [المصحف](read.md) | [components/HomeCards.tsx:106](../../mobile/src/components/HomeCards.tsx#L106) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeCards.tsx:110](../../mobile/src/components/HomeCards.tsx#L110) |
|  | (onPick) | [المصحف عند آية](mushaf.md) | [components/HomeCards.tsx:113](../../mobile/src/components/HomeCards.tsx#L113) |
|  | (onPick) | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:113](../../mobile/src/components/HomeCards.tsx#L113) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/HomeCards.tsx:113](../../mobile/src/components/HomeCards.tsx#L113) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:367](../../mobile/src/components/HomeFeed.tsx#L367) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:368](../../mobile/src/components/HomeFeed.tsx#L368) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:368](../../mobile/src/components/HomeFeed.tsx#L368) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:535](../../mobile/src/components/HomeFeed.tsx#L535) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:536](../../mobile/src/components/HomeFeed.tsx#L536) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:550](../../mobile/src/components/HomeFeed.tsx#L550) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:552](../../mobile/src/components/HomeFeed.tsx#L552) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:583](../../mobile/src/components/HomeFeed.tsx#L583) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:584](../../mobile/src/components/HomeFeed.tsx#L584) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:613](../../mobile/src/components/HomeFeed.tsx#L613) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:614](../../mobile/src/components/HomeFeed.tsx#L614) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:628](../../mobile/src/components/HomeFeed.tsx#L628) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:630](../../mobile/src/components/HomeFeed.tsx#L630) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:644](../../mobile/src/components/HomeFeed.tsx#L644) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:646](../../mobile/src/components/HomeFeed.tsx#L646) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:650](../../mobile/src/components/HomeFeed.tsx#L650) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:669](../../mobile/src/components/HomeFeed.tsx#L669) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:671](../../mobile/src/components/HomeFeed.tsx#L671) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:690](../../mobile/src/components/HomeFeed.tsx#L690) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:692](../../mobile/src/components/HomeFeed.tsx#L692) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:712](../../mobile/src/components/HomeFeed.tsx#L712) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:717](../../mobile/src/components/HomeFeed.tsx#L717) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:745](../../mobile/src/components/HomeFeed.tsx#L745) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:759](../../mobile/src/components/HomeFeed.tsx#L759) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:760](../../mobile/src/components/HomeFeed.tsx#L760) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:761](../../mobile/src/components/HomeFeed.tsx#L761) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:762](../../mobile/src/components/HomeFeed.tsx#L762) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:782](../../mobile/src/components/HomeFeed.tsx#L782) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:783](../../mobile/src/components/HomeFeed.tsx#L783) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:805](../../mobile/src/components/HomeFeed.tsx#L805) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:809](../../mobile/src/components/HomeFeed.tsx#L809) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:819](../../mobile/src/components/HomeFeed.tsx#L819) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:837](../../mobile/src/components/HomeFeed.tsx#L837) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:838](../../mobile/src/components/HomeFeed.tsx#L838) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:846](../../mobile/src/components/HomeFeed.tsx#L846) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:864](../../mobile/src/components/HomeFeed.tsx#L864) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:866](../../mobile/src/components/HomeFeed.tsx#L866) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:887](../../mobile/src/components/HomeFeed.tsx#L887) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:903](../../mobile/src/components/HomeFeed.tsx#L903) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:905](../../mobile/src/components/HomeFeed.tsx#L905) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:920](../../mobile/src/components/HomeFeed.tsx#L920) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:921](../../mobile/src/components/HomeFeed.tsx#L921) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:934](../../mobile/src/components/HomeFeed.tsx#L934) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:935](../../mobile/src/components/HomeFeed.tsx#L935) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:938](../../mobile/src/components/HomeFeed.tsx#L938) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:941](../../mobile/src/components/HomeFeed.tsx#L941) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:954](../../mobile/src/components/HomeFeed.tsx#L954) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:957](../../mobile/src/components/HomeFeed.tsx#L957) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:969](../../mobile/src/components/HomeFeed.tsx#L969) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:971](../../mobile/src/components/HomeFeed.tsx#L971) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1031](../../mobile/src/components/HomeFeed.tsx#L1031) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1033](../../mobile/src/components/HomeFeed.tsx#L1033) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1219](../../mobile/src/components/HomeFeed.tsx#L1219) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1221](../../mobile/src/components/HomeFeed.tsx#L1221) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1226](../../mobile/src/components/HomeFeed.tsx#L1226) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1229](../../mobile/src/components/HomeFeed.tsx#L1229) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1240](../../mobile/src/components/HomeFeed.tsx#L1240) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1241](../../mobile/src/components/HomeFeed.tsx#L1241) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1275](../../mobile/src/components/HomeFeed.tsx#L1275) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1277](../../mobile/src/components/HomeFeed.tsx#L1277) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1290](../../mobile/src/components/HomeFeed.tsx#L1290) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1292](../../mobile/src/components/HomeFeed.tsx#L1292) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1310](../../mobile/src/components/HomeFeed.tsx#L1310) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1313](../../mobile/src/components/HomeFeed.tsx#L1313) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1329](../../mobile/src/components/HomeFeed.tsx#L1329) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1332](../../mobile/src/components/HomeFeed.tsx#L1332) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1357](../../mobile/src/components/HomeFeed.tsx#L1357) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1359](../../mobile/src/components/HomeFeed.tsx#L1359) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1380](../../mobile/src/components/HomeFeed.tsx#L1380) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1380](../../mobile/src/components/HomeFeed.tsx#L1380) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1382](../../mobile/src/components/HomeFeed.tsx#L1382) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1406](../../mobile/src/components/HomeFeed.tsx#L1406) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1426](../../mobile/src/components/HomeFeed.tsx#L1426) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1428](../../mobile/src/components/HomeFeed.tsx#L1428) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1450](../../mobile/src/components/HomeFeed.tsx#L1450) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1451](../../mobile/src/components/HomeFeed.tsx#L1451) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1494](../../mobile/src/components/HomeFeed.tsx#L1494) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1495](../../mobile/src/components/HomeFeed.tsx#L1495) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1496](../../mobile/src/components/HomeFeed.tsx#L1496) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1497](../../mobile/src/components/HomeFeed.tsx#L1497) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1510](../../mobile/src/components/HomeFeed.tsx#L1510) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1546](../../mobile/src/components/HomeFeed.tsx#L1546) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1546](../../mobile/src/components/HomeFeed.tsx#L1546) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1547](../../mobile/src/components/HomeFeed.tsx#L1547) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1560](../../mobile/src/components/HomeFeed.tsx#L1560) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1562](../../mobile/src/components/HomeFeed.tsx#L1562) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1703](../../mobile/src/components/HomeFeed.tsx#L1703) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1704](../../mobile/src/components/HomeFeed.tsx#L1704) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1713](../../mobile/src/components/HomeFeed.tsx#L1713) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1713](../../mobile/src/components/HomeFeed.tsx#L1713) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1714](../../mobile/src/components/HomeFeed.tsx#L1714) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1724](../../mobile/src/components/HomeFeed.tsx#L1724) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1739](../../mobile/src/components/HomeFeed.tsx#L1739) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1750](../../mobile/src/components/HomeFeed.tsx#L1750) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1751](../../mobile/src/components/HomeFeed.tsx#L1751) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1765](../../mobile/src/components/HomeFeed.tsx#L1765) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1767](../../mobile/src/components/HomeFeed.tsx#L1767) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1782](../../mobile/src/components/HomeFeed.tsx#L1782) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1783](../../mobile/src/components/HomeFeed.tsx#L1783) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:263](../../mobile/src/components/PersonView.tsx#L263) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:258](../../mobile/src/components/RahmanScene.tsx#L258) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:38](../../mobile/src/components/SahihSaying.tsx#L38) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:23](../../mobile/src/components/tarajim/NameChips.tsx#L23) |
| `LibraryScreen` | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف عند آية](mushaf.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [متشابهات القرآن](branches.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [مقارنة السور](compare.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [صفحة الآية](ayah.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف](read.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [screens/library.tsx:145](../../mobile/src/screens/library.tsx#L145) |
|  | (back) | [الرئيسية](home.md) | [screens/library.tsx:163](../../mobile/src/screens/library.tsx#L163) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `LifeSheet`
- `NameSheet`
- `NoteSheet`
- `TieSheet`
