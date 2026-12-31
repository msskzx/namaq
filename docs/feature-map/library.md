# مدونتي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/library.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مدونتي"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["جواب السؤال"]) --> me
  in2(["سؤال من البحث"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["العلم"]) --> me
  in5(["الأدوات"]) --> me
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"LifeSheet"}}
  me -.-> sheet3{{"MoreMenu"}}
  me -.-> sheet4{{"NameSheet"}}
  me -.-> sheet5{{"NoteSheet"}}
  me -.-> sheet6{{"TieSheet"}}
  me -.-> sheet7{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [الأدوات](tools.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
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
| `ForgottenPost` | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:437](../../mobile/src/components/HomeFeed.tsx#L437) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:620](../../mobile/src/components/HomeFeed.tsx#L620) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:621](../../mobile/src/components/HomeFeed.tsx#L621) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:636](../../mobile/src/components/HomeFeed.tsx#L636) |
| `NamePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:670](../../mobile/src/components/HomeFeed.tsx#L670) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:671](../../mobile/src/components/HomeFeed.tsx#L671) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:701](../../mobile/src/components/HomeFeed.tsx#L701) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:702](../../mobile/src/components/HomeFeed.tsx#L702) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:717](../../mobile/src/components/HomeFeed.tsx#L717) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:719](../../mobile/src/components/HomeFeed.tsx#L719) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:734](../../mobile/src/components/HomeFeed.tsx#L734) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:736](../../mobile/src/components/HomeFeed.tsx#L736) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:740](../../mobile/src/components/HomeFeed.tsx#L740) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:760](../../mobile/src/components/HomeFeed.tsx#L760) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:788](../../mobile/src/components/HomeFeed.tsx#L788) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:811](../../mobile/src/components/HomeFeed.tsx#L811) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:846](../../mobile/src/components/HomeFeed.tsx#L846) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:859](../../mobile/src/components/HomeFeed.tsx#L859) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:860](../../mobile/src/components/HomeFeed.tsx#L860) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:862](../../mobile/src/components/HomeFeed.tsx#L862) |
| `BattlePost` | (open) | [الغزوة](battle.md) | [components/HomeFeed.tsx:884](../../mobile/src/components/HomeFeed.tsx#L884) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:910](../../mobile/src/components/HomeFeed.tsx#L910) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:914](../../mobile/src/components/HomeFeed.tsx#L914) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:944](../../mobile/src/components/HomeFeed.tsx#L944) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:952](../../mobile/src/components/HomeFeed.tsx#L952) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:973](../../mobile/src/components/HomeFeed.tsx#L973) |
|  | (openSource) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:976](../../mobile/src/components/HomeFeed.tsx#L976) |
|  | (openSource) | [الحديث](hadith.md) | [components/HomeFeed.tsx:976](../../mobile/src/components/HomeFeed.tsx#L976) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:984](../../mobile/src/components/HomeFeed.tsx#L984) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [نوع من فواتح السور](opening-kind.md) | [components/HomeFeed.tsx:999](../../mobile/src/components/HomeFeed.tsx#L999) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:1001](../../mobile/src/components/HomeFeed.tsx#L1001) |
| `OathPost` | افتح ‹› في الأقسام | [نوع من الأقسام](oath-part.md) | [components/HomeFeed.tsx:1018](../../mobile/src/components/HomeFeed.tsx#L1018) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1020](../../mobile/src/components/HomeFeed.tsx#L1020) |
| `SurahAimPost` | (open) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1037](../../mobile/src/components/HomeFeed.tsx#L1037) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1038](../../mobile/src/components/HomeFeed.tsx#L1038) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1040](../../mobile/src/components/HomeFeed.tsx#L1040) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1042](../../mobile/src/components/HomeFeed.tsx#L1042) |
| `SurahLinkPost` | (open) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1054](../../mobile/src/components/HomeFeed.tsx#L1054) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1055](../../mobile/src/components/HomeFeed.tsx#L1055) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1058](../../mobile/src/components/HomeFeed.tsx#L1058) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1061](../../mobile/src/components/HomeFeed.tsx#L1061) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1074](../../mobile/src/components/HomeFeed.tsx#L1074) |
|  | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1075](../../mobile/src/components/HomeFeed.tsx#L1075) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1078](../../mobile/src/components/HomeFeed.tsx#L1078) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1147](../../mobile/src/components/HomeFeed.tsx#L1147) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1148](../../mobile/src/components/HomeFeed.tsx#L1148) |
| `ScenePost` | (show) | [المشهد](scene.md) | [components/HomeFeed.tsx:1240](../../mobile/src/components/HomeFeed.tsx#L1240) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1242](../../mobile/src/components/HomeFeed.tsx#L1242) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1257](../../mobile/src/components/HomeFeed.tsx#L1257) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1258](../../mobile/src/components/HomeFeed.tsx#L1258) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1262](../../mobile/src/components/HomeFeed.tsx#L1262) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1296](../../mobile/src/components/HomeFeed.tsx#L1296) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1298](../../mobile/src/components/HomeFeed.tsx#L1298) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1312](../../mobile/src/components/HomeFeed.tsx#L1312) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1314](../../mobile/src/components/HomeFeed.tsx#L1314) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1360](../../mobile/src/components/HomeFeed.tsx#L1360) |
|  | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:1363](../../mobile/src/components/HomeFeed.tsx#L1363) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1363](../../mobile/src/components/HomeFeed.tsx#L1363) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1406](../../mobile/src/components/HomeFeed.tsx#L1406) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1435](../../mobile/src/components/HomeFeed.tsx#L1435) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1437](../../mobile/src/components/HomeFeed.tsx#L1437) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1459](../../mobile/src/components/HomeFeed.tsx#L1459) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1459](../../mobile/src/components/HomeFeed.tsx#L1459) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1461](../../mobile/src/components/HomeFeed.tsx#L1461) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1485](../../mobile/src/components/HomeFeed.tsx#L1485) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1487](../../mobile/src/components/HomeFeed.tsx#L1487) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1509](../../mobile/src/components/HomeFeed.tsx#L1509) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1511](../../mobile/src/components/HomeFeed.tsx#L1511) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1534](../../mobile/src/components/HomeFeed.tsx#L1534) |
|  | افتح الرواية | [رواية من الغزوة](battle-report.md) | [components/HomeFeed.tsx:1535](../../mobile/src/components/HomeFeed.tsx#L1535) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1578](../../mobile/src/components/HomeFeed.tsx#L1578) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1579](../../mobile/src/components/HomeFeed.tsx#L1579) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1580](../../mobile/src/components/HomeFeed.tsx#L1580) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1581](../../mobile/src/components/HomeFeed.tsx#L1581) |
| `openNote` | (tafsir) | [الكتاب](book.md) | [components/HomeFeed.tsx:1585](../../mobile/src/components/HomeFeed.tsx#L1585) |
|  | (balagha) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1586](../../mobile/src/components/HomeFeed.tsx#L1586) |
|  | (irab) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1587](../../mobile/src/components/HomeFeed.tsx#L1587) |
|  | (qiraat) | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1588](../../mobile/src/components/HomeFeed.tsx#L1588) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1640](../../mobile/src/components/HomeFeed.tsx#L1640) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1640](../../mobile/src/components/HomeFeed.tsx#L1640) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1641](../../mobile/src/components/HomeFeed.tsx#L1641) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1663](../../mobile/src/components/HomeFeed.tsx#L1663) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1664](../../mobile/src/components/HomeFeed.tsx#L1664) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1803](../../mobile/src/components/HomeFeed.tsx#L1803) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1804](../../mobile/src/components/HomeFeed.tsx#L1804) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1814](../../mobile/src/components/HomeFeed.tsx#L1814) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1814](../../mobile/src/components/HomeFeed.tsx#L1814) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1815](../../mobile/src/components/HomeFeed.tsx#L1815) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1826](../../mobile/src/components/HomeFeed.tsx#L1826) |
| `SavedReportPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1838](../../mobile/src/components/HomeFeed.tsx#L1838) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1839](../../mobile/src/components/HomeFeed.tsx#L1839) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1855](../../mobile/src/components/HomeFeed.tsx#L1855) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1866](../../mobile/src/components/HomeFeed.tsx#L1866) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1868](../../mobile/src/components/HomeFeed.tsx#L1868) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1884](../../mobile/src/components/HomeFeed.tsx#L1884) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1886](../../mobile/src/components/HomeFeed.tsx#L1886) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1902](../../mobile/src/components/HomeFeed.tsx#L1902) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1902](../../mobile/src/components/HomeFeed.tsx#L1902) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1903](../../mobile/src/components/HomeFeed.tsx#L1903) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:60](../../mobile/src/components/NasabTree.tsx#L60) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:90](../../mobile/src/components/TiesChain.tsx#L90) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `NameChips` | ‹›، نصه في الكتاب | [ألقابه](person-titles.md) | [components/tarajim/NameChips.tsx:44](../../mobile/src/components/tarajim/NameChips.tsx#L44) |
| `LibraryScreen` | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف عند آية](mushaf.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [متشابهات القرآن](branches.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [مقارنة السور](compare.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [صفحة الآية](ayah.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف](read.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [screens/library.tsx:145](../../mobile/src/screens/library.tsx#L145) |
|  | افتح المصحف | [المصحف](read.md) | [screens/library.tsx:160](../../mobile/src/screens/library.tsx#L160) |
|  | تصفّح الرئيسية | [الرئيسية](home.md) | [screens/library.tsx:160](../../mobile/src/screens/library.tsx#L160) |
|  | (back) | [الرئيسية](home.md) | [screens/library.tsx:164](../../mobile/src/screens/library.tsx#L164) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `NoteSheet`
- `TieSheet`
- `VideoSheet`
