# الرئيسية

`mobile/src/app/(tabs)/(home)/index.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الرئيسية"]
  style me stroke-width:3px
  me -.-> sheet0{{"AskSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"InterestsSheet"}}
  me -.-> sheet3{{"LifeSheet"}}
  me -.-> sheet4{{"MoreMenu"}}
  me -.-> sheet5{{"NameSheet"}}
  me -.-> sheet6{{"NotMineMenu"}}
  me -.-> sheet7{{"PassageMenu"}}
  me -.-> sheet8{{"PersonSheet"}}
  me -.-> sheet9{{"SurahSheet"}}
  me -.-> sheet10{{"TieSheet"}}
  me -.-> sheet11{{"VideoSheet"}}
```

## Ways in

- The tab bar's «الرئيسية».
- [الإعدادات](settings.md)
- [صفحة الآية](ayah.md)
- [المكتبة](books.md)
- [عن نمق](about.md)
- [المصادر والتراخيص](attributions.md)
- [سياسة الخصوصية](privacy.md)
- [مدونتي](library.md)
- [صفحة غير موجودة](+not-found.md)
- [الاختبارات](quizzes.md)
- [زمن الفتح](startup.md)
- [الأدوات](tools.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:80](../../mobile/src/app/(tabs)/(home)/index.tsx#L80) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:80](../../mobile/src/app/(tabs)/(home)/index.tsx#L80) |
| `SahihReport` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:296](../../mobile/src/components/Adhkar.tsx#L296) |
| `OtherNarrations` | ‹›، ‹›، يفتح الحديث | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:328](../../mobile/src/components/Adhkar.tsx#L328) |
| `DhikrCard` | افتح تفاصيل الذكر | [تفاصيل الذكر](dhikr-details.md) | [components/Adhkar.tsx:374](../../mobile/src/components/Adhkar.tsx#L374) |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:182](../../mobile/src/components/BattleView.tsx#L182) |
| `MapWays` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:197](../../mobile/src/components/BattleView.tsx#L197) |
|  | افتح السنة ‹› على الخريطة | [الخريطة](atlas.md) | [components/BattleView.tsx:198](../../mobile/src/components/BattleView.tsx#L198) |
| `BattleDoors` | (openPart) | [قسم من الغزوة](battle-part.md) | [components/BattleView.tsx:274](../../mobile/src/components/BattleView.tsx#L274) |
|  | قصصها | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:283](../../mobile/src/components/BattleView.tsx#L283) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:45](../../mobile/src/components/BookShelf.tsx#L45) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:45](../../mobile/src/components/BookShelf.tsx#L45) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:45](../../mobile/src/components/BookShelf.tsx#L45) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:63](../../mobile/src/components/FortyHadith.tsx#L63) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:67](../../mobile/src/components/FortyHadith.tsx#L67) |
| `MemorizeCell` | تابع الحفظ، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:335](../../mobile/src/components/HomeFeed.tsx#L335) |
| `KahfCell` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:339](../../mobile/src/components/HomeFeed.tsx#L339) |
| `JuzCell` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:347](../../mobile/src/components/HomeFeed.tsx#L347) |
| `ReadingCard` | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:371](../../mobile/src/components/HomeFeed.tsx#L371) |
| `ContinueReading` | (read) | [المصحف](read.md) | [components/HomeFeed.tsx:381](../../mobile/src/components/HomeFeed.tsx#L381) |
| `FeedPairPost` | (open) | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:398](../../mobile/src/components/HomeFeed.tsx#L398) |
| `ForgottenPost` | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:439](../../mobile/src/components/HomeFeed.tsx#L439) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:439](../../mobile/src/components/HomeFeed.tsx#L439) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:580](../../mobile/src/components/HomeFeed.tsx#L580) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:608](../../mobile/src/components/HomeFeed.tsx#L608) |
|  | افتح الجواب كاملًا | [جواب السؤال](quiz-answer.md) | [components/HomeFeed.tsx:614](../../mobile/src/components/HomeFeed.tsx#L614) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [الخريطة](atlas.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ما يشرح الجواب | [الصلة بين السور](order.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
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
| `PrayerPost` | افتح مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1189](../../mobile/src/components/HomeFeed.tsx#L1189) |
|  | مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1192](../../mobile/src/components/HomeFeed.tsx#L1192) |
|  | القبلة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1193](../../mobile/src/components/HomeFeed.tsx#L1193) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1243](../../mobile/src/components/HomeFeed.tsx#L1243) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1246](../../mobile/src/components/HomeFeed.tsx#L1246) |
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
| `SECTIONS` | القرآن | [القرآن](quran.md) | [components/HomeSections.tsx:12](../../mobile/src/components/HomeSections.tsx#L12) |
|  | الحديث | [الحديث](hadith.md) | [components/HomeSections.tsx:13](../../mobile/src/components/HomeSections.tsx#L13) |
|  | التراجم | [التراجم](tarajim.md) | [components/HomeSections.tsx:14](../../mobile/src/components/HomeSections.tsx#L14) |
|  | المشاهد | [المشاهد](scenes.md) | [components/HomeSections.tsx:15](../../mobile/src/components/HomeSections.tsx#L15) |
|  | الاختبارات | [الاختبارات](quizzes.md) | [components/HomeSections.tsx:16](../../mobile/src/components/HomeSections.tsx#L16) |
|  | الأدوات | [الأدوات](tools.md) | [components/HomeSections.tsx:17](../../mobile/src/components/HomeSections.tsx#L17) |
| `SectionsButton` | الاختبارات | [الاختبارات](quizzes.md) | [components/HomeSections.tsx:32](../../mobile/src/components/HomeSections.tsx#L32) |
|  | الأدوات | [الأدوات](tools.md) | [components/HomeSections.tsx:33](../../mobile/src/components/HomeSections.tsx#L33) |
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
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:172](../../mobile/src/components/PersonView.tsx#L172) |
| `PersonBattles` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:359](../../mobile/src/components/PersonView.tsx#L359) |
| `usePersonParts` | افتح الخريطة الكاملة | [الخريطة](atlas.md) | [components/PersonView.tsx:403](../../mobile/src/components/PersonView.tsx#L403) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:405](../../mobile/src/components/PersonView.tsx#L405) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:406](../../mobile/src/components/PersonView.tsx#L406) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:407](../../mobile/src/components/PersonView.tsx#L407) |
|  | (openPart) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:412](../../mobile/src/components/PersonView.tsx#L412) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:428](../../mobile/src/components/PersonView.tsx#L428) |
|  | نسبه | [النسب](nasab.md) | [components/PersonView.tsx:439](../../mobile/src/components/PersonView.tsx#L439) |
|  | افتح نسبه | [النسب](nasab.md) | [components/PersonView.tsx:441](../../mobile/src/components/PersonView.tsx#L441) |
|  | (open) | [ألقابه](person-titles.md) | [components/PersonView.tsx:445](../../mobile/src/components/PersonView.tsx#L445) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:449](../../mobile/src/components/PersonView.tsx#L449) |
| `PersonPage` | ({ parts, sheet }) | [الخريطة](atlas.md) | [components/PersonView.tsx:495](../../mobile/src/components/PersonView.tsx#L495) |
|  | ({ parts, sheet }) | [الكتاب](book.md) | [components/PersonView.tsx:495](../../mobile/src/components/PersonView.tsx#L495) |
|  | ({ parts, sheet }) | [المناقب](virtues.md) | [components/PersonView.tsx:495](../../mobile/src/components/PersonView.tsx#L495) |
|  | ({ parts, sheet }) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:495](../../mobile/src/components/PersonView.tsx#L495) |
|  | ({ parts, sheet }) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:495](../../mobile/src/components/PersonView.tsx#L495) |
|  | ({ parts, sheet }) | [حياتهم معًا](life.md) | [components/PersonView.tsx:495](../../mobile/src/components/PersonView.tsx#L495) |
|  | ({ parts, sheet }) | [النسب](nasab.md) | [components/PersonView.tsx:495](../../mobile/src/components/PersonView.tsx#L495) |
|  | ({ parts, sheet }) | [ألقابه](person-titles.md) | [components/PersonView.tsx:495](../../mobile/src/components/PersonView.tsx#L495) |
|  | ({ parts, sheet }) | [الصلات](ties.md) | [components/PersonView.tsx:495](../../mobile/src/components/PersonView.tsx#L495) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:118](../../mobile/src/components/QuizCompare.tsx#L118) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:179](../../mobile/src/components/QuizTree.tsx#L179) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:78](../../mobile/src/components/Sahih.tsx#L78) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:78](../../mobile/src/components/Sahih.tsx#L78) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:51](../../mobile/src/components/SahihSaying.tsx#L51) |
| `StoryView` | (watch) | [مشاهدة الحديث](watch.md) | [components/StoryView.tsx:39](../../mobile/src/components/StoryView.tsx#L39) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:50](../../mobile/src/components/StoryView.tsx#L50) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:101](../../mobile/src/components/StoryView.tsx#L101) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:113](../../mobile/src/components/StoryView.tsx#L113) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:32](../../mobile/src/components/TermSheet.tsx#L32) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:90](../../mobile/src/components/TiesChain.tsx#L90) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:193](../../mobile/src/components/battles/BattleParts.tsx#L193) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `NameChips` | ‹›، نصه في الكتاب | [ألقابه](person-titles.md) | [components/tarajim/NameChips.tsx:47](../../mobile/src/components/tarajim/NameChips.tsx#L47) |
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:74](../../mobile/src/components/tarajim/PersonPlaces.tsx#L74) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:76](../../mobile/src/components/tarajim/PersonPlaces.tsx#L76) |
| `PersonPlaces` | (onPin) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:93](../../mobile/src/components/tarajim/PersonPlaces.tsx#L93) |
| `PersonRow` | (way) | [الترجمة](person.md) | [components/tarajim/PersonRows.tsx:44](../../mobile/src/components/tarajim/PersonRows.tsx#L44) |

## Sheets

- `AskSheet`
- `DoubtedSheet`
- `InterestsSheet`
- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `NotMineMenu`
- `PassageMenu`
- `PersonSheet`
- `SurahSheet`
- `TieSheet`
- `VideoSheet`
