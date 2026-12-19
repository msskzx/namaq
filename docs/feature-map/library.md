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
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:296](../../mobile/src/components/DarkSea.tsx#L296) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:297](../../mobile/src/components/DarkSea.tsx#L297) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:101](../../mobile/src/components/EventPlaces.tsx#L101) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:118](../../mobile/src/components/EventPlaces.tsx#L118) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:128](../../mobile/src/components/EventPlaces.tsx#L128) |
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
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:361](../../mobile/src/components/HomeFeed.tsx#L361) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:362](../../mobile/src/components/HomeFeed.tsx#L362) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:362](../../mobile/src/components/HomeFeed.tsx#L362) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:523](../../mobile/src/components/HomeFeed.tsx#L523) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:524](../../mobile/src/components/HomeFeed.tsx#L524) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:538](../../mobile/src/components/HomeFeed.tsx#L538) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:540](../../mobile/src/components/HomeFeed.tsx#L540) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:571](../../mobile/src/components/HomeFeed.tsx#L571) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:572](../../mobile/src/components/HomeFeed.tsx#L572) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:601](../../mobile/src/components/HomeFeed.tsx#L601) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:602](../../mobile/src/components/HomeFeed.tsx#L602) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:616](../../mobile/src/components/HomeFeed.tsx#L616) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:618](../../mobile/src/components/HomeFeed.tsx#L618) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:632](../../mobile/src/components/HomeFeed.tsx#L632) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:634](../../mobile/src/components/HomeFeed.tsx#L634) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:638](../../mobile/src/components/HomeFeed.tsx#L638) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:657](../../mobile/src/components/HomeFeed.tsx#L657) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:659](../../mobile/src/components/HomeFeed.tsx#L659) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:678](../../mobile/src/components/HomeFeed.tsx#L678) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:680](../../mobile/src/components/HomeFeed.tsx#L680) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:700](../../mobile/src/components/HomeFeed.tsx#L700) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:705](../../mobile/src/components/HomeFeed.tsx#L705) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:733](../../mobile/src/components/HomeFeed.tsx#L733) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:747](../../mobile/src/components/HomeFeed.tsx#L747) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:748](../../mobile/src/components/HomeFeed.tsx#L748) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:749](../../mobile/src/components/HomeFeed.tsx#L749) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:750](../../mobile/src/components/HomeFeed.tsx#L750) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:770](../../mobile/src/components/HomeFeed.tsx#L770) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:771](../../mobile/src/components/HomeFeed.tsx#L771) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:792](../../mobile/src/components/HomeFeed.tsx#L792) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:796](../../mobile/src/components/HomeFeed.tsx#L796) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:806](../../mobile/src/components/HomeFeed.tsx#L806) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:824](../../mobile/src/components/HomeFeed.tsx#L824) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:825](../../mobile/src/components/HomeFeed.tsx#L825) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:833](../../mobile/src/components/HomeFeed.tsx#L833) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:851](../../mobile/src/components/HomeFeed.tsx#L851) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:853](../../mobile/src/components/HomeFeed.tsx#L853) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:871](../../mobile/src/components/HomeFeed.tsx#L871) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:873](../../mobile/src/components/HomeFeed.tsx#L873) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:889](../../mobile/src/components/HomeFeed.tsx#L889) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:891](../../mobile/src/components/HomeFeed.tsx#L891) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:906](../../mobile/src/components/HomeFeed.tsx#L906) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:907](../../mobile/src/components/HomeFeed.tsx#L907) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:910](../../mobile/src/components/HomeFeed.tsx#L910) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:920](../../mobile/src/components/HomeFeed.tsx#L920) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:921](../../mobile/src/components/HomeFeed.tsx#L921) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:927](../../mobile/src/components/HomeFeed.tsx#L927) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:940](../../mobile/src/components/HomeFeed.tsx#L940) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:955](../../mobile/src/components/HomeFeed.tsx#L955) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:957](../../mobile/src/components/HomeFeed.tsx#L957) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1017](../../mobile/src/components/HomeFeed.tsx#L1017) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1019](../../mobile/src/components/HomeFeed.tsx#L1019) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1169](../../mobile/src/components/HomeFeed.tsx#L1169) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1171](../../mobile/src/components/HomeFeed.tsx#L1171) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1176](../../mobile/src/components/HomeFeed.tsx#L1176) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1179](../../mobile/src/components/HomeFeed.tsx#L1179) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1190](../../mobile/src/components/HomeFeed.tsx#L1190) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1191](../../mobile/src/components/HomeFeed.tsx#L1191) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1226](../../mobile/src/components/HomeFeed.tsx#L1226) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1228](../../mobile/src/components/HomeFeed.tsx#L1228) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1241](../../mobile/src/components/HomeFeed.tsx#L1241) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1243](../../mobile/src/components/HomeFeed.tsx#L1243) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1261](../../mobile/src/components/HomeFeed.tsx#L1261) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1264](../../mobile/src/components/HomeFeed.tsx#L1264) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1280](../../mobile/src/components/HomeFeed.tsx#L1280) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1283](../../mobile/src/components/HomeFeed.tsx#L1283) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1310](../../mobile/src/components/HomeFeed.tsx#L1310) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1312](../../mobile/src/components/HomeFeed.tsx#L1312) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1338](../../mobile/src/components/HomeFeed.tsx#L1338) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1338](../../mobile/src/components/HomeFeed.tsx#L1338) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1340](../../mobile/src/components/HomeFeed.tsx#L1340) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1362](../../mobile/src/components/HomeFeed.tsx#L1362) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1364](../../mobile/src/components/HomeFeed.tsx#L1364) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1384](../../mobile/src/components/HomeFeed.tsx#L1384) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1386](../../mobile/src/components/HomeFeed.tsx#L1386) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1408](../../mobile/src/components/HomeFeed.tsx#L1408) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1409](../../mobile/src/components/HomeFeed.tsx#L1409) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1452](../../mobile/src/components/HomeFeed.tsx#L1452) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1453](../../mobile/src/components/HomeFeed.tsx#L1453) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1454](../../mobile/src/components/HomeFeed.tsx#L1454) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1455](../../mobile/src/components/HomeFeed.tsx#L1455) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1468](../../mobile/src/components/HomeFeed.tsx#L1468) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1504](../../mobile/src/components/HomeFeed.tsx#L1504) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1504](../../mobile/src/components/HomeFeed.tsx#L1504) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1505](../../mobile/src/components/HomeFeed.tsx#L1505) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1518](../../mobile/src/components/HomeFeed.tsx#L1518) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1520](../../mobile/src/components/HomeFeed.tsx#L1520) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1661](../../mobile/src/components/HomeFeed.tsx#L1661) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1662](../../mobile/src/components/HomeFeed.tsx#L1662) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1671](../../mobile/src/components/HomeFeed.tsx#L1671) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1671](../../mobile/src/components/HomeFeed.tsx#L1671) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1672](../../mobile/src/components/HomeFeed.tsx#L1672) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1682](../../mobile/src/components/HomeFeed.tsx#L1682) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1697](../../mobile/src/components/HomeFeed.tsx#L1697) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1708](../../mobile/src/components/HomeFeed.tsx#L1708) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1709](../../mobile/src/components/HomeFeed.tsx#L1709) |
|  | (onPress) | [المصطلح](term.md) | [components/HomeFeed.tsx:1714](../../mobile/src/components/HomeFeed.tsx#L1714) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1727](../../mobile/src/components/HomeFeed.tsx#L1727) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1729](../../mobile/src/components/HomeFeed.tsx#L1729) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1744](../../mobile/src/components/HomeFeed.tsx#L1744) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1745](../../mobile/src/components/HomeFeed.tsx#L1745) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:258](../../mobile/src/components/PersonView.tsx#L258) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:281](../../mobile/src/components/PersonView.tsx#L281) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:258](../../mobile/src/components/RahmanScene.tsx#L258) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:38](../../mobile/src/components/SahihSaying.tsx#L38) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |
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
- `NoteSheet`
- `TieSheet`
