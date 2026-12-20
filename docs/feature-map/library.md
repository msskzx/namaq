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
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:362](../../mobile/src/components/HomeFeed.tsx#L362) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:363](../../mobile/src/components/HomeFeed.tsx#L363) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:363](../../mobile/src/components/HomeFeed.tsx#L363) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:524](../../mobile/src/components/HomeFeed.tsx#L524) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:539](../../mobile/src/components/HomeFeed.tsx#L539) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:541](../../mobile/src/components/HomeFeed.tsx#L541) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:572](../../mobile/src/components/HomeFeed.tsx#L572) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:573](../../mobile/src/components/HomeFeed.tsx#L573) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:602](../../mobile/src/components/HomeFeed.tsx#L602) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:603](../../mobile/src/components/HomeFeed.tsx#L603) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:617](../../mobile/src/components/HomeFeed.tsx#L617) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:619](../../mobile/src/components/HomeFeed.tsx#L619) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:633](../../mobile/src/components/HomeFeed.tsx#L633) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:635](../../mobile/src/components/HomeFeed.tsx#L635) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:639](../../mobile/src/components/HomeFeed.tsx#L639) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:658](../../mobile/src/components/HomeFeed.tsx#L658) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:660](../../mobile/src/components/HomeFeed.tsx#L660) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:679](../../mobile/src/components/HomeFeed.tsx#L679) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:681](../../mobile/src/components/HomeFeed.tsx#L681) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:701](../../mobile/src/components/HomeFeed.tsx#L701) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:706](../../mobile/src/components/HomeFeed.tsx#L706) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:734](../../mobile/src/components/HomeFeed.tsx#L734) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:748](../../mobile/src/components/HomeFeed.tsx#L748) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:749](../../mobile/src/components/HomeFeed.tsx#L749) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:750](../../mobile/src/components/HomeFeed.tsx#L750) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:751](../../mobile/src/components/HomeFeed.tsx#L751) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:771](../../mobile/src/components/HomeFeed.tsx#L771) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:772](../../mobile/src/components/HomeFeed.tsx#L772) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:794](../../mobile/src/components/HomeFeed.tsx#L794) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:798](../../mobile/src/components/HomeFeed.tsx#L798) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:808](../../mobile/src/components/HomeFeed.tsx#L808) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:826](../../mobile/src/components/HomeFeed.tsx#L826) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:827](../../mobile/src/components/HomeFeed.tsx#L827) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:835](../../mobile/src/components/HomeFeed.tsx#L835) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:853](../../mobile/src/components/HomeFeed.tsx#L853) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:874](../../mobile/src/components/HomeFeed.tsx#L874) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:876](../../mobile/src/components/HomeFeed.tsx#L876) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:892](../../mobile/src/components/HomeFeed.tsx#L892) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:894](../../mobile/src/components/HomeFeed.tsx#L894) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:909](../../mobile/src/components/HomeFeed.tsx#L909) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:910](../../mobile/src/components/HomeFeed.tsx#L910) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:913](../../mobile/src/components/HomeFeed.tsx#L913) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:923](../../mobile/src/components/HomeFeed.tsx#L923) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:927](../../mobile/src/components/HomeFeed.tsx#L927) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:930](../../mobile/src/components/HomeFeed.tsx#L930) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:946](../../mobile/src/components/HomeFeed.tsx#L946) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:958](../../mobile/src/components/HomeFeed.tsx#L958) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:960](../../mobile/src/components/HomeFeed.tsx#L960) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1020](../../mobile/src/components/HomeFeed.tsx#L1020) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1022](../../mobile/src/components/HomeFeed.tsx#L1022) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1172](../../mobile/src/components/HomeFeed.tsx#L1172) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1174](../../mobile/src/components/HomeFeed.tsx#L1174) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1179](../../mobile/src/components/HomeFeed.tsx#L1179) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1182](../../mobile/src/components/HomeFeed.tsx#L1182) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1193](../../mobile/src/components/HomeFeed.tsx#L1193) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1194](../../mobile/src/components/HomeFeed.tsx#L1194) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1228](../../mobile/src/components/HomeFeed.tsx#L1228) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1230](../../mobile/src/components/HomeFeed.tsx#L1230) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1243](../../mobile/src/components/HomeFeed.tsx#L1243) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1245](../../mobile/src/components/HomeFeed.tsx#L1245) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1263](../../mobile/src/components/HomeFeed.tsx#L1263) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1266](../../mobile/src/components/HomeFeed.tsx#L1266) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1282](../../mobile/src/components/HomeFeed.tsx#L1282) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1285](../../mobile/src/components/HomeFeed.tsx#L1285) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1310](../../mobile/src/components/HomeFeed.tsx#L1310) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1312](../../mobile/src/components/HomeFeed.tsx#L1312) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1333](../../mobile/src/components/HomeFeed.tsx#L1333) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1333](../../mobile/src/components/HomeFeed.tsx#L1333) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1335](../../mobile/src/components/HomeFeed.tsx#L1335) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1357](../../mobile/src/components/HomeFeed.tsx#L1357) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1359](../../mobile/src/components/HomeFeed.tsx#L1359) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1379](../../mobile/src/components/HomeFeed.tsx#L1379) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1381](../../mobile/src/components/HomeFeed.tsx#L1381) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1403](../../mobile/src/components/HomeFeed.tsx#L1403) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1447](../../mobile/src/components/HomeFeed.tsx#L1447) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1448](../../mobile/src/components/HomeFeed.tsx#L1448) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1449](../../mobile/src/components/HomeFeed.tsx#L1449) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1450](../../mobile/src/components/HomeFeed.tsx#L1450) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1463](../../mobile/src/components/HomeFeed.tsx#L1463) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1499](../../mobile/src/components/HomeFeed.tsx#L1499) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1499](../../mobile/src/components/HomeFeed.tsx#L1499) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1500](../../mobile/src/components/HomeFeed.tsx#L1500) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1513](../../mobile/src/components/HomeFeed.tsx#L1513) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1515](../../mobile/src/components/HomeFeed.tsx#L1515) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1656](../../mobile/src/components/HomeFeed.tsx#L1656) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1657](../../mobile/src/components/HomeFeed.tsx#L1657) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1666](../../mobile/src/components/HomeFeed.tsx#L1666) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1666](../../mobile/src/components/HomeFeed.tsx#L1666) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1667](../../mobile/src/components/HomeFeed.tsx#L1667) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1677](../../mobile/src/components/HomeFeed.tsx#L1677) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1692](../../mobile/src/components/HomeFeed.tsx#L1692) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1703](../../mobile/src/components/HomeFeed.tsx#L1703) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1704](../../mobile/src/components/HomeFeed.tsx#L1704) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1718](../../mobile/src/components/HomeFeed.tsx#L1718) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1720](../../mobile/src/components/HomeFeed.tsx#L1720) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1735](../../mobile/src/components/HomeFeed.tsx#L1735) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1736](../../mobile/src/components/HomeFeed.tsx#L1736) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:260](../../mobile/src/components/PersonView.tsx#L260) |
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
