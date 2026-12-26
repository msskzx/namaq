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
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:73](../../mobile/src/app/(tabs)/(home)/index.tsx#L73) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:73](../../mobile/src/app/(tabs)/(home)/index.tsx#L73) |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:134](../../mobile/src/components/BattleView.tsx#L134) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:160](../../mobile/src/components/BattleView.tsx#L160) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:161](../../mobile/src/components/BattleView.tsx#L161) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:40](../../mobile/src/components/BookShelf.tsx#L40) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:63](../../mobile/src/components/FortyHadith.tsx#L63) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:67](../../mobile/src/components/FortyHadith.tsx#L67) |
| `KahfRow` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:329](../../mobile/src/components/HomeFeed.tsx#L329) |
| `JuzRow` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:340](../../mobile/src/components/HomeFeed.tsx#L340) |
| `ReadingCard` | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:366](../../mobile/src/components/HomeFeed.tsx#L366) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:375](../../mobile/src/components/HomeFeed.tsx#L375) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:378](../../mobile/src/components/HomeFeed.tsx#L378) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:391](../../mobile/src/components/HomeFeed.tsx#L391) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:432](../../mobile/src/components/HomeFeed.tsx#L432) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:433](../../mobile/src/components/HomeFeed.tsx#L433) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:433](../../mobile/src/components/HomeFeed.tsx#L433) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:556](../../mobile/src/components/HomeFeed.tsx#L556) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:564](../../mobile/src/components/HomeFeed.tsx#L564) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:607](../../mobile/src/components/HomeFeed.tsx#L607) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:608](../../mobile/src/components/HomeFeed.tsx#L608) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:623](../../mobile/src/components/HomeFeed.tsx#L623) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:625](../../mobile/src/components/HomeFeed.tsx#L625) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:657](../../mobile/src/components/HomeFeed.tsx#L657) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:658](../../mobile/src/components/HomeFeed.tsx#L658) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:688](../../mobile/src/components/HomeFeed.tsx#L688) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:689](../../mobile/src/components/HomeFeed.tsx#L689) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:704](../../mobile/src/components/HomeFeed.tsx#L704) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:706](../../mobile/src/components/HomeFeed.tsx#L706) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:721](../../mobile/src/components/HomeFeed.tsx#L721) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:723](../../mobile/src/components/HomeFeed.tsx#L723) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:727](../../mobile/src/components/HomeFeed.tsx#L727) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:747](../../mobile/src/components/HomeFeed.tsx#L747) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:749](../../mobile/src/components/HomeFeed.tsx#L749) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:773](../../mobile/src/components/HomeFeed.tsx#L773) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:775](../../mobile/src/components/HomeFeed.tsx#L775) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:796](../../mobile/src/components/HomeFeed.tsx#L796) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:801](../../mobile/src/components/HomeFeed.tsx#L801) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:830](../../mobile/src/components/HomeFeed.tsx#L830) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:844](../../mobile/src/components/HomeFeed.tsx#L844) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:845](../../mobile/src/components/HomeFeed.tsx#L845) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:846](../../mobile/src/components/HomeFeed.tsx#L846) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:847](../../mobile/src/components/HomeFeed.tsx#L847) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:868](../../mobile/src/components/HomeFeed.tsx#L868) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:869](../../mobile/src/components/HomeFeed.tsx#L869) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:894](../../mobile/src/components/HomeFeed.tsx#L894) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:898](../../mobile/src/components/HomeFeed.tsx#L898) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:908](../../mobile/src/components/HomeFeed.tsx#L908) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:927](../../mobile/src/components/HomeFeed.tsx#L927) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:928](../../mobile/src/components/HomeFeed.tsx#L928) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:936](../../mobile/src/components/HomeFeed.tsx#L936) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:957](../../mobile/src/components/HomeFeed.tsx#L957) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:959](../../mobile/src/components/HomeFeed.tsx#L959) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:964](../../mobile/src/components/HomeFeed.tsx#L964) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:979](../../mobile/src/components/HomeFeed.tsx#L979) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:981](../../mobile/src/components/HomeFeed.tsx#L981) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:998](../../mobile/src/components/HomeFeed.tsx#L998) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1000](../../mobile/src/components/HomeFeed.tsx#L1000) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1017](../../mobile/src/components/HomeFeed.tsx#L1017) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1018](../../mobile/src/components/HomeFeed.tsx#L1018) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1020](../../mobile/src/components/HomeFeed.tsx#L1020) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1021](../../mobile/src/components/HomeFeed.tsx#L1021) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1032](../../mobile/src/components/HomeFeed.tsx#L1032) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1033](../../mobile/src/components/HomeFeed.tsx#L1033) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1036](../../mobile/src/components/HomeFeed.tsx#L1036) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1039](../../mobile/src/components/HomeFeed.tsx#L1039) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1053](../../mobile/src/components/HomeFeed.tsx#L1053) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1056](../../mobile/src/components/HomeFeed.tsx#L1056) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1083](../../mobile/src/components/HomeFeed.tsx#L1083) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1090](../../mobile/src/components/HomeFeed.tsx#L1090) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1091](../../mobile/src/components/HomeFeed.tsx#L1091) |
| `StoryPost` | افتح قصة ‹› | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1124](../../mobile/src/components/HomeFeed.tsx#L1124) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1125](../../mobile/src/components/HomeFeed.tsx#L1125) |
| `PrayerPost` | افتح مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1145](../../mobile/src/components/HomeFeed.tsx#L1145) |
|  | مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1148](../../mobile/src/components/HomeFeed.tsx#L1148) |
|  | القبلة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1149](../../mobile/src/components/HomeFeed.tsx#L1149) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1199](../../mobile/src/components/HomeFeed.tsx#L1199) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1202](../../mobile/src/components/HomeFeed.tsx#L1202) |
| `ScenePost` | افتح مشهد ‹› | [المشهد](scene.md) | [components/HomeFeed.tsx:1217](../../mobile/src/components/HomeFeed.tsx#L1217) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1219](../../mobile/src/components/HomeFeed.tsx#L1219) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1234](../../mobile/src/components/HomeFeed.tsx#L1234) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1235](../../mobile/src/components/HomeFeed.tsx#L1235) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1239](../../mobile/src/components/HomeFeed.tsx#L1239) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1271](../../mobile/src/components/HomeFeed.tsx#L1271) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1273](../../mobile/src/components/HomeFeed.tsx#L1273) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1287](../../mobile/src/components/HomeFeed.tsx#L1287) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1289](../../mobile/src/components/HomeFeed.tsx#L1289) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1335](../../mobile/src/components/HomeFeed.tsx#L1335) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1338](../../mobile/src/components/HomeFeed.tsx#L1338) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1355](../../mobile/src/components/HomeFeed.tsx#L1355) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1358](../../mobile/src/components/HomeFeed.tsx#L1358) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1384](../../mobile/src/components/HomeFeed.tsx#L1384) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1386](../../mobile/src/components/HomeFeed.tsx#L1386) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1408](../../mobile/src/components/HomeFeed.tsx#L1408) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1408](../../mobile/src/components/HomeFeed.tsx#L1408) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1410](../../mobile/src/components/HomeFeed.tsx#L1410) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1434](../../mobile/src/components/HomeFeed.tsx#L1434) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1436](../../mobile/src/components/HomeFeed.tsx#L1436) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1458](../../mobile/src/components/HomeFeed.tsx#L1458) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1460](../../mobile/src/components/HomeFeed.tsx#L1460) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1483](../../mobile/src/components/HomeFeed.tsx#L1483) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1484](../../mobile/src/components/HomeFeed.tsx#L1484) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1527](../../mobile/src/components/HomeFeed.tsx#L1527) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1528](../../mobile/src/components/HomeFeed.tsx#L1528) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1529](../../mobile/src/components/HomeFeed.tsx#L1529) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1530](../../mobile/src/components/HomeFeed.tsx#L1530) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1544](../../mobile/src/components/HomeFeed.tsx#L1544) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1582](../../mobile/src/components/HomeFeed.tsx#L1582) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1582](../../mobile/src/components/HomeFeed.tsx#L1582) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1583](../../mobile/src/components/HomeFeed.tsx#L1583) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1599](../../mobile/src/components/HomeFeed.tsx#L1599) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1601](../../mobile/src/components/HomeFeed.tsx#L1601) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1744](../../mobile/src/components/HomeFeed.tsx#L1744) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1745](../../mobile/src/components/HomeFeed.tsx#L1745) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1755](../../mobile/src/components/HomeFeed.tsx#L1755) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1755](../../mobile/src/components/HomeFeed.tsx#L1755) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1756](../../mobile/src/components/HomeFeed.tsx#L1756) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1767](../../mobile/src/components/HomeFeed.tsx#L1767) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1783](../../mobile/src/components/HomeFeed.tsx#L1783) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1794](../../mobile/src/components/HomeFeed.tsx#L1794) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1796](../../mobile/src/components/HomeFeed.tsx#L1796) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1812](../../mobile/src/components/HomeFeed.tsx#L1812) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1814](../../mobile/src/components/HomeFeed.tsx#L1814) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1830](../../mobile/src/components/HomeFeed.tsx#L1830) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1831](../../mobile/src/components/HomeFeed.tsx#L1831) |
| `SECTIONS` | القرآن | [القرآن](quran.md) | [components/HomeSections.tsx:12](../../mobile/src/components/HomeSections.tsx#L12) |
|  | الحديث | [الحديث](hadith.md) | [components/HomeSections.tsx:13](../../mobile/src/components/HomeSections.tsx#L13) |
|  | التراجم | [التراجم](tarajim.md) | [components/HomeSections.tsx:14](../../mobile/src/components/HomeSections.tsx#L14) |
|  | المشاهد | [المشاهد](scenes.md) | [components/HomeSections.tsx:17](../../mobile/src/components/HomeSections.tsx#L17) |
|  | الاختبارات | [الاختبارات](quizzes.md) | [components/HomeSections.tsx:18](../../mobile/src/components/HomeSections.tsx#L18) |
|  | الأدوات | [الأدوات](tools.md) | [components/HomeSections.tsx:19](../../mobile/src/components/HomeSections.tsx#L19) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:57](../../mobile/src/components/NasabTree.tsx#L57) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:174](../../mobile/src/components/PersonView.tsx#L174) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:315](../../mobile/src/components/PersonView.tsx#L315) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:340](../../mobile/src/components/PersonView.tsx#L340) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:379](../../mobile/src/components/PersonView.tsx#L379) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:380](../../mobile/src/components/PersonView.tsx#L380) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:381](../../mobile/src/components/PersonView.tsx#L381) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:420](../../mobile/src/components/PersonView.tsx#L420) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:435](../../mobile/src/components/PersonView.tsx#L435) |
| `Places` | (open) | [الغزوة](battle.md) | [components/PersonView.tsx:490](../../mobile/src/components/PersonView.tsx#L490) |
|  | (open) | [صفحة الموضع](place.md) | [components/PersonView.tsx:490](../../mobile/src/components/PersonView.tsx#L490) |
|  | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/PersonView.tsx:496](../../mobile/src/components/PersonView.tsx#L496) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:498](../../mobile/src/components/PersonView.tsx#L498) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:220](../../mobile/src/components/QuizTree.tsx#L220) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (watch) | [مشاهدة الحديث](watch.md) | [components/StoryView.tsx:35](../../mobile/src/components/StoryView.tsx#L35) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:46](../../mobile/src/components/StoryView.tsx#L46) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:93](../../mobile/src/components/StoryView.tsx#L93) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:104](../../mobile/src/components/StoryView.tsx#L104) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:90](../../mobile/src/components/TiesChain.tsx#L90) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:183](../../mobile/src/components/battles/BattleParts.tsx#L183) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:35](../../mobile/src/components/tarajim/PersonCards.tsx#L35) |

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
