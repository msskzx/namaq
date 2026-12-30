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
| `ForgottenPost` | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:432](../../mobile/src/components/HomeFeed.tsx#L432) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:433](../../mobile/src/components/HomeFeed.tsx#L433) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:433](../../mobile/src/components/HomeFeed.tsx#L433) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:616](../../mobile/src/components/HomeFeed.tsx#L616) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:617](../../mobile/src/components/HomeFeed.tsx#L617) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:632](../../mobile/src/components/HomeFeed.tsx#L632) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:634](../../mobile/src/components/HomeFeed.tsx#L634) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:666](../../mobile/src/components/HomeFeed.tsx#L666) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:667](../../mobile/src/components/HomeFeed.tsx#L667) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:697](../../mobile/src/components/HomeFeed.tsx#L697) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:698](../../mobile/src/components/HomeFeed.tsx#L698) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:713](../../mobile/src/components/HomeFeed.tsx#L713) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:715](../../mobile/src/components/HomeFeed.tsx#L715) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:730](../../mobile/src/components/HomeFeed.tsx#L730) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:736](../../mobile/src/components/HomeFeed.tsx#L736) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:756](../../mobile/src/components/HomeFeed.tsx#L756) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:758](../../mobile/src/components/HomeFeed.tsx#L758) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:782](../../mobile/src/components/HomeFeed.tsx#L782) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:784](../../mobile/src/components/HomeFeed.tsx#L784) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:805](../../mobile/src/components/HomeFeed.tsx#L805) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:810](../../mobile/src/components/HomeFeed.tsx#L810) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:839](../../mobile/src/components/HomeFeed.tsx#L839) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:853](../../mobile/src/components/HomeFeed.tsx#L853) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:854](../../mobile/src/components/HomeFeed.tsx#L854) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:856](../../mobile/src/components/HomeFeed.tsx#L856) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:877](../../mobile/src/components/HomeFeed.tsx#L877) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:878](../../mobile/src/components/HomeFeed.tsx#L878) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:903](../../mobile/src/components/HomeFeed.tsx#L903) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:907](../../mobile/src/components/HomeFeed.tsx#L907) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:917](../../mobile/src/components/HomeFeed.tsx#L917) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:936](../../mobile/src/components/HomeFeed.tsx#L936) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:937](../../mobile/src/components/HomeFeed.tsx#L937) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:945](../../mobile/src/components/HomeFeed.tsx#L945) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:966](../../mobile/src/components/HomeFeed.tsx#L966) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:968](../../mobile/src/components/HomeFeed.tsx#L968) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:973](../../mobile/src/components/HomeFeed.tsx#L973) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:988](../../mobile/src/components/HomeFeed.tsx#L988) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:990](../../mobile/src/components/HomeFeed.tsx#L990) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1007](../../mobile/src/components/HomeFeed.tsx#L1007) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1009](../../mobile/src/components/HomeFeed.tsx#L1009) |
| `SurahAimPost` | مقصود سورة ‹› | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1026](../../mobile/src/components/HomeFeed.tsx#L1026) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1027](../../mobile/src/components/HomeFeed.tsx#L1027) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1029](../../mobile/src/components/HomeFeed.tsx#L1029) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1031](../../mobile/src/components/HomeFeed.tsx#L1031) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1043](../../mobile/src/components/HomeFeed.tsx#L1043) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1044](../../mobile/src/components/HomeFeed.tsx#L1044) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1047](../../mobile/src/components/HomeFeed.tsx#L1047) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1050](../../mobile/src/components/HomeFeed.tsx#L1050) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1064](../../mobile/src/components/HomeFeed.tsx#L1064) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1067](../../mobile/src/components/HomeFeed.tsx#L1067) |
| `StoryPost` | افتح ‹› | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1136](../../mobile/src/components/HomeFeed.tsx#L1136) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1137](../../mobile/src/components/HomeFeed.tsx#L1137) |
| `ScenePost` | افتح مشهد ‹› | [المشهد](scene.md) | [components/HomeFeed.tsx:1229](../../mobile/src/components/HomeFeed.tsx#L1229) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1231](../../mobile/src/components/HomeFeed.tsx#L1231) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1246](../../mobile/src/components/HomeFeed.tsx#L1246) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1247](../../mobile/src/components/HomeFeed.tsx#L1247) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1251](../../mobile/src/components/HomeFeed.tsx#L1251) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1283](../../mobile/src/components/HomeFeed.tsx#L1283) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1285](../../mobile/src/components/HomeFeed.tsx#L1285) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1299](../../mobile/src/components/HomeFeed.tsx#L1299) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1301](../../mobile/src/components/HomeFeed.tsx#L1301) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1347](../../mobile/src/components/HomeFeed.tsx#L1347) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1350](../../mobile/src/components/HomeFeed.tsx#L1350) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1388](../../mobile/src/components/HomeFeed.tsx#L1388) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1391](../../mobile/src/components/HomeFeed.tsx#L1391) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1417](../../mobile/src/components/HomeFeed.tsx#L1417) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1419](../../mobile/src/components/HomeFeed.tsx#L1419) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1441](../../mobile/src/components/HomeFeed.tsx#L1441) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1441](../../mobile/src/components/HomeFeed.tsx#L1441) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1443](../../mobile/src/components/HomeFeed.tsx#L1443) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1467](../../mobile/src/components/HomeFeed.tsx#L1467) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1469](../../mobile/src/components/HomeFeed.tsx#L1469) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1491](../../mobile/src/components/HomeFeed.tsx#L1491) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1493](../../mobile/src/components/HomeFeed.tsx#L1493) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1516](../../mobile/src/components/HomeFeed.tsx#L1516) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1517](../../mobile/src/components/HomeFeed.tsx#L1517) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1560](../../mobile/src/components/HomeFeed.tsx#L1560) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1561](../../mobile/src/components/HomeFeed.tsx#L1561) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1562](../../mobile/src/components/HomeFeed.tsx#L1562) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1563](../../mobile/src/components/HomeFeed.tsx#L1563) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1577](../../mobile/src/components/HomeFeed.tsx#L1577) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1615](../../mobile/src/components/HomeFeed.tsx#L1615) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1615](../../mobile/src/components/HomeFeed.tsx#L1615) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1616](../../mobile/src/components/HomeFeed.tsx#L1616) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1632](../../mobile/src/components/HomeFeed.tsx#L1632) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1634](../../mobile/src/components/HomeFeed.tsx#L1634) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1777](../../mobile/src/components/HomeFeed.tsx#L1777) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1778](../../mobile/src/components/HomeFeed.tsx#L1778) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1788](../../mobile/src/components/HomeFeed.tsx#L1788) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1788](../../mobile/src/components/HomeFeed.tsx#L1788) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1789](../../mobile/src/components/HomeFeed.tsx#L1789) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1800](../../mobile/src/components/HomeFeed.tsx#L1800) |
| `SavedReportPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1812](../../mobile/src/components/HomeFeed.tsx#L1812) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1813](../../mobile/src/components/HomeFeed.tsx#L1813) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1829](../../mobile/src/components/HomeFeed.tsx#L1829) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1840](../../mobile/src/components/HomeFeed.tsx#L1840) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1842](../../mobile/src/components/HomeFeed.tsx#L1842) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1858](../../mobile/src/components/HomeFeed.tsx#L1858) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1860](../../mobile/src/components/HomeFeed.tsx#L1860) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1876](../../mobile/src/components/HomeFeed.tsx#L1876) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1877](../../mobile/src/components/HomeFeed.tsx#L1877) |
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
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `LibraryScreen` | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف عند آية](mushaf.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [متشابهات القرآن](branches.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [مقارنة السور](compare.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [صفحة الآية](ayah.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف](read.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [screens/library.tsx:148](../../mobile/src/screens/library.tsx#L148) |
|  | افتح المصحف | [المصحف](read.md) | [screens/library.tsx:163](../../mobile/src/screens/library.tsx#L163) |
|  | تصفّح الرئيسية | [الرئيسية](home.md) | [screens/library.tsx:163](../../mobile/src/screens/library.tsx#L163) |
|  | (back) | [الرئيسية](home.md) | [screens/library.tsx:167](../../mobile/src/screens/library.tsx#L167) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `NoteSheet`
- `TieSheet`
- `VideoSheet`
