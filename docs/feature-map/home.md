# الرئيسية

`mobile/src/app/(tabs)/(home)/index.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الرئيسية"]
  style me stroke-width:3px
  in0(["صفحة الآية"]) --> me
  in1(["المكتبة"]) --> me
  in2(["عن نمق"]) --> me
  in3(["المصادر والتراخيص"]) --> me
  in4(["سياسة الخصوصية"]) --> me
  in5(["مدونتي"]) --> me
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"InterestsSheet"}}
  me -.-> sheet3{{"LifeSheet"}}
  me -.-> sheet4{{"MoreMenu"}}
  me -.-> sheet5{{"NotMineMenu"}}
  me -.-> sheet6{{"SettingsSheet"}}
  me -.-> sheet7{{"SurahSheet"}}
  me -.-> sheet8{{"TieSheet"}}
```

## Ways in

- The tab bar's «الرئيسية».
- [صفحة الآية](ayah.md)
- [المكتبة](books.md)
- [عن نمق](about.md)
- [المصادر والتراخيص](attributions.md)
- [سياسة الخصوصية](privacy.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HomeScreen` | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:64](../../mobile/src/app/(tabs)/(home)/index.tsx#L64) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:22](../../mobile/src/components/BookShelf.tsx#L22) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:23](../../mobile/src/components/BookShelf.tsx#L23) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:24](../../mobile/src/components/BookShelf.tsx#L24) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:230](../../mobile/src/components/DarkSea.tsx#L230) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:231](../../mobile/src/components/DarkSea.tsx#L231) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:91](../../mobile/src/components/EventPlaces.tsx#L91) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:105](../../mobile/src/components/EventPlaces.tsx#L105) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:115](../../mobile/src/components/EventPlaces.tsx#L115) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:289](../../mobile/src/components/HomeFeed.tsx#L289) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:292](../../mobile/src/components/HomeFeed.tsx#L292) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:305](../../mobile/src/components/HomeFeed.tsx#L305) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:345](../../mobile/src/components/HomeFeed.tsx#L345) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:346](../../mobile/src/components/HomeFeed.tsx#L346) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:346](../../mobile/src/components/HomeFeed.tsx#L346) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:462](../../mobile/src/components/HomeFeed.tsx#L462) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:467](../../mobile/src/components/HomeFeed.tsx#L467) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:505](../../mobile/src/components/HomeFeed.tsx#L505) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:507](../../mobile/src/components/HomeFeed.tsx#L507) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:524](../../mobile/src/components/HomeFeed.tsx#L524) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:526](../../mobile/src/components/HomeFeed.tsx#L526) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:553](../../mobile/src/components/HomeFeed.tsx#L553) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:557](../../mobile/src/components/HomeFeed.tsx#L557) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:586](../../mobile/src/components/HomeFeed.tsx#L586) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:588](../../mobile/src/components/HomeFeed.tsx#L588) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:603](../../mobile/src/components/HomeFeed.tsx#L603) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:605](../../mobile/src/components/HomeFeed.tsx#L605) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:619](../../mobile/src/components/HomeFeed.tsx#L619) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:621](../../mobile/src/components/HomeFeed.tsx#L621) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:625](../../mobile/src/components/HomeFeed.tsx#L625) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:644](../../mobile/src/components/HomeFeed.tsx#L644) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:646](../../mobile/src/components/HomeFeed.tsx#L646) |
| `LivesPost` | قارن حياة ‹› و‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:664](../../mobile/src/components/HomeFeed.tsx#L664) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:666](../../mobile/src/components/HomeFeed.tsx#L666) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:682](../../mobile/src/components/HomeFeed.tsx#L682) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:685](../../mobile/src/components/HomeFeed.tsx#L685) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:706](../../mobile/src/components/HomeFeed.tsx#L706) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:720](../../mobile/src/components/HomeFeed.tsx#L720) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:721](../../mobile/src/components/HomeFeed.tsx#L721) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:721](../../mobile/src/components/HomeFeed.tsx#L721) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:722](../../mobile/src/components/HomeFeed.tsx#L722) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:723](../../mobile/src/components/HomeFeed.tsx#L723) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:724](../../mobile/src/components/HomeFeed.tsx#L724) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:747](../../mobile/src/components/HomeFeed.tsx#L747) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:749](../../mobile/src/components/HomeFeed.tsx#L749) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:766](../../mobile/src/components/HomeFeed.tsx#L766) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:770](../../mobile/src/components/HomeFeed.tsx#L770) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:780](../../mobile/src/components/HomeFeed.tsx#L780) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:798](../../mobile/src/components/HomeFeed.tsx#L798) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:799](../../mobile/src/components/HomeFeed.tsx#L799) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:807](../../mobile/src/components/HomeFeed.tsx#L807) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:825](../../mobile/src/components/HomeFeed.tsx#L825) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:827](../../mobile/src/components/HomeFeed.tsx#L827) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:845](../../mobile/src/components/HomeFeed.tsx#L845) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:847](../../mobile/src/components/HomeFeed.tsx#L847) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:863](../../mobile/src/components/HomeFeed.tsx#L863) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:865](../../mobile/src/components/HomeFeed.tsx#L865) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:880](../../mobile/src/components/HomeFeed.tsx#L880) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:881](../../mobile/src/components/HomeFeed.tsx#L881) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:894](../../mobile/src/components/HomeFeed.tsx#L894) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:895](../../mobile/src/components/HomeFeed.tsx#L895) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:911](../../mobile/src/components/HomeFeed.tsx#L911) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:913](../../mobile/src/components/HomeFeed.tsx#L913) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:939](../../mobile/src/components/HomeFeed.tsx#L939) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:945](../../mobile/src/components/HomeFeed.tsx#L945) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:946](../../mobile/src/components/HomeFeed.tsx#L946) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:972](../../mobile/src/components/HomeFeed.tsx#L972) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:974](../../mobile/src/components/HomeFeed.tsx#L974) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:993](../../mobile/src/components/HomeFeed.tsx#L993) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:996](../../mobile/src/components/HomeFeed.tsx#L996) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1007](../../mobile/src/components/HomeFeed.tsx#L1007) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1009](../../mobile/src/components/HomeFeed.tsx#L1009) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1025](../../mobile/src/components/HomeFeed.tsx#L1025) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1028](../../mobile/src/components/HomeFeed.tsx#L1028) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1029](../../mobile/src/components/HomeFeed.tsx#L1029) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1079](../../mobile/src/components/HomeFeed.tsx#L1079) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1082](../../mobile/src/components/HomeFeed.tsx#L1082) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1095](../../mobile/src/components/HomeFeed.tsx#L1095) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1097](../../mobile/src/components/HomeFeed.tsx#L1097) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1102](../../mobile/src/components/HomeFeed.tsx#L1102) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1105](../../mobile/src/components/HomeFeed.tsx#L1105) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1115](../../mobile/src/components/HomeFeed.tsx#L1115) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1117](../../mobile/src/components/HomeFeed.tsx#L1117) |
| `IsnadPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1150](../../mobile/src/components/HomeFeed.tsx#L1150) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1152](../../mobile/src/components/HomeFeed.tsx#L1152) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1171](../../mobile/src/components/HomeFeed.tsx#L1171) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1173](../../mobile/src/components/HomeFeed.tsx#L1173) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1186](../../mobile/src/components/HomeFeed.tsx#L1186) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1188](../../mobile/src/components/HomeFeed.tsx#L1188) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1206](../../mobile/src/components/HomeFeed.tsx#L1206) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1209](../../mobile/src/components/HomeFeed.tsx#L1209) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1225](../../mobile/src/components/HomeFeed.tsx#L1225) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1227](../../mobile/src/components/HomeFeed.tsx#L1227) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1248](../../mobile/src/components/HomeFeed.tsx#L1248) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1250](../../mobile/src/components/HomeFeed.tsx#L1250) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1252](../../mobile/src/components/HomeFeed.tsx#L1252) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1282](../../mobile/src/components/HomeFeed.tsx#L1282) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1282](../../mobile/src/components/HomeFeed.tsx#L1282) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1284](../../mobile/src/components/HomeFeed.tsx#L1284) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1323](../../mobile/src/components/HomeFeed.tsx#L1323) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1325](../../mobile/src/components/HomeFeed.tsx#L1325) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1345](../../mobile/src/components/HomeFeed.tsx#L1345) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1347](../../mobile/src/components/HomeFeed.tsx#L1347) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1368](../../mobile/src/components/HomeFeed.tsx#L1368) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1370](../../mobile/src/components/HomeFeed.tsx#L1370) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1407](../../mobile/src/components/HomeFeed.tsx#L1407) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1408](../../mobile/src/components/HomeFeed.tsx#L1408) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1409](../../mobile/src/components/HomeFeed.tsx#L1409) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1410](../../mobile/src/components/HomeFeed.tsx#L1410) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1422](../../mobile/src/components/HomeFeed.tsx#L1422) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1455](../../mobile/src/components/HomeFeed.tsx#L1455) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1456](../../mobile/src/components/HomeFeed.tsx#L1456) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1470](../../mobile/src/components/HomeFeed.tsx#L1470) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1471](../../mobile/src/components/HomeFeed.tsx#L1471) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1727](../../mobile/src/components/HomeFeed.tsx#L1727) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:24](../../mobile/src/components/NasabTree.tsx#L24) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:150](../../mobile/src/components/PersonView.tsx#L150) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:254](../../mobile/src/components/PersonView.tsx#L254) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:271](../../mobile/src/components/PersonView.tsx#L271) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:290](../../mobile/src/components/PersonView.tsx#L290) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:323](../../mobile/src/components/PersonView.tsx#L323) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:334](../../mobile/src/components/PersonView.tsx#L334) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:336](../../mobile/src/components/PersonView.tsx#L336) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [components/PersonView.tsx:345](../../mobile/src/components/PersonView.tsx#L345) |
|  | النسب | [النسب](nasab.md) | [components/PersonView.tsx:346](../../mobile/src/components/PersonView.tsx#L346) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [components/PersonView.tsx:347](../../mobile/src/components/PersonView.tsx#L347) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:391](../../mobile/src/components/PersonView.tsx#L391) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:128](../../mobile/src/components/QuizCompare.tsx#L128) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:190](../../mobile/src/components/QuizLook.tsx#L190) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:221](../../mobile/src/components/QuizTree.tsx#L221) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:174](../../mobile/src/components/RahmanScene.tsx#L174) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:91](../../mobile/src/components/Sahih.tsx#L91) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:91](../../mobile/src/components/Sahih.tsx#L91) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `SettingsSheet` | عن نمق | [عن نمق](about.md) | [components/SettingsSheet.tsx:27](../../mobile/src/components/SettingsSheet.tsx#L27) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/SettingsSheet.tsx:28](../../mobile/src/components/SettingsSheet.tsx#L28) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/SettingsSheet.tsx:29](../../mobile/src/components/SettingsSheet.tsx#L29) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:68](../../mobile/src/components/StoryView.tsx#L68) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الصلات](ties.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:91](../../mobile/src/components/stories/StoryParts.tsx#L91) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `InterestsSheet`
- `LifeSheet`
- `MoreMenu`
- `NotMineMenu`
- `SettingsSheet`
- `SurahSheet`
- `TieSheet`
