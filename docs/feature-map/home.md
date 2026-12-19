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
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:59](../../mobile/src/app/(tabs)/(home)/index.tsx#L59) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:59](../../mobile/src/app/(tabs)/(home)/index.tsx#L59) |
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
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:746](../../mobile/src/components/HomeFeed.tsx#L746) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:747](../../mobile/src/components/HomeFeed.tsx#L747) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:748](../../mobile/src/components/HomeFeed.tsx#L748) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:749](../../mobile/src/components/HomeFeed.tsx#L749) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:769](../../mobile/src/components/HomeFeed.tsx#L769) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:770](../../mobile/src/components/HomeFeed.tsx#L770) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:792](../../mobile/src/components/HomeFeed.tsx#L792) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:796](../../mobile/src/components/HomeFeed.tsx#L796) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:806](../../mobile/src/components/HomeFeed.tsx#L806) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:824](../../mobile/src/components/HomeFeed.tsx#L824) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:825](../../mobile/src/components/HomeFeed.tsx#L825) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:833](../../mobile/src/components/HomeFeed.tsx#L833) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:851](../../mobile/src/components/HomeFeed.tsx#L851) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:853](../../mobile/src/components/HomeFeed.tsx#L853) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:871](../../mobile/src/components/HomeFeed.tsx#L871) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:873](../../mobile/src/components/HomeFeed.tsx#L873) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:889](../../mobile/src/components/HomeFeed.tsx#L889) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:891](../../mobile/src/components/HomeFeed.tsx#L891) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:906](../../mobile/src/components/HomeFeed.tsx#L906) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:907](../../mobile/src/components/HomeFeed.tsx#L907) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:910](../../mobile/src/components/HomeFeed.tsx#L910) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:920](../../mobile/src/components/HomeFeed.tsx#L920) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:921](../../mobile/src/components/HomeFeed.tsx#L921) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:927](../../mobile/src/components/HomeFeed.tsx#L927) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:940](../../mobile/src/components/HomeFeed.tsx#L940) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:955](../../mobile/src/components/HomeFeed.tsx#L955) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:957](../../mobile/src/components/HomeFeed.tsx#L957) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:984](../../mobile/src/components/HomeFeed.tsx#L984) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:990](../../mobile/src/components/HomeFeed.tsx#L990) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:991](../../mobile/src/components/HomeFeed.tsx#L991) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1017](../../mobile/src/components/HomeFeed.tsx#L1017) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1019](../../mobile/src/components/HomeFeed.tsx#L1019) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1038](../../mobile/src/components/HomeFeed.tsx#L1038) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1041](../../mobile/src/components/HomeFeed.tsx#L1041) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1064](../../mobile/src/components/HomeFeed.tsx#L1064) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1070](../../mobile/src/components/HomeFeed.tsx#L1070) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1081](../../mobile/src/components/HomeFeed.tsx#L1081) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1099](../../mobile/src/components/HomeFeed.tsx#L1099) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1102](../../mobile/src/components/HomeFeed.tsx#L1102) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1103](../../mobile/src/components/HomeFeed.tsx#L1103) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1153](../../mobile/src/components/HomeFeed.tsx#L1153) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1156](../../mobile/src/components/HomeFeed.tsx#L1156) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1169](../../mobile/src/components/HomeFeed.tsx#L1169) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1171](../../mobile/src/components/HomeFeed.tsx#L1171) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1176](../../mobile/src/components/HomeFeed.tsx#L1176) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1179](../../mobile/src/components/HomeFeed.tsx#L1179) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1190](../../mobile/src/components/HomeFeed.tsx#L1190) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1191](../../mobile/src/components/HomeFeed.tsx#L1191) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1227](../../mobile/src/components/HomeFeed.tsx#L1227) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1229](../../mobile/src/components/HomeFeed.tsx#L1229) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1242](../../mobile/src/components/HomeFeed.tsx#L1242) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1244](../../mobile/src/components/HomeFeed.tsx#L1244) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1262](../../mobile/src/components/HomeFeed.tsx#L1262) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1265](../../mobile/src/components/HomeFeed.tsx#L1265) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1281](../../mobile/src/components/HomeFeed.tsx#L1281) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1284](../../mobile/src/components/HomeFeed.tsx#L1284) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1311](../../mobile/src/components/HomeFeed.tsx#L1311) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1313](../../mobile/src/components/HomeFeed.tsx#L1313) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1339](../../mobile/src/components/HomeFeed.tsx#L1339) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1339](../../mobile/src/components/HomeFeed.tsx#L1339) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1341](../../mobile/src/components/HomeFeed.tsx#L1341) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1363](../../mobile/src/components/HomeFeed.tsx#L1363) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1385](../../mobile/src/components/HomeFeed.tsx#L1385) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1387](../../mobile/src/components/HomeFeed.tsx#L1387) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1409](../../mobile/src/components/HomeFeed.tsx#L1409) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1410](../../mobile/src/components/HomeFeed.tsx#L1410) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1453](../../mobile/src/components/HomeFeed.tsx#L1453) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1454](../../mobile/src/components/HomeFeed.tsx#L1454) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1455](../../mobile/src/components/HomeFeed.tsx#L1455) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1456](../../mobile/src/components/HomeFeed.tsx#L1456) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1469](../../mobile/src/components/HomeFeed.tsx#L1469) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1505](../../mobile/src/components/HomeFeed.tsx#L1505) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1505](../../mobile/src/components/HomeFeed.tsx#L1505) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1506](../../mobile/src/components/HomeFeed.tsx#L1506) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1519](../../mobile/src/components/HomeFeed.tsx#L1519) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1521](../../mobile/src/components/HomeFeed.tsx#L1521) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1662](../../mobile/src/components/HomeFeed.tsx#L1662) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1663](../../mobile/src/components/HomeFeed.tsx#L1663) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1672](../../mobile/src/components/HomeFeed.tsx#L1672) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1672](../../mobile/src/components/HomeFeed.tsx#L1672) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1673](../../mobile/src/components/HomeFeed.tsx#L1673) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1683](../../mobile/src/components/HomeFeed.tsx#L1683) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1698](../../mobile/src/components/HomeFeed.tsx#L1698) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1709](../../mobile/src/components/HomeFeed.tsx#L1709) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1710](../../mobile/src/components/HomeFeed.tsx#L1710) |
|  | (onPress) | [المصطلح](term.md) | [components/HomeFeed.tsx:1715](../../mobile/src/components/HomeFeed.tsx#L1715) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1728](../../mobile/src/components/HomeFeed.tsx#L1728) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1730](../../mobile/src/components/HomeFeed.tsx#L1730) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1745](../../mobile/src/components/HomeFeed.tsx#L1745) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1746](../../mobile/src/components/HomeFeed.tsx#L1746) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1900](../../mobile/src/components/HomeFeed.tsx#L1900) |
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
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:247](../../mobile/src/components/RahmanScene.tsx#L247) |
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
