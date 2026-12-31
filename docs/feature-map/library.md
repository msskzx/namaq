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
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:619](../../mobile/src/components/HomeFeed.tsx#L619) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:620](../../mobile/src/components/HomeFeed.tsx#L620) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [العلاقات](between.md) | [components/HomeFeed.tsx:635](../../mobile/src/components/HomeFeed.tsx#L635) |
| `NamePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:669](../../mobile/src/components/HomeFeed.tsx#L669) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:670](../../mobile/src/components/HomeFeed.tsx#L670) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:700](../../mobile/src/components/HomeFeed.tsx#L700) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:701](../../mobile/src/components/HomeFeed.tsx#L701) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:716](../../mobile/src/components/HomeFeed.tsx#L716) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:718](../../mobile/src/components/HomeFeed.tsx#L718) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:733](../../mobile/src/components/HomeFeed.tsx#L733) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:735](../../mobile/src/components/HomeFeed.tsx#L735) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:739](../../mobile/src/components/HomeFeed.tsx#L739) |
| `GroupPost` | ارسم الصلة بينهم | [العلاقات](between.md) | [components/HomeFeed.tsx:759](../../mobile/src/components/HomeFeed.tsx#L759) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:787](../../mobile/src/components/HomeFeed.tsx#L787) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:810](../../mobile/src/components/HomeFeed.tsx#L810) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:845](../../mobile/src/components/HomeFeed.tsx#L845) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:858](../../mobile/src/components/HomeFeed.tsx#L858) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:859](../../mobile/src/components/HomeFeed.tsx#L859) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:861](../../mobile/src/components/HomeFeed.tsx#L861) |
| `BattlePost` | (open) | [الغزوة](battle.md) | [components/HomeFeed.tsx:883](../../mobile/src/components/HomeFeed.tsx#L883) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:884](../../mobile/src/components/HomeFeed.tsx#L884) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:909](../../mobile/src/components/HomeFeed.tsx#L909) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:913](../../mobile/src/components/HomeFeed.tsx#L913) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:923](../../mobile/src/components/HomeFeed.tsx#L923) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:942](../../mobile/src/components/HomeFeed.tsx#L942) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:951](../../mobile/src/components/HomeFeed.tsx#L951) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:972](../../mobile/src/components/HomeFeed.tsx#L972) |
|  | (openSource) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:975](../../mobile/src/components/HomeFeed.tsx#L975) |
|  | (openSource) | [الحديث](hadith.md) | [components/HomeFeed.tsx:975](../../mobile/src/components/HomeFeed.tsx#L975) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:983](../../mobile/src/components/HomeFeed.tsx#L983) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [نوع من فواتح السور](opening-kind.md) | [components/HomeFeed.tsx:998](../../mobile/src/components/HomeFeed.tsx#L998) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:1000](../../mobile/src/components/HomeFeed.tsx#L1000) |
| `OathPost` | افتح ‹› في الأقسام | [نوع من الأقسام](oath-part.md) | [components/HomeFeed.tsx:1017](../../mobile/src/components/HomeFeed.tsx#L1017) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1019](../../mobile/src/components/HomeFeed.tsx#L1019) |
| `SurahAimPost` | (open) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1036](../../mobile/src/components/HomeFeed.tsx#L1036) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1037](../../mobile/src/components/HomeFeed.tsx#L1037) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1039](../../mobile/src/components/HomeFeed.tsx#L1039) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1041](../../mobile/src/components/HomeFeed.tsx#L1041) |
| `SurahLinkPost` | (open) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1053](../../mobile/src/components/HomeFeed.tsx#L1053) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1054](../../mobile/src/components/HomeFeed.tsx#L1054) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1057](../../mobile/src/components/HomeFeed.tsx#L1057) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1060](../../mobile/src/components/HomeFeed.tsx#L1060) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1073](../../mobile/src/components/HomeFeed.tsx#L1073) |
|  | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1074](../../mobile/src/components/HomeFeed.tsx#L1074) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1077](../../mobile/src/components/HomeFeed.tsx#L1077) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1146](../../mobile/src/components/HomeFeed.tsx#L1146) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1147](../../mobile/src/components/HomeFeed.tsx#L1147) |
| `ScenePost` | (show) | [المشهد](scene.md) | [components/HomeFeed.tsx:1239](../../mobile/src/components/HomeFeed.tsx#L1239) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1241](../../mobile/src/components/HomeFeed.tsx#L1241) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1256](../../mobile/src/components/HomeFeed.tsx#L1256) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1257](../../mobile/src/components/HomeFeed.tsx#L1257) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1261](../../mobile/src/components/HomeFeed.tsx#L1261) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1295](../../mobile/src/components/HomeFeed.tsx#L1295) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1297](../../mobile/src/components/HomeFeed.tsx#L1297) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1311](../../mobile/src/components/HomeFeed.tsx#L1311) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1313](../../mobile/src/components/HomeFeed.tsx#L1313) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1359](../../mobile/src/components/HomeFeed.tsx#L1359) |
|  | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:1362](../../mobile/src/components/HomeFeed.tsx#L1362) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1362](../../mobile/src/components/HomeFeed.tsx#L1362) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1405](../../mobile/src/components/HomeFeed.tsx#L1405) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1434](../../mobile/src/components/HomeFeed.tsx#L1434) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1436](../../mobile/src/components/HomeFeed.tsx#L1436) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1458](../../mobile/src/components/HomeFeed.tsx#L1458) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1458](../../mobile/src/components/HomeFeed.tsx#L1458) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1460](../../mobile/src/components/HomeFeed.tsx#L1460) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1484](../../mobile/src/components/HomeFeed.tsx#L1484) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1486](../../mobile/src/components/HomeFeed.tsx#L1486) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1508](../../mobile/src/components/HomeFeed.tsx#L1508) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1510](../../mobile/src/components/HomeFeed.tsx#L1510) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1533](../../mobile/src/components/HomeFeed.tsx#L1533) |
|  | افتح الرواية | [رواية من الغزوة](battle-report.md) | [components/HomeFeed.tsx:1534](../../mobile/src/components/HomeFeed.tsx#L1534) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1577](../../mobile/src/components/HomeFeed.tsx#L1577) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1578](../../mobile/src/components/HomeFeed.tsx#L1578) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1579](../../mobile/src/components/HomeFeed.tsx#L1579) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1580](../../mobile/src/components/HomeFeed.tsx#L1580) |
| `openNote` | (tafsir) | [الكتاب](book.md) | [components/HomeFeed.tsx:1584](../../mobile/src/components/HomeFeed.tsx#L1584) |
|  | (balagha) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1585](../../mobile/src/components/HomeFeed.tsx#L1585) |
|  | (irab) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1586](../../mobile/src/components/HomeFeed.tsx#L1586) |
|  | (qiraat) | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1587](../../mobile/src/components/HomeFeed.tsx#L1587) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1639](../../mobile/src/components/HomeFeed.tsx#L1639) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1639](../../mobile/src/components/HomeFeed.tsx#L1639) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1640](../../mobile/src/components/HomeFeed.tsx#L1640) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1662](../../mobile/src/components/HomeFeed.tsx#L1662) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1663](../../mobile/src/components/HomeFeed.tsx#L1663) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1802](../../mobile/src/components/HomeFeed.tsx#L1802) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1803](../../mobile/src/components/HomeFeed.tsx#L1803) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1813](../../mobile/src/components/HomeFeed.tsx#L1813) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1813](../../mobile/src/components/HomeFeed.tsx#L1813) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1814](../../mobile/src/components/HomeFeed.tsx#L1814) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1825](../../mobile/src/components/HomeFeed.tsx#L1825) |
| `SavedReportPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1837](../../mobile/src/components/HomeFeed.tsx#L1837) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1838](../../mobile/src/components/HomeFeed.tsx#L1838) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1854](../../mobile/src/components/HomeFeed.tsx#L1854) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1865](../../mobile/src/components/HomeFeed.tsx#L1865) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1867](../../mobile/src/components/HomeFeed.tsx#L1867) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1883](../../mobile/src/components/HomeFeed.tsx#L1883) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1885](../../mobile/src/components/HomeFeed.tsx#L1885) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1901](../../mobile/src/components/HomeFeed.tsx#L1901) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1901](../../mobile/src/components/HomeFeed.tsx#L1901) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1902](../../mobile/src/components/HomeFeed.tsx#L1902) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:60](../../mobile/src/components/NasabTree.tsx#L60) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:51](../../mobile/src/components/SahihSaying.tsx#L51) |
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
