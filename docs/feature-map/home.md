# الرئيسية

`mobile/src/app/(tabs)/(home)/index.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الرئيسية"]
  style me stroke-width:3px
  me -.-> sheet0{{"DoubtedSheet"}}
  me -.-> sheet1{{"InterestsSheet"}}
  me -.-> sheet2{{"LifeSheet"}}
  me -.-> sheet3{{"MoreMenu"}}
  me -.-> sheet4{{"NameSheet"}}
  me -.-> sheet5{{"NotMineMenu"}}
  me -.-> sheet6{{"PassageMenu"}}
  me -.-> sheet7{{"PersonSheet"}}
  me -.-> sheet8{{"SurahSheet"}}
  me -.-> sheet9{{"TieSheet"}}
  me -.-> sheet10{{"VideoSheet"}}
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
| `SahihReport` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:286](../../mobile/src/components/Adhkar.tsx#L286) |
| `OtherNarrations` | ‹›، ‹›، يفتح الحديث | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:318](../../mobile/src/components/Adhkar.tsx#L318) |
| `DhikrCard` | افتح تفاصيل الذكر | [تفاصيل الذكر](dhikr-details.md) | [components/Adhkar.tsx:363](../../mobile/src/components/Adhkar.tsx#L363) |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:182](../../mobile/src/components/BattleView.tsx#L182) |
| `MapWays` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:197](../../mobile/src/components/BattleView.tsx#L197) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:198](../../mobile/src/components/BattleView.tsx#L198) |
| `BattleDoors` | (openPart) | [قسم من الغزوة](battle-part.md) | [components/BattleView.tsx:274](../../mobile/src/components/BattleView.tsx#L274) |
|  | قصصها | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:283](../../mobile/src/components/BattleView.tsx#L283) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:40](../../mobile/src/components/BookShelf.tsx#L40) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:63](../../mobile/src/components/FortyHadith.tsx#L63) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:67](../../mobile/src/components/FortyHadith.tsx#L67) |
| `MemorizeCell` | تابع الحفظ، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:333](../../mobile/src/components/HomeFeed.tsx#L333) |
| `KahfCell` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:337](../../mobile/src/components/HomeFeed.tsx#L337) |
| `JuzCell` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:345](../../mobile/src/components/HomeFeed.tsx#L345) |
| `ReadingCard` | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:369](../../mobile/src/components/HomeFeed.tsx#L369) |
| `ContinueReading` | (read) | [المصحف](read.md) | [components/HomeFeed.tsx:379](../../mobile/src/components/HomeFeed.tsx#L379) |
| `FeedPairPost` | (open) | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:396](../../mobile/src/components/HomeFeed.tsx#L396) |
| `ForgottenPost` | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:437](../../mobile/src/components/HomeFeed.tsx#L437) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:562](../../mobile/src/components/HomeFeed.tsx#L562) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح الجواب كاملًا | [جواب السؤال](quiz-answer.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:622](../../mobile/src/components/HomeFeed.tsx#L622) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:623](../../mobile/src/components/HomeFeed.tsx#L623) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [العلاقات](between.md) | [components/HomeFeed.tsx:638](../../mobile/src/components/HomeFeed.tsx#L638) |
| `NamePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:672](../../mobile/src/components/HomeFeed.tsx#L672) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:673](../../mobile/src/components/HomeFeed.tsx#L673) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:703](../../mobile/src/components/HomeFeed.tsx#L703) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:704](../../mobile/src/components/HomeFeed.tsx#L704) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:719](../../mobile/src/components/HomeFeed.tsx#L719) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:721](../../mobile/src/components/HomeFeed.tsx#L721) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:736](../../mobile/src/components/HomeFeed.tsx#L736) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:738](../../mobile/src/components/HomeFeed.tsx#L738) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:742](../../mobile/src/components/HomeFeed.tsx#L742) |
| `GroupPost` | ارسم الصلة بينهم | [العلاقات](between.md) | [components/HomeFeed.tsx:762](../../mobile/src/components/HomeFeed.tsx#L762) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:790](../../mobile/src/components/HomeFeed.tsx#L790) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:813](../../mobile/src/components/HomeFeed.tsx#L813) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:848](../../mobile/src/components/HomeFeed.tsx#L848) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:861](../../mobile/src/components/HomeFeed.tsx#L861) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:862](../../mobile/src/components/HomeFeed.tsx#L862) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:864](../../mobile/src/components/HomeFeed.tsx#L864) |
| `BattlePost` | (open) | [الغزوة](battle.md) | [components/HomeFeed.tsx:886](../../mobile/src/components/HomeFeed.tsx#L886) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:887](../../mobile/src/components/HomeFeed.tsx#L887) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:912](../../mobile/src/components/HomeFeed.tsx#L912) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:916](../../mobile/src/components/HomeFeed.tsx#L916) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:926](../../mobile/src/components/HomeFeed.tsx#L926) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:945](../../mobile/src/components/HomeFeed.tsx#L945) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:946](../../mobile/src/components/HomeFeed.tsx#L946) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:954](../../mobile/src/components/HomeFeed.tsx#L954) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:975](../../mobile/src/components/HomeFeed.tsx#L975) |
|  | (openSource) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:978](../../mobile/src/components/HomeFeed.tsx#L978) |
|  | (openSource) | [الحديث](hadith.md) | [components/HomeFeed.tsx:978](../../mobile/src/components/HomeFeed.tsx#L978) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:986](../../mobile/src/components/HomeFeed.tsx#L986) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [نوع من فواتح السور](opening-kind.md) | [components/HomeFeed.tsx:1001](../../mobile/src/components/HomeFeed.tsx#L1001) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:1003](../../mobile/src/components/HomeFeed.tsx#L1003) |
| `OathPost` | افتح ‹› في الأقسام | [نوع من الأقسام](oath-part.md) | [components/HomeFeed.tsx:1020](../../mobile/src/components/HomeFeed.tsx#L1020) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1022](../../mobile/src/components/HomeFeed.tsx#L1022) |
| `SurahAimPost` | (open) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1039](../../mobile/src/components/HomeFeed.tsx#L1039) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1040](../../mobile/src/components/HomeFeed.tsx#L1040) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1042](../../mobile/src/components/HomeFeed.tsx#L1042) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1044](../../mobile/src/components/HomeFeed.tsx#L1044) |
| `SurahLinkPost` | (open) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1056](../../mobile/src/components/HomeFeed.tsx#L1056) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1057](../../mobile/src/components/HomeFeed.tsx#L1057) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1060](../../mobile/src/components/HomeFeed.tsx#L1060) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1063](../../mobile/src/components/HomeFeed.tsx#L1063) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1076](../../mobile/src/components/HomeFeed.tsx#L1076) |
|  | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1077](../../mobile/src/components/HomeFeed.tsx#L1077) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1080](../../mobile/src/components/HomeFeed.tsx#L1080) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1109](../../mobile/src/components/HomeFeed.tsx#L1109) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1116](../../mobile/src/components/HomeFeed.tsx#L1116) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1117](../../mobile/src/components/HomeFeed.tsx#L1117) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1149](../../mobile/src/components/HomeFeed.tsx#L1149) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1150](../../mobile/src/components/HomeFeed.tsx#L1150) |
| `PrayerPost` | افتح مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1170](../../mobile/src/components/HomeFeed.tsx#L1170) |
|  | مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1173](../../mobile/src/components/HomeFeed.tsx#L1173) |
|  | القبلة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1174](../../mobile/src/components/HomeFeed.tsx#L1174) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1224](../../mobile/src/components/HomeFeed.tsx#L1224) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1227](../../mobile/src/components/HomeFeed.tsx#L1227) |
| `ScenePost` | (show) | [المشهد](scene.md) | [components/HomeFeed.tsx:1242](../../mobile/src/components/HomeFeed.tsx#L1242) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1244](../../mobile/src/components/HomeFeed.tsx#L1244) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1259](../../mobile/src/components/HomeFeed.tsx#L1259) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1260](../../mobile/src/components/HomeFeed.tsx#L1260) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1264](../../mobile/src/components/HomeFeed.tsx#L1264) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1298](../../mobile/src/components/HomeFeed.tsx#L1298) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1300](../../mobile/src/components/HomeFeed.tsx#L1300) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1314](../../mobile/src/components/HomeFeed.tsx#L1314) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1316](../../mobile/src/components/HomeFeed.tsx#L1316) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1362](../../mobile/src/components/HomeFeed.tsx#L1362) |
|  | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1408](../../mobile/src/components/HomeFeed.tsx#L1408) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1437](../../mobile/src/components/HomeFeed.tsx#L1437) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1439](../../mobile/src/components/HomeFeed.tsx#L1439) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1461](../../mobile/src/components/HomeFeed.tsx#L1461) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1461](../../mobile/src/components/HomeFeed.tsx#L1461) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1463](../../mobile/src/components/HomeFeed.tsx#L1463) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1487](../../mobile/src/components/HomeFeed.tsx#L1487) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1489](../../mobile/src/components/HomeFeed.tsx#L1489) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1511](../../mobile/src/components/HomeFeed.tsx#L1511) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1513](../../mobile/src/components/HomeFeed.tsx#L1513) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1536](../../mobile/src/components/HomeFeed.tsx#L1536) |
|  | افتح الرواية | [رواية من الغزوة](battle-report.md) | [components/HomeFeed.tsx:1537](../../mobile/src/components/HomeFeed.tsx#L1537) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1580](../../mobile/src/components/HomeFeed.tsx#L1580) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1581](../../mobile/src/components/HomeFeed.tsx#L1581) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1582](../../mobile/src/components/HomeFeed.tsx#L1582) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1583](../../mobile/src/components/HomeFeed.tsx#L1583) |
| `openNote` | (tafsir) | [الكتاب](book.md) | [components/HomeFeed.tsx:1587](../../mobile/src/components/HomeFeed.tsx#L1587) |
|  | (balagha) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1588](../../mobile/src/components/HomeFeed.tsx#L1588) |
|  | (irab) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1589](../../mobile/src/components/HomeFeed.tsx#L1589) |
|  | (qiraat) | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1590](../../mobile/src/components/HomeFeed.tsx#L1590) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1642](../../mobile/src/components/HomeFeed.tsx#L1642) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1642](../../mobile/src/components/HomeFeed.tsx#L1642) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1643](../../mobile/src/components/HomeFeed.tsx#L1643) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1665](../../mobile/src/components/HomeFeed.tsx#L1665) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1666](../../mobile/src/components/HomeFeed.tsx#L1666) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1805](../../mobile/src/components/HomeFeed.tsx#L1805) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1806](../../mobile/src/components/HomeFeed.tsx#L1806) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1816](../../mobile/src/components/HomeFeed.tsx#L1816) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1816](../../mobile/src/components/HomeFeed.tsx#L1816) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1817](../../mobile/src/components/HomeFeed.tsx#L1817) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1828](../../mobile/src/components/HomeFeed.tsx#L1828) |
| `SavedReportPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1840](../../mobile/src/components/HomeFeed.tsx#L1840) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1841](../../mobile/src/components/HomeFeed.tsx#L1841) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1857](../../mobile/src/components/HomeFeed.tsx#L1857) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1868](../../mobile/src/components/HomeFeed.tsx#L1868) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1870](../../mobile/src/components/HomeFeed.tsx#L1870) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1886](../../mobile/src/components/HomeFeed.tsx#L1886) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1888](../../mobile/src/components/HomeFeed.tsx#L1888) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1904](../../mobile/src/components/HomeFeed.tsx#L1904) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1904](../../mobile/src/components/HomeFeed.tsx#L1904) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1905](../../mobile/src/components/HomeFeed.tsx#L1905) |
| `SECTIONS` | القرآن | [القرآن](quran.md) | [components/HomeSections.tsx:12](../../mobile/src/components/HomeSections.tsx#L12) |
|  | الحديث | [الحديث](hadith.md) | [components/HomeSections.tsx:13](../../mobile/src/components/HomeSections.tsx#L13) |
|  | التراجم | [التراجم](tarajim.md) | [components/HomeSections.tsx:14](../../mobile/src/components/HomeSections.tsx#L14) |
|  | المشاهد | [المشاهد](scenes.md) | [components/HomeSections.tsx:15](../../mobile/src/components/HomeSections.tsx#L15) |
|  | الاختبارات | [الاختبارات](quizzes.md) | [components/HomeSections.tsx:16](../../mobile/src/components/HomeSections.tsx#L16) |
|  | الأدوات | [الأدوات](tools.md) | [components/HomeSections.tsx:17](../../mobile/src/components/HomeSections.tsx#L17) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:60](../../mobile/src/components/NasabTree.tsx#L60) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:170](../../mobile/src/components/PersonView.tsx#L170) |
| `PersonBattles` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:341](../../mobile/src/components/PersonView.tsx#L341) |
| `usePersonParts` | افتح خريطة أماكنه | [الغزوات والمعارك](atlas.md) | [components/PersonView.tsx:385](../../mobile/src/components/PersonView.tsx#L385) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:387](../../mobile/src/components/PersonView.tsx#L387) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:388](../../mobile/src/components/PersonView.tsx#L388) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:389](../../mobile/src/components/PersonView.tsx#L389) |
|  | (openPart) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:394](../../mobile/src/components/PersonView.tsx#L394) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:410](../../mobile/src/components/PersonView.tsx#L410) |
|  | نسبه | [النسب](nasab.md) | [components/PersonView.tsx:421](../../mobile/src/components/PersonView.tsx#L421) |
|  | افتح نسبه | [النسب](nasab.md) | [components/PersonView.tsx:423](../../mobile/src/components/PersonView.tsx#L423) |
|  | ألقابه | [ألقابه](person-titles.md) | [components/PersonView.tsx:427](../../mobile/src/components/PersonView.tsx#L427) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:431](../../mobile/src/components/PersonView.tsx#L431) |
| `PersonPage` | ({ parts, sheet }) | [الغزوات والمعارك](atlas.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [الكتاب](book.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [المناقب](virtues.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [حياتهم معًا](life.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [النسب](nasab.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [ألقابه](person-titles.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [الصلات](ties.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:118](../../mobile/src/components/QuizCompare.tsx#L118) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:179](../../mobile/src/components/QuizTree.tsx#L179) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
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
| `NameChips` | ‹›، نصه في الكتاب | [ألقابه](person-titles.md) | [components/tarajim/NameChips.tsx:44](../../mobile/src/components/tarajim/NameChips.tsx#L44) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:36](../../mobile/src/components/tarajim/PersonCards.tsx#L36) |
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:79](../../mobile/src/components/tarajim/PersonPlaces.tsx#L79) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:81](../../mobile/src/components/tarajim/PersonPlaces.tsx#L81) |
| `PersonPlaces` | (onPin) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:98](../../mobile/src/components/tarajim/PersonPlaces.tsx#L98) |
|  | (onPin) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:98](../../mobile/src/components/tarajim/PersonPlaces.tsx#L98) |

## Sheets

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
