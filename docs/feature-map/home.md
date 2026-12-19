# الرئيسية

`mobile/src/app/(tabs)/(home)/index.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الرئيسية"]
  style me stroke-width:3px
  in0(["الإعدادات"]) --> me
  in1(["صفحة الآية"]) --> me
  in2(["المكتبة"]) --> me
  in3(["عن نمق"]) --> me
  in4(["المصادر والتراخيص"]) --> me
  in5(["سياسة الخصوصية"]) --> me
  in6(["مدونتي"]) --> me
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"InterestsSheet"}}
  me -.-> sheet3{{"LifeSheet"}}
  me -.-> sheet4{{"MoreMenu"}}
  me -.-> sheet5{{"NameSheet"}}
  me -.-> sheet6{{"NotMineMenu"}}
  me -.-> sheet7{{"SurahSheet"}}
  me -.-> sheet8{{"TieSheet"}}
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

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:62](../../mobile/src/app/(tabs)/(home)/index.tsx#L62) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:62](../../mobile/src/app/(tabs)/(home)/index.tsx#L62) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:22](../../mobile/src/components/BookShelf.tsx#L22) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:23](../../mobile/src/components/BookShelf.tsx#L23) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:24](../../mobile/src/components/BookShelf.tsx#L24) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:296](../../mobile/src/components/DarkSea.tsx#L296) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:297](../../mobile/src/components/DarkSea.tsx#L297) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:102](../../mobile/src/components/EventPlaces.tsx#L102) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:119](../../mobile/src/components/EventPlaces.tsx#L119) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:129](../../mobile/src/components/EventPlaces.tsx#L129) |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:121](../../mobile/src/components/FortyHadith.tsx#L121) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:308](../../mobile/src/components/HomeFeed.tsx#L308) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:311](../../mobile/src/components/HomeFeed.tsx#L311) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:324](../../mobile/src/components/HomeFeed.tsx#L324) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:364](../../mobile/src/components/HomeFeed.tsx#L364) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:365](../../mobile/src/components/HomeFeed.tsx#L365) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:365](../../mobile/src/components/HomeFeed.tsx#L365) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:482](../../mobile/src/components/HomeFeed.tsx#L482) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:488](../../mobile/src/components/HomeFeed.tsx#L488) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:526](../../mobile/src/components/HomeFeed.tsx#L526) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:541](../../mobile/src/components/HomeFeed.tsx#L541) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:543](../../mobile/src/components/HomeFeed.tsx#L543) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:574](../../mobile/src/components/HomeFeed.tsx#L574) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:604](../../mobile/src/components/HomeFeed.tsx#L604) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:605](../../mobile/src/components/HomeFeed.tsx#L605) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:619](../../mobile/src/components/HomeFeed.tsx#L619) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:621](../../mobile/src/components/HomeFeed.tsx#L621) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:635](../../mobile/src/components/HomeFeed.tsx#L635) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:637](../../mobile/src/components/HomeFeed.tsx#L637) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:641](../../mobile/src/components/HomeFeed.tsx#L641) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:660](../../mobile/src/components/HomeFeed.tsx#L660) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:662](../../mobile/src/components/HomeFeed.tsx#L662) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:681](../../mobile/src/components/HomeFeed.tsx#L681) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:683](../../mobile/src/components/HomeFeed.tsx#L683) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:703](../../mobile/src/components/HomeFeed.tsx#L703) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:708](../../mobile/src/components/HomeFeed.tsx#L708) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:736](../../mobile/src/components/HomeFeed.tsx#L736) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:750](../../mobile/src/components/HomeFeed.tsx#L750) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:751](../../mobile/src/components/HomeFeed.tsx#L751) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:752](../../mobile/src/components/HomeFeed.tsx#L752) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:753](../../mobile/src/components/HomeFeed.tsx#L753) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:773](../../mobile/src/components/HomeFeed.tsx#L773) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:774](../../mobile/src/components/HomeFeed.tsx#L774) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:796](../../mobile/src/components/HomeFeed.tsx#L796) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:800](../../mobile/src/components/HomeFeed.tsx#L800) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:810](../../mobile/src/components/HomeFeed.tsx#L810) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:828](../../mobile/src/components/HomeFeed.tsx#L828) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:829](../../mobile/src/components/HomeFeed.tsx#L829) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:837](../../mobile/src/components/HomeFeed.tsx#L837) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:857](../../mobile/src/components/HomeFeed.tsx#L857) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:875](../../mobile/src/components/HomeFeed.tsx#L875) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:877](../../mobile/src/components/HomeFeed.tsx#L877) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:893](../../mobile/src/components/HomeFeed.tsx#L893) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:895](../../mobile/src/components/HomeFeed.tsx#L895) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:910](../../mobile/src/components/HomeFeed.tsx#L910) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:911](../../mobile/src/components/HomeFeed.tsx#L911) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:914](../../mobile/src/components/HomeFeed.tsx#L914) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:925](../../mobile/src/components/HomeFeed.tsx#L925) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:928](../../mobile/src/components/HomeFeed.tsx#L928) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:931](../../mobile/src/components/HomeFeed.tsx#L931) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:944](../../mobile/src/components/HomeFeed.tsx#L944) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:947](../../mobile/src/components/HomeFeed.tsx#L947) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:959](../../mobile/src/components/HomeFeed.tsx#L959) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:961](../../mobile/src/components/HomeFeed.tsx#L961) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:988](../../mobile/src/components/HomeFeed.tsx#L988) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:994](../../mobile/src/components/HomeFeed.tsx#L994) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:995](../../mobile/src/components/HomeFeed.tsx#L995) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1021](../../mobile/src/components/HomeFeed.tsx#L1021) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1023](../../mobile/src/components/HomeFeed.tsx#L1023) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1042](../../mobile/src/components/HomeFeed.tsx#L1042) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1045](../../mobile/src/components/HomeFeed.tsx#L1045) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1068](../../mobile/src/components/HomeFeed.tsx#L1068) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1074](../../mobile/src/components/HomeFeed.tsx#L1074) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1085](../../mobile/src/components/HomeFeed.tsx#L1085) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1103](../../mobile/src/components/HomeFeed.tsx#L1103) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1106](../../mobile/src/components/HomeFeed.tsx#L1106) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1107](../../mobile/src/components/HomeFeed.tsx#L1107) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1157](../../mobile/src/components/HomeFeed.tsx#L1157) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1160](../../mobile/src/components/HomeFeed.tsx#L1160) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1173](../../mobile/src/components/HomeFeed.tsx#L1173) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1175](../../mobile/src/components/HomeFeed.tsx#L1175) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1180](../../mobile/src/components/HomeFeed.tsx#L1180) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1183](../../mobile/src/components/HomeFeed.tsx#L1183) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1194](../../mobile/src/components/HomeFeed.tsx#L1194) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1195](../../mobile/src/components/HomeFeed.tsx#L1195) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1231](../../mobile/src/components/HomeFeed.tsx#L1231) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1233](../../mobile/src/components/HomeFeed.tsx#L1233) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1246](../../mobile/src/components/HomeFeed.tsx#L1246) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1248](../../mobile/src/components/HomeFeed.tsx#L1248) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1266](../../mobile/src/components/HomeFeed.tsx#L1266) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1269](../../mobile/src/components/HomeFeed.tsx#L1269) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1285](../../mobile/src/components/HomeFeed.tsx#L1285) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1288](../../mobile/src/components/HomeFeed.tsx#L1288) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1315](../../mobile/src/components/HomeFeed.tsx#L1315) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1317](../../mobile/src/components/HomeFeed.tsx#L1317) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1343](../../mobile/src/components/HomeFeed.tsx#L1343) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1343](../../mobile/src/components/HomeFeed.tsx#L1343) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1345](../../mobile/src/components/HomeFeed.tsx#L1345) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1367](../../mobile/src/components/HomeFeed.tsx#L1367) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1369](../../mobile/src/components/HomeFeed.tsx#L1369) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1389](../../mobile/src/components/HomeFeed.tsx#L1389) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1391](../../mobile/src/components/HomeFeed.tsx#L1391) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1413](../../mobile/src/components/HomeFeed.tsx#L1413) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1414](../../mobile/src/components/HomeFeed.tsx#L1414) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1457](../../mobile/src/components/HomeFeed.tsx#L1457) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1458](../../mobile/src/components/HomeFeed.tsx#L1458) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1459](../../mobile/src/components/HomeFeed.tsx#L1459) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1460](../../mobile/src/components/HomeFeed.tsx#L1460) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1473](../../mobile/src/components/HomeFeed.tsx#L1473) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1509](../../mobile/src/components/HomeFeed.tsx#L1509) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1509](../../mobile/src/components/HomeFeed.tsx#L1509) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1510](../../mobile/src/components/HomeFeed.tsx#L1510) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1523](../../mobile/src/components/HomeFeed.tsx#L1523) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1525](../../mobile/src/components/HomeFeed.tsx#L1525) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1666](../../mobile/src/components/HomeFeed.tsx#L1666) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1667](../../mobile/src/components/HomeFeed.tsx#L1667) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1676](../../mobile/src/components/HomeFeed.tsx#L1676) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1676](../../mobile/src/components/HomeFeed.tsx#L1676) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1677](../../mobile/src/components/HomeFeed.tsx#L1677) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1687](../../mobile/src/components/HomeFeed.tsx#L1687) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1702](../../mobile/src/components/HomeFeed.tsx#L1702) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1713](../../mobile/src/components/HomeFeed.tsx#L1713) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1714](../../mobile/src/components/HomeFeed.tsx#L1714) |
|  | (onPress) | [المصطلح](term.md) | [components/HomeFeed.tsx:1719](../../mobile/src/components/HomeFeed.tsx#L1719) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1732](../../mobile/src/components/HomeFeed.tsx#L1732) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1734](../../mobile/src/components/HomeFeed.tsx#L1734) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1749](../../mobile/src/components/HomeFeed.tsx#L1749) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1750](../../mobile/src/components/HomeFeed.tsx#L1750) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1904](../../mobile/src/components/HomeFeed.tsx#L1904) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:152](../../mobile/src/components/PersonView.tsx#L152) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:260](../../mobile/src/components/PersonView.tsx#L260) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:290](../../mobile/src/components/PersonView.tsx#L290) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:326](../../mobile/src/components/PersonView.tsx#L326) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:327](../../mobile/src/components/PersonView.tsx#L327) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:354](../../mobile/src/components/PersonView.tsx#L354) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:368](../../mobile/src/components/PersonView.tsx#L368) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:376](../../mobile/src/components/PersonView.tsx#L376) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:378](../../mobile/src/components/PersonView.tsx#L378) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:387](../../mobile/src/components/PersonView.tsx#L387) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:197](../../mobile/src/components/QuizLook.tsx#L197) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:224](../../mobile/src/components/QuizTree.tsx#L224) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:258](../../mobile/src/components/RahmanScene.tsx#L258) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:38](../../mobile/src/components/SahihSaying.tsx#L38) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:70](../../mobile/src/components/StoryView.tsx#L70) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:81](../../mobile/src/components/StoryView.tsx#L81) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:91](../../mobile/src/components/stories/StoryParts.tsx#L91) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:23](../../mobile/src/components/tarajim/NameChips.tsx#L23) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `InterestsSheet`
- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `NotMineMenu`
- `SurahSheet`
- `TieSheet`
