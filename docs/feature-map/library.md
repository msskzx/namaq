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
| `ForgottenPost` | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:436](../../mobile/src/components/HomeFeed.tsx#L436) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:437](../../mobile/src/components/HomeFeed.tsx#L437) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:437](../../mobile/src/components/HomeFeed.tsx#L437) |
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
| `StoryPost` | افتح ‹› | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1147](../../mobile/src/components/HomeFeed.tsx#L1147) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1148](../../mobile/src/components/HomeFeed.tsx#L1148) |
| `ScenePost` | افتح مشهد ‹› | [المشهد](scene.md) | [components/HomeFeed.tsx:1240](../../mobile/src/components/HomeFeed.tsx#L1240) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1242](../../mobile/src/components/HomeFeed.tsx#L1242) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1257](../../mobile/src/components/HomeFeed.tsx#L1257) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1258](../../mobile/src/components/HomeFeed.tsx#L1258) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1262](../../mobile/src/components/HomeFeed.tsx#L1262) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1294](../../mobile/src/components/HomeFeed.tsx#L1294) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1296](../../mobile/src/components/HomeFeed.tsx#L1296) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1310](../../mobile/src/components/HomeFeed.tsx#L1310) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1312](../../mobile/src/components/HomeFeed.tsx#L1312) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1358](../../mobile/src/components/HomeFeed.tsx#L1358) |
|  | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:1361](../../mobile/src/components/HomeFeed.tsx#L1361) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1361](../../mobile/src/components/HomeFeed.tsx#L1361) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1433](../../mobile/src/components/HomeFeed.tsx#L1433) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1435](../../mobile/src/components/HomeFeed.tsx#L1435) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1457](../../mobile/src/components/HomeFeed.tsx#L1457) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1457](../../mobile/src/components/HomeFeed.tsx#L1457) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1459](../../mobile/src/components/HomeFeed.tsx#L1459) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1483](../../mobile/src/components/HomeFeed.tsx#L1483) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1485](../../mobile/src/components/HomeFeed.tsx#L1485) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1507](../../mobile/src/components/HomeFeed.tsx#L1507) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1509](../../mobile/src/components/HomeFeed.tsx#L1509) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1532](../../mobile/src/components/HomeFeed.tsx#L1532) |
|  | افتح الرواية | [رواية من الغزوة](battle-report.md) | [components/HomeFeed.tsx:1533](../../mobile/src/components/HomeFeed.tsx#L1533) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1576](../../mobile/src/components/HomeFeed.tsx#L1576) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1577](../../mobile/src/components/HomeFeed.tsx#L1577) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1578](../../mobile/src/components/HomeFeed.tsx#L1578) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1579](../../mobile/src/components/HomeFeed.tsx#L1579) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1593](../../mobile/src/components/HomeFeed.tsx#L1593) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1631](../../mobile/src/components/HomeFeed.tsx#L1631) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1631](../../mobile/src/components/HomeFeed.tsx#L1631) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1632](../../mobile/src/components/HomeFeed.tsx#L1632) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1654](../../mobile/src/components/HomeFeed.tsx#L1654) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1655](../../mobile/src/components/HomeFeed.tsx#L1655) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1794](../../mobile/src/components/HomeFeed.tsx#L1794) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1795](../../mobile/src/components/HomeFeed.tsx#L1795) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1805](../../mobile/src/components/HomeFeed.tsx#L1805) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1805](../../mobile/src/components/HomeFeed.tsx#L1805) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1806](../../mobile/src/components/HomeFeed.tsx#L1806) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1817](../../mobile/src/components/HomeFeed.tsx#L1817) |
| `SavedReportPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1829](../../mobile/src/components/HomeFeed.tsx#L1829) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1830](../../mobile/src/components/HomeFeed.tsx#L1830) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1846](../../mobile/src/components/HomeFeed.tsx#L1846) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1857](../../mobile/src/components/HomeFeed.tsx#L1857) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1859](../../mobile/src/components/HomeFeed.tsx#L1859) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1875](../../mobile/src/components/HomeFeed.tsx#L1875) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1877](../../mobile/src/components/HomeFeed.tsx#L1877) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1893](../../mobile/src/components/HomeFeed.tsx#L1893) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1893](../../mobile/src/components/HomeFeed.tsx#L1893) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1894](../../mobile/src/components/HomeFeed.tsx#L1894) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:57](../../mobile/src/components/NasabTree.tsx#L57) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:309](../../mobile/src/components/PersonView.tsx#L309) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:90](../../mobile/src/components/TiesChain.tsx#L90) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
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
