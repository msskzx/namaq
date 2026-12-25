# الرئيسية

`mobile/src/app/(tabs)/(home)/index.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الرئيسية"]
  style me stroke-width:3px
  me -.-> sheet0{{"CompareTargetsSheet"}}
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
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:74](../../mobile/src/app/(tabs)/(home)/index.tsx#L74) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:74](../../mobile/src/app/(tabs)/(home)/index.tsx#L74) |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:132](../../mobile/src/components/BattleView.tsx#L132) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:158](../../mobile/src/components/BattleView.tsx#L158) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:159](../../mobile/src/components/BattleView.tsx#L159) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:40](../../mobile/src/components/BookShelf.tsx#L40) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:278](../../mobile/src/components/DarkSea.tsx#L278) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:279](../../mobile/src/components/DarkSea.tsx#L279) |
| `DrawnActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DrawnScene.tsx:211](../../mobile/src/components/DrawnScene.tsx#L211) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:102](../../mobile/src/components/EventPlaces.tsx#L102) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:115](../../mobile/src/components/EventPlaces.tsx#L115) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:125](../../mobile/src/components/EventPlaces.tsx#L125) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:61](../../mobile/src/components/FortyHadith.tsx#L61) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:65](../../mobile/src/components/FortyHadith.tsx#L65) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:336](../../mobile/src/components/HomeFeed.tsx#L336) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:339](../../mobile/src/components/HomeFeed.tsx#L339) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:352](../../mobile/src/components/HomeFeed.tsx#L352) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:393](../../mobile/src/components/HomeFeed.tsx#L393) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:394](../../mobile/src/components/HomeFeed.tsx#L394) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:394](../../mobile/src/components/HomeFeed.tsx#L394) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:517](../../mobile/src/components/HomeFeed.tsx#L517) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:568](../../mobile/src/components/HomeFeed.tsx#L568) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:569](../../mobile/src/components/HomeFeed.tsx#L569) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:584](../../mobile/src/components/HomeFeed.tsx#L584) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:586](../../mobile/src/components/HomeFeed.tsx#L586) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:618](../../mobile/src/components/HomeFeed.tsx#L618) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:619](../../mobile/src/components/HomeFeed.tsx#L619) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:648](../../mobile/src/components/HomeFeed.tsx#L648) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:649](../../mobile/src/components/HomeFeed.tsx#L649) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:664](../../mobile/src/components/HomeFeed.tsx#L664) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:666](../../mobile/src/components/HomeFeed.tsx#L666) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:681](../../mobile/src/components/HomeFeed.tsx#L681) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:683](../../mobile/src/components/HomeFeed.tsx#L683) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:687](../../mobile/src/components/HomeFeed.tsx#L687) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:707](../../mobile/src/components/HomeFeed.tsx#L707) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:709](../../mobile/src/components/HomeFeed.tsx#L709) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:733](../../mobile/src/components/HomeFeed.tsx#L733) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:735](../../mobile/src/components/HomeFeed.tsx#L735) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:756](../../mobile/src/components/HomeFeed.tsx#L756) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:761](../../mobile/src/components/HomeFeed.tsx#L761) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:790](../../mobile/src/components/HomeFeed.tsx#L790) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:804](../../mobile/src/components/HomeFeed.tsx#L804) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:805](../../mobile/src/components/HomeFeed.tsx#L805) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:806](../../mobile/src/components/HomeFeed.tsx#L806) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:807](../../mobile/src/components/HomeFeed.tsx#L807) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:828](../../mobile/src/components/HomeFeed.tsx#L828) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:829](../../mobile/src/components/HomeFeed.tsx#L829) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:852](../../mobile/src/components/HomeFeed.tsx#L852) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:856](../../mobile/src/components/HomeFeed.tsx#L856) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:866](../../mobile/src/components/HomeFeed.tsx#L866) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:886](../../mobile/src/components/HomeFeed.tsx#L886) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:894](../../mobile/src/components/HomeFeed.tsx#L894) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:913](../../mobile/src/components/HomeFeed.tsx#L913) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:915](../../mobile/src/components/HomeFeed.tsx#L915) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:935](../../mobile/src/components/HomeFeed.tsx#L935) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:937](../../mobile/src/components/HomeFeed.tsx#L937) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:954](../../mobile/src/components/HomeFeed.tsx#L954) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:956](../../mobile/src/components/HomeFeed.tsx#L956) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:973](../../mobile/src/components/HomeFeed.tsx#L973) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:974](../../mobile/src/components/HomeFeed.tsx#L974) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:976](../../mobile/src/components/HomeFeed.tsx#L976) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:977](../../mobile/src/components/HomeFeed.tsx#L977) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:988](../../mobile/src/components/HomeFeed.tsx#L988) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:989](../../mobile/src/components/HomeFeed.tsx#L989) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:992](../../mobile/src/components/HomeFeed.tsx#L992) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:995](../../mobile/src/components/HomeFeed.tsx#L995) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1009](../../mobile/src/components/HomeFeed.tsx#L1009) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1012](../../mobile/src/components/HomeFeed.tsx#L1012) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1025](../../mobile/src/components/HomeFeed.tsx#L1025) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1027](../../mobile/src/components/HomeFeed.tsx#L1027) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1060](../../mobile/src/components/HomeFeed.tsx#L1060) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1067](../../mobile/src/components/HomeFeed.tsx#L1067) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1068](../../mobile/src/components/HomeFeed.tsx#L1068) |
| `StoryPost` | افتح قصة ‹› | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1101](../../mobile/src/components/HomeFeed.tsx#L1101) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1103](../../mobile/src/components/HomeFeed.tsx#L1103) |
| `HadithRoutes` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1123](../../mobile/src/components/HomeFeed.tsx#L1123) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1157](../../mobile/src/components/HomeFeed.tsx#L1157) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1160](../../mobile/src/components/HomeFeed.tsx#L1160) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1193](../../mobile/src/components/HomeFeed.tsx#L1193) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1195](../../mobile/src/components/HomeFeed.tsx#L1195) |
| `PrayerPost` | افتح مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1221](../../mobile/src/components/HomeFeed.tsx#L1221) |
|  | مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1224](../../mobile/src/components/HomeFeed.tsx#L1224) |
|  | القبلة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1225](../../mobile/src/components/HomeFeed.tsx#L1225) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1275](../../mobile/src/components/HomeFeed.tsx#L1275) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1278](../../mobile/src/components/HomeFeed.tsx#L1278) |
| `ScenePost` | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1292](../../mobile/src/components/HomeFeed.tsx#L1292) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1294](../../mobile/src/components/HomeFeed.tsx#L1294) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1299](../../mobile/src/components/HomeFeed.tsx#L1299) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1301](../../mobile/src/components/HomeFeed.tsx#L1301) |
|  | افتح مشهد ‹› | [المشهد](scene.md) | [components/HomeFeed.tsx:1306](../../mobile/src/components/HomeFeed.tsx#L1306) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1308](../../mobile/src/components/HomeFeed.tsx#L1308) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1316](../../mobile/src/components/HomeFeed.tsx#L1316) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1319](../../mobile/src/components/HomeFeed.tsx#L1319) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1331](../../mobile/src/components/HomeFeed.tsx#L1331) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1332](../../mobile/src/components/HomeFeed.tsx#L1332) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1364](../../mobile/src/components/HomeFeed.tsx#L1364) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1366](../../mobile/src/components/HomeFeed.tsx#L1366) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1380](../../mobile/src/components/HomeFeed.tsx#L1380) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1382](../../mobile/src/components/HomeFeed.tsx#L1382) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1400](../../mobile/src/components/HomeFeed.tsx#L1400) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1403](../../mobile/src/components/HomeFeed.tsx#L1403) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1420](../../mobile/src/components/HomeFeed.tsx#L1420) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1423](../../mobile/src/components/HomeFeed.tsx#L1423) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1449](../../mobile/src/components/HomeFeed.tsx#L1449) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1451](../../mobile/src/components/HomeFeed.tsx#L1451) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1473](../../mobile/src/components/HomeFeed.tsx#L1473) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1473](../../mobile/src/components/HomeFeed.tsx#L1473) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1475](../../mobile/src/components/HomeFeed.tsx#L1475) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1499](../../mobile/src/components/HomeFeed.tsx#L1499) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1501](../../mobile/src/components/HomeFeed.tsx#L1501) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1523](../../mobile/src/components/HomeFeed.tsx#L1523) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1525](../../mobile/src/components/HomeFeed.tsx#L1525) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1548](../../mobile/src/components/HomeFeed.tsx#L1548) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1549](../../mobile/src/components/HomeFeed.tsx#L1549) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1592](../../mobile/src/components/HomeFeed.tsx#L1592) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1593](../../mobile/src/components/HomeFeed.tsx#L1593) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1594](../../mobile/src/components/HomeFeed.tsx#L1594) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1595](../../mobile/src/components/HomeFeed.tsx#L1595) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1609](../../mobile/src/components/HomeFeed.tsx#L1609) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1647](../../mobile/src/components/HomeFeed.tsx#L1647) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1647](../../mobile/src/components/HomeFeed.tsx#L1647) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1648](../../mobile/src/components/HomeFeed.tsx#L1648) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1664](../../mobile/src/components/HomeFeed.tsx#L1664) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1666](../../mobile/src/components/HomeFeed.tsx#L1666) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1810](../../mobile/src/components/HomeFeed.tsx#L1810) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1811](../../mobile/src/components/HomeFeed.tsx#L1811) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1821](../../mobile/src/components/HomeFeed.tsx#L1821) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1821](../../mobile/src/components/HomeFeed.tsx#L1821) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1822](../../mobile/src/components/HomeFeed.tsx#L1822) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1833](../../mobile/src/components/HomeFeed.tsx#L1833) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1849](../../mobile/src/components/HomeFeed.tsx#L1849) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1860](../../mobile/src/components/HomeFeed.tsx#L1860) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1862](../../mobile/src/components/HomeFeed.tsx#L1862) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1878](../../mobile/src/components/HomeFeed.tsx#L1878) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1880](../../mobile/src/components/HomeFeed.tsx#L1880) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1896](../../mobile/src/components/HomeFeed.tsx#L1896) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1897](../../mobile/src/components/HomeFeed.tsx#L1897) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:2069](../../mobile/src/components/HomeFeed.tsx#L2069) |
| `SECTIONS` | القرآن | [القرآن](quran.md) | [components/HomeSections.tsx:10](../../mobile/src/components/HomeSections.tsx#L10) |
|  | الحديث | [الحديث](hadith.md) | [components/HomeSections.tsx:11](../../mobile/src/components/HomeSections.tsx#L11) |
|  | التراجم | [التراجم](tarajim.md) | [components/HomeSections.tsx:12](../../mobile/src/components/HomeSections.tsx#L12) |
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
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:39](../../mobile/src/components/NasabTree.tsx#L39) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:171](../../mobile/src/components/PersonView.tsx#L171) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:283](../../mobile/src/components/PersonView.tsx#L283) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:313](../../mobile/src/components/PersonView.tsx#L313) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:352](../../mobile/src/components/PersonView.tsx#L352) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:353](../../mobile/src/components/PersonView.tsx#L353) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:354](../../mobile/src/components/PersonView.tsx#L354) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:394](../../mobile/src/components/PersonView.tsx#L394) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:409](../../mobile/src/components/PersonView.tsx#L409) |
| `Places` | (open) | [الغزوة](battle.md) | [components/PersonView.tsx:464](../../mobile/src/components/PersonView.tsx#L464) |
|  | (open) | [صفحة الموضع](place.md) | [components/PersonView.tsx:464](../../mobile/src/components/PersonView.tsx#L464) |
|  | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/PersonView.tsx:470](../../mobile/src/components/PersonView.tsx#L470) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:472](../../mobile/src/components/PersonView.tsx#L472) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:220](../../mobile/src/components/QuizTree.tsx#L220) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:255](../../mobile/src/components/RahmanScene.tsx#L255) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:46](../../mobile/src/components/StoryView.tsx#L46) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:93](../../mobile/src/components/StoryView.tsx#L93) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:104](../../mobile/src/components/StoryView.tsx#L104) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:91](../../mobile/src/components/TiesChain.tsx#L91) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:165](../../mobile/src/components/battles/BattleParts.tsx#L165) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:181](../../mobile/src/components/battles/BattleParts.tsx#L181) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:34](../../mobile/src/components/tarajim/PersonCards.tsx#L34) |

## Sheets

- `CompareTargetsSheet`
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
