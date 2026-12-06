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
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:290](../../mobile/src/components/HomeFeed.tsx#L290) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:293](../../mobile/src/components/HomeFeed.tsx#L293) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:306](../../mobile/src/components/HomeFeed.tsx#L306) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:346](../../mobile/src/components/HomeFeed.tsx#L346) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:347](../../mobile/src/components/HomeFeed.tsx#L347) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:347](../../mobile/src/components/HomeFeed.tsx#L347) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:463](../../mobile/src/components/HomeFeed.tsx#L463) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:469](../../mobile/src/components/HomeFeed.tsx#L469) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:506](../../mobile/src/components/HomeFeed.tsx#L506) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:508](../../mobile/src/components/HomeFeed.tsx#L508) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:527](../../mobile/src/components/HomeFeed.tsx#L527) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:554](../../mobile/src/components/HomeFeed.tsx#L554) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:558](../../mobile/src/components/HomeFeed.tsx#L558) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:587](../../mobile/src/components/HomeFeed.tsx#L587) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:589](../../mobile/src/components/HomeFeed.tsx#L589) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:604](../../mobile/src/components/HomeFeed.tsx#L604) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:606](../../mobile/src/components/HomeFeed.tsx#L606) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:620](../../mobile/src/components/HomeFeed.tsx#L620) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:622](../../mobile/src/components/HomeFeed.tsx#L622) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:626](../../mobile/src/components/HomeFeed.tsx#L626) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:645](../../mobile/src/components/HomeFeed.tsx#L645) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:647](../../mobile/src/components/HomeFeed.tsx#L647) |
| `LivesPost` | قارن حياة ‹› و‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:665](../../mobile/src/components/HomeFeed.tsx#L665) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:667](../../mobile/src/components/HomeFeed.tsx#L667) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:683](../../mobile/src/components/HomeFeed.tsx#L683) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:686](../../mobile/src/components/HomeFeed.tsx#L686) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:707](../../mobile/src/components/HomeFeed.tsx#L707) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:721](../../mobile/src/components/HomeFeed.tsx#L721) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:722](../../mobile/src/components/HomeFeed.tsx#L722) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:722](../../mobile/src/components/HomeFeed.tsx#L722) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:723](../../mobile/src/components/HomeFeed.tsx#L723) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:724](../../mobile/src/components/HomeFeed.tsx#L724) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:725](../../mobile/src/components/HomeFeed.tsx#L725) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:748](../../mobile/src/components/HomeFeed.tsx#L748) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:750](../../mobile/src/components/HomeFeed.tsx#L750) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:767](../../mobile/src/components/HomeFeed.tsx#L767) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:771](../../mobile/src/components/HomeFeed.tsx#L771) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:781](../../mobile/src/components/HomeFeed.tsx#L781) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:799](../../mobile/src/components/HomeFeed.tsx#L799) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:800](../../mobile/src/components/HomeFeed.tsx#L800) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:808](../../mobile/src/components/HomeFeed.tsx#L808) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:826](../../mobile/src/components/HomeFeed.tsx#L826) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:828](../../mobile/src/components/HomeFeed.tsx#L828) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:846](../../mobile/src/components/HomeFeed.tsx#L846) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:848](../../mobile/src/components/HomeFeed.tsx#L848) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:864](../../mobile/src/components/HomeFeed.tsx#L864) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:866](../../mobile/src/components/HomeFeed.tsx#L866) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:881](../../mobile/src/components/HomeFeed.tsx#L881) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:882](../../mobile/src/components/HomeFeed.tsx#L882) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:895](../../mobile/src/components/HomeFeed.tsx#L895) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:896](../../mobile/src/components/HomeFeed.tsx#L896) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:912](../../mobile/src/components/HomeFeed.tsx#L912) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:914](../../mobile/src/components/HomeFeed.tsx#L914) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:940](../../mobile/src/components/HomeFeed.tsx#L940) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:946](../../mobile/src/components/HomeFeed.tsx#L946) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:947](../../mobile/src/components/HomeFeed.tsx#L947) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:973](../../mobile/src/components/HomeFeed.tsx#L973) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:975](../../mobile/src/components/HomeFeed.tsx#L975) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:994](../../mobile/src/components/HomeFeed.tsx#L994) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:997](../../mobile/src/components/HomeFeed.tsx#L997) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1008](../../mobile/src/components/HomeFeed.tsx#L1008) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1010](../../mobile/src/components/HomeFeed.tsx#L1010) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1026](../../mobile/src/components/HomeFeed.tsx#L1026) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1029](../../mobile/src/components/HomeFeed.tsx#L1029) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1030](../../mobile/src/components/HomeFeed.tsx#L1030) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1080](../../mobile/src/components/HomeFeed.tsx#L1080) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1083](../../mobile/src/components/HomeFeed.tsx#L1083) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1096](../../mobile/src/components/HomeFeed.tsx#L1096) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1098](../../mobile/src/components/HomeFeed.tsx#L1098) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1103](../../mobile/src/components/HomeFeed.tsx#L1103) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1106](../../mobile/src/components/HomeFeed.tsx#L1106) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1116](../../mobile/src/components/HomeFeed.tsx#L1116) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1118](../../mobile/src/components/HomeFeed.tsx#L1118) |
| `IsnadPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1151](../../mobile/src/components/HomeFeed.tsx#L1151) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1153](../../mobile/src/components/HomeFeed.tsx#L1153) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1172](../../mobile/src/components/HomeFeed.tsx#L1172) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1174](../../mobile/src/components/HomeFeed.tsx#L1174) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1187](../../mobile/src/components/HomeFeed.tsx#L1187) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1189](../../mobile/src/components/HomeFeed.tsx#L1189) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1207](../../mobile/src/components/HomeFeed.tsx#L1207) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1210](../../mobile/src/components/HomeFeed.tsx#L1210) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1226](../../mobile/src/components/HomeFeed.tsx#L1226) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1228](../../mobile/src/components/HomeFeed.tsx#L1228) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1249](../../mobile/src/components/HomeFeed.tsx#L1249) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1251](../../mobile/src/components/HomeFeed.tsx#L1251) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1253](../../mobile/src/components/HomeFeed.tsx#L1253) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1283](../../mobile/src/components/HomeFeed.tsx#L1283) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1283](../../mobile/src/components/HomeFeed.tsx#L1283) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1285](../../mobile/src/components/HomeFeed.tsx#L1285) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1324](../../mobile/src/components/HomeFeed.tsx#L1324) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1326](../../mobile/src/components/HomeFeed.tsx#L1326) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1346](../../mobile/src/components/HomeFeed.tsx#L1346) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1348](../../mobile/src/components/HomeFeed.tsx#L1348) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1369](../../mobile/src/components/HomeFeed.tsx#L1369) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1371](../../mobile/src/components/HomeFeed.tsx#L1371) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1408](../../mobile/src/components/HomeFeed.tsx#L1408) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1409](../../mobile/src/components/HomeFeed.tsx#L1409) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1410](../../mobile/src/components/HomeFeed.tsx#L1410) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1411](../../mobile/src/components/HomeFeed.tsx#L1411) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1423](../../mobile/src/components/HomeFeed.tsx#L1423) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1456](../../mobile/src/components/HomeFeed.tsx#L1456) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1457](../../mobile/src/components/HomeFeed.tsx#L1457) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1471](../../mobile/src/components/HomeFeed.tsx#L1471) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1472](../../mobile/src/components/HomeFeed.tsx#L1472) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1728](../../mobile/src/components/HomeFeed.tsx#L1728) |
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
