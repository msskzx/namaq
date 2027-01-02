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
  in5(["القرآن"]) --> me
  in6(["الأدوات"]) --> me
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"LifeSheet"}}
  me -.-> sheet3{{"MoreMenu"}}
  me -.-> sheet4{{"NameSheet"}}
  me -.-> sheet5{{"NotMineMenu"}}
  me -.-> sheet6{{"NoteSheet"}}
  me -.-> sheet7{{"TieSheet"}}
  me -.-> sheet8{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [القرآن](quran.md)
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
| `FeedPairPost` | (open) | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:398](../../mobile/src/components/HomeFeed.tsx#L398) |
| `ForgottenPost` | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:439](../../mobile/src/components/HomeFeed.tsx#L439) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:439](../../mobile/src/components/HomeFeed.tsx#L439) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:640](../../mobile/src/components/HomeFeed.tsx#L640) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:641](../../mobile/src/components/HomeFeed.tsx#L641) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [العلاقات](between.md) | [components/HomeFeed.tsx:656](../../mobile/src/components/HomeFeed.tsx#L656) |
| `NamePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:690](../../mobile/src/components/HomeFeed.tsx#L690) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:691](../../mobile/src/components/HomeFeed.tsx#L691) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:721](../../mobile/src/components/HomeFeed.tsx#L721) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:722](../../mobile/src/components/HomeFeed.tsx#L722) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:737](../../mobile/src/components/HomeFeed.tsx#L737) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:739](../../mobile/src/components/HomeFeed.tsx#L739) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:754](../../mobile/src/components/HomeFeed.tsx#L754) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:756](../../mobile/src/components/HomeFeed.tsx#L756) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:760](../../mobile/src/components/HomeFeed.tsx#L760) |
| `GroupPost` | ارسم الصلة بينهم | [العلاقات](between.md) | [components/HomeFeed.tsx:780](../../mobile/src/components/HomeFeed.tsx#L780) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:808](../../mobile/src/components/HomeFeed.tsx#L808) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:831](../../mobile/src/components/HomeFeed.tsx#L831) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:866](../../mobile/src/components/HomeFeed.tsx#L866) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:879](../../mobile/src/components/HomeFeed.tsx#L879) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:880](../../mobile/src/components/HomeFeed.tsx#L880) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:882](../../mobile/src/components/HomeFeed.tsx#L882) |
| `BattlePost` | (open) | [الغزوة](battle.md) | [components/HomeFeed.tsx:904](../../mobile/src/components/HomeFeed.tsx#L904) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:905](../../mobile/src/components/HomeFeed.tsx#L905) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](battles.md) | [components/HomeFeed.tsx:930](../../mobile/src/components/HomeFeed.tsx#L930) |
|  | (toMap) | [الخريطة](atlas.md) | [components/HomeFeed.tsx:931](../../mobile/src/components/HomeFeed.tsx#L931) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](battles.md) | [components/HomeFeed.tsx:935](../../mobile/src/components/HomeFeed.tsx#L935) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:945](../../mobile/src/components/HomeFeed.tsx#L945) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](battles.md) | [components/HomeFeed.tsx:964](../../mobile/src/components/HomeFeed.tsx#L964) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](battles.md) | [components/HomeFeed.tsx:965](../../mobile/src/components/HomeFeed.tsx#L965) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:973](../../mobile/src/components/HomeFeed.tsx#L973) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:994](../../mobile/src/components/HomeFeed.tsx#L994) |
|  | (openSource) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:997](../../mobile/src/components/HomeFeed.tsx#L997) |
|  | (openSource) | [الحديث](hadith.md) | [components/HomeFeed.tsx:997](../../mobile/src/components/HomeFeed.tsx#L997) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1005](../../mobile/src/components/HomeFeed.tsx#L1005) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [نوع من فواتح السور](opening-kind.md) | [components/HomeFeed.tsx:1020](../../mobile/src/components/HomeFeed.tsx#L1020) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:1022](../../mobile/src/components/HomeFeed.tsx#L1022) |
| `OathPost` | افتح ‹› في صفحة القَسَم | [نوع من القَسَم](oath-part.md) | [components/HomeFeed.tsx:1039](../../mobile/src/components/HomeFeed.tsx#L1039) |
|  | افتح القَسَم في القرآن | [القَسَم في القرآن](oaths.md) | [components/HomeFeed.tsx:1041](../../mobile/src/components/HomeFeed.tsx#L1041) |
| `SurahAimPost` | (open) | [الصلة بين السور](order.md) | [components/HomeFeed.tsx:1058](../../mobile/src/components/HomeFeed.tsx#L1058) |
|  | افتح سورة ‹› في الصلة بين السور | [الصلة بين السور](order.md) | [components/HomeFeed.tsx:1059](../../mobile/src/components/HomeFeed.tsx#L1059) |
|  | (onPress) | [الصلة بين السور](order.md) | [components/HomeFeed.tsx:1061](../../mobile/src/components/HomeFeed.tsx#L1061) |
|  | (onPress) | [الصلة بين السور](order.md) | [components/HomeFeed.tsx:1063](../../mobile/src/components/HomeFeed.tsx#L1063) |
| `SurahLinkPost` | (open) | [الصلة بين السور](order.md) | [components/HomeFeed.tsx:1075](../../mobile/src/components/HomeFeed.tsx#L1075) |
|  | افتح ‹› و‹› في الصلة بين السور | [الصلة بين السور](order.md) | [components/HomeFeed.tsx:1076](../../mobile/src/components/HomeFeed.tsx#L1076) |
|  | (onPress) | [الصلة بين السور](order.md) | [components/HomeFeed.tsx:1079](../../mobile/src/components/HomeFeed.tsx#L1079) |
|  | (onOpen) | [الصلة بين السور](order.md) | [components/HomeFeed.tsx:1082](../../mobile/src/components/HomeFeed.tsx#L1082) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1095](../../mobile/src/components/HomeFeed.tsx#L1095) |
|  | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1096](../../mobile/src/components/HomeFeed.tsx#L1096) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1099](../../mobile/src/components/HomeFeed.tsx#L1099) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1128](../../mobile/src/components/HomeFeed.tsx#L1128) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1135](../../mobile/src/components/HomeFeed.tsx#L1135) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1136](../../mobile/src/components/HomeFeed.tsx#L1136) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1168](../../mobile/src/components/HomeFeed.tsx#L1168) |
| `ScenePost` | (show) | [المشهد](scene.md) | [components/HomeFeed.tsx:1261](../../mobile/src/components/HomeFeed.tsx#L1261) |
| `SiraPost` | (open) | [القصة](story.md) | [components/HomeFeed.tsx:1278](../../mobile/src/components/HomeFeed.tsx#L1278) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1279](../../mobile/src/components/HomeFeed.tsx#L1279) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1283](../../mobile/src/components/HomeFeed.tsx#L1283) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1317](../../mobile/src/components/HomeFeed.tsx#L1317) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1319](../../mobile/src/components/HomeFeed.tsx#L1319) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1333](../../mobile/src/components/HomeFeed.tsx#L1333) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1335](../../mobile/src/components/HomeFeed.tsx#L1335) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1381](../../mobile/src/components/HomeFeed.tsx#L1381) |
|  | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:1384](../../mobile/src/components/HomeFeed.tsx#L1384) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1384](../../mobile/src/components/HomeFeed.tsx#L1384) |
|  | اقرأ سورة الكهف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1386](../../mobile/src/components/HomeFeed.tsx#L1386) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1428](../../mobile/src/components/HomeFeed.tsx#L1428) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1457](../../mobile/src/components/HomeFeed.tsx#L1457) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1459](../../mobile/src/components/HomeFeed.tsx#L1459) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1481](../../mobile/src/components/HomeFeed.tsx#L1481) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1481](../../mobile/src/components/HomeFeed.tsx#L1481) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1483](../../mobile/src/components/HomeFeed.tsx#L1483) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1507](../../mobile/src/components/HomeFeed.tsx#L1507) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1509](../../mobile/src/components/HomeFeed.tsx#L1509) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1531](../../mobile/src/components/HomeFeed.tsx#L1531) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1533](../../mobile/src/components/HomeFeed.tsx#L1533) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1556](../../mobile/src/components/HomeFeed.tsx#L1556) |
|  | افتح الرواية | [رواية من الغزوة](battle-report.md) | [components/HomeFeed.tsx:1557](../../mobile/src/components/HomeFeed.tsx#L1557) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1600](../../mobile/src/components/HomeFeed.tsx#L1600) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1601](../../mobile/src/components/HomeFeed.tsx#L1601) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1602](../../mobile/src/components/HomeFeed.tsx#L1602) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1603](../../mobile/src/components/HomeFeed.tsx#L1603) |
| `openNote` | (tafsir) | [الكتاب](book.md) | [components/HomeFeed.tsx:1607](../../mobile/src/components/HomeFeed.tsx#L1607) |
|  | (balagha) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1608](../../mobile/src/components/HomeFeed.tsx#L1608) |
|  | (irab) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1609](../../mobile/src/components/HomeFeed.tsx#L1609) |
|  | (qiraat) | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1610](../../mobile/src/components/HomeFeed.tsx#L1610) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1662](../../mobile/src/components/HomeFeed.tsx#L1662) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1662](../../mobile/src/components/HomeFeed.tsx#L1662) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1663](../../mobile/src/components/HomeFeed.tsx#L1663) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1685](../../mobile/src/components/HomeFeed.tsx#L1685) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1686](../../mobile/src/components/HomeFeed.tsx#L1686) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1825](../../mobile/src/components/HomeFeed.tsx#L1825) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1826](../../mobile/src/components/HomeFeed.tsx#L1826) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1836](../../mobile/src/components/HomeFeed.tsx#L1836) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1836](../../mobile/src/components/HomeFeed.tsx#L1836) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1837](../../mobile/src/components/HomeFeed.tsx#L1837) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1848](../../mobile/src/components/HomeFeed.tsx#L1848) |
| `SavedReportPost` | (open) | [القصة](story.md) | [components/HomeFeed.tsx:1860](../../mobile/src/components/HomeFeed.tsx#L1860) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1861](../../mobile/src/components/HomeFeed.tsx#L1861) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1877](../../mobile/src/components/HomeFeed.tsx#L1877) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1888](../../mobile/src/components/HomeFeed.tsx#L1888) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1890](../../mobile/src/components/HomeFeed.tsx#L1890) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1906](../../mobile/src/components/HomeFeed.tsx#L1906) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1908](../../mobile/src/components/HomeFeed.tsx#L1908) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1924](../../mobile/src/components/HomeFeed.tsx#L1924) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1924](../../mobile/src/components/HomeFeed.tsx#L1924) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1925](../../mobile/src/components/HomeFeed.tsx#L1925) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `LifePeople` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LivesTogether.tsx:60](../../mobile/src/components/LivesTogether.tsx#L60) |
| `ItemRow` | (onPress) | [الغزوة](battle.md) | [components/LivesTogether.tsx:83](../../mobile/src/components/LivesTogether.tsx#L83) |
|  | (onPress) | [القصة](story.md) | [components/LivesTogether.tsx:83](../../mobile/src/components/LivesTogether.tsx#L83) |
| `ChapterGroup` | (way) | [الغزوة](battle.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
|  | (way) | [القصة](story.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
|  | (way) | [الغزوة](battle.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
|  | (way) | [القصة](story.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:63](../../mobile/src/components/NasabTree.tsx#L63) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:51](../../mobile/src/components/SahihSaying.tsx#L51) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:90](../../mobile/src/components/TiesChain.tsx#L90) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `NameChips` | ‹›، نصه في الكتاب | [ألقابه](person-titles.md) | [components/tarajim/NameChips.tsx:47](../../mobile/src/components/tarajim/NameChips.tsx#L47) |
| `LibraryScreen` | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف عند آية](mushaf.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [متشابهات القرآن](branches.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [مقارنة السور](compare.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [صفحة الآية](ayah.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف](read.md) | [screens/library.tsx:100](../../mobile/src/screens/library.tsx#L100) |
|  | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [screens/library.tsx:148](../../mobile/src/screens/library.tsx#L148) |
|  | افتح المصحف | [المصحف](read.md) | [screens/library.tsx:158](../../mobile/src/screens/library.tsx#L158) |
|  | تصفّح الرئيسية | [الرئيسية](home.md) | [screens/library.tsx:158](../../mobile/src/screens/library.tsx#L158) |
|  | (back) | [الرئيسية](home.md) | [screens/library.tsx:162](../../mobile/src/screens/library.tsx#L162) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `NotMineMenu`
- `NoteSheet`
- `TieSheet`
- `VideoSheet`
