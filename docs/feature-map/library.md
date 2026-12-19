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
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:729](../../mobile/src/components/HomeFeed.tsx#L729) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:743](../../mobile/src/components/HomeFeed.tsx#L743) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:744](../../mobile/src/components/HomeFeed.tsx#L744) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:745](../../mobile/src/components/HomeFeed.tsx#L745) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:746](../../mobile/src/components/HomeFeed.tsx#L746) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:766](../../mobile/src/components/HomeFeed.tsx#L766) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:767](../../mobile/src/components/HomeFeed.tsx#L767) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:788](../../mobile/src/components/HomeFeed.tsx#L788) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:792](../../mobile/src/components/HomeFeed.tsx#L792) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:802](../../mobile/src/components/HomeFeed.tsx#L802) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:820](../../mobile/src/components/HomeFeed.tsx#L820) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:821](../../mobile/src/components/HomeFeed.tsx#L821) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:829](../../mobile/src/components/HomeFeed.tsx#L829) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:847](../../mobile/src/components/HomeFeed.tsx#L847) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:849](../../mobile/src/components/HomeFeed.tsx#L849) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:867](../../mobile/src/components/HomeFeed.tsx#L867) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:869](../../mobile/src/components/HomeFeed.tsx#L869) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:887](../../mobile/src/components/HomeFeed.tsx#L887) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:902](../../mobile/src/components/HomeFeed.tsx#L902) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:903](../../mobile/src/components/HomeFeed.tsx#L903) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:906](../../mobile/src/components/HomeFeed.tsx#L906) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:916](../../mobile/src/components/HomeFeed.tsx#L916) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:917](../../mobile/src/components/HomeFeed.tsx#L917) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:920](../../mobile/src/components/HomeFeed.tsx#L920) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:923](../../mobile/src/components/HomeFeed.tsx#L923) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:936](../../mobile/src/components/HomeFeed.tsx#L936) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:939](../../mobile/src/components/HomeFeed.tsx#L939) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:951](../../mobile/src/components/HomeFeed.tsx#L951) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:953](../../mobile/src/components/HomeFeed.tsx#L953) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1013](../../mobile/src/components/HomeFeed.tsx#L1013) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1015](../../mobile/src/components/HomeFeed.tsx#L1015) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1165](../../mobile/src/components/HomeFeed.tsx#L1165) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1167](../../mobile/src/components/HomeFeed.tsx#L1167) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1172](../../mobile/src/components/HomeFeed.tsx#L1172) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1175](../../mobile/src/components/HomeFeed.tsx#L1175) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1186](../../mobile/src/components/HomeFeed.tsx#L1186) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1187](../../mobile/src/components/HomeFeed.tsx#L1187) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1222](../../mobile/src/components/HomeFeed.tsx#L1222) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1224](../../mobile/src/components/HomeFeed.tsx#L1224) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1237](../../mobile/src/components/HomeFeed.tsx#L1237) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1239](../../mobile/src/components/HomeFeed.tsx#L1239) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1257](../../mobile/src/components/HomeFeed.tsx#L1257) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1260](../../mobile/src/components/HomeFeed.tsx#L1260) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1276](../../mobile/src/components/HomeFeed.tsx#L1276) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1279](../../mobile/src/components/HomeFeed.tsx#L1279) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1306](../../mobile/src/components/HomeFeed.tsx#L1306) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1308](../../mobile/src/components/HomeFeed.tsx#L1308) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1334](../../mobile/src/components/HomeFeed.tsx#L1334) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1334](../../mobile/src/components/HomeFeed.tsx#L1334) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1336](../../mobile/src/components/HomeFeed.tsx#L1336) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1358](../../mobile/src/components/HomeFeed.tsx#L1358) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1360](../../mobile/src/components/HomeFeed.tsx#L1360) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1380](../../mobile/src/components/HomeFeed.tsx#L1380) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1382](../../mobile/src/components/HomeFeed.tsx#L1382) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1405](../../mobile/src/components/HomeFeed.tsx#L1405) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1448](../../mobile/src/components/HomeFeed.tsx#L1448) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1449](../../mobile/src/components/HomeFeed.tsx#L1449) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1450](../../mobile/src/components/HomeFeed.tsx#L1450) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1451](../../mobile/src/components/HomeFeed.tsx#L1451) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1464](../../mobile/src/components/HomeFeed.tsx#L1464) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1500](../../mobile/src/components/HomeFeed.tsx#L1500) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1500](../../mobile/src/components/HomeFeed.tsx#L1500) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1501](../../mobile/src/components/HomeFeed.tsx#L1501) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1514](../../mobile/src/components/HomeFeed.tsx#L1514) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1516](../../mobile/src/components/HomeFeed.tsx#L1516) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1657](../../mobile/src/components/HomeFeed.tsx#L1657) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1658](../../mobile/src/components/HomeFeed.tsx#L1658) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1667](../../mobile/src/components/HomeFeed.tsx#L1667) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1667](../../mobile/src/components/HomeFeed.tsx#L1667) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1668](../../mobile/src/components/HomeFeed.tsx#L1668) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1678](../../mobile/src/components/HomeFeed.tsx#L1678) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1693](../../mobile/src/components/HomeFeed.tsx#L1693) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1704](../../mobile/src/components/HomeFeed.tsx#L1704) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1705](../../mobile/src/components/HomeFeed.tsx#L1705) |
|  | (onPress) | [المصطلح](term.md) | [components/HomeFeed.tsx:1710](../../mobile/src/components/HomeFeed.tsx#L1710) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1723](../../mobile/src/components/HomeFeed.tsx#L1723) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1725](../../mobile/src/components/HomeFeed.tsx#L1725) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1740](../../mobile/src/components/HomeFeed.tsx#L1740) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1741](../../mobile/src/components/HomeFeed.tsx#L1741) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:259](../../mobile/src/components/PersonView.tsx#L259) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:247](../../mobile/src/components/RahmanScene.tsx#L247) |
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
