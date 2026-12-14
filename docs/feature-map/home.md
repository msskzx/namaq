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
| `HomeScreen` | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:63](../../mobile/src/app/(tabs)/(home)/index.tsx#L63) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:22](../../mobile/src/components/BookShelf.tsx#L22) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:23](../../mobile/src/components/BookShelf.tsx#L23) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:24](../../mobile/src/components/BookShelf.tsx#L24) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:297](../../mobile/src/components/DarkSea.tsx#L297) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:298](../../mobile/src/components/DarkSea.tsx#L298) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:95](../../mobile/src/components/EventPlaces.tsx#L95) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:109](../../mobile/src/components/EventPlaces.tsx#L109) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:119](../../mobile/src/components/EventPlaces.tsx#L119) |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:121](../../mobile/src/components/FortyHadith.tsx#L121) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:299](../../mobile/src/components/HomeFeed.tsx#L299) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:302](../../mobile/src/components/HomeFeed.tsx#L302) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:315](../../mobile/src/components/HomeFeed.tsx#L315) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:356](../../mobile/src/components/HomeFeed.tsx#L356) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:357](../../mobile/src/components/HomeFeed.tsx#L357) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:357](../../mobile/src/components/HomeFeed.tsx#L357) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:474](../../mobile/src/components/HomeFeed.tsx#L474) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:479](../../mobile/src/components/HomeFeed.tsx#L479) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:480](../../mobile/src/components/HomeFeed.tsx#L480) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:518](../../mobile/src/components/HomeFeed.tsx#L518) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:519](../../mobile/src/components/HomeFeed.tsx#L519) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:535](../../mobile/src/components/HomeFeed.tsx#L535) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:537](../../mobile/src/components/HomeFeed.tsx#L537) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:567](../../mobile/src/components/HomeFeed.tsx#L567) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:568](../../mobile/src/components/HomeFeed.tsx#L568) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:598](../../mobile/src/components/HomeFeed.tsx#L598) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:612](../../mobile/src/components/HomeFeed.tsx#L612) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:614](../../mobile/src/components/HomeFeed.tsx#L614) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:628](../../mobile/src/components/HomeFeed.tsx#L628) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:630](../../mobile/src/components/HomeFeed.tsx#L630) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:634](../../mobile/src/components/HomeFeed.tsx#L634) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:653](../../mobile/src/components/HomeFeed.tsx#L653) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:655](../../mobile/src/components/HomeFeed.tsx#L655) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:673](../../mobile/src/components/HomeFeed.tsx#L673) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:675](../../mobile/src/components/HomeFeed.tsx#L675) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:695](../../mobile/src/components/HomeFeed.tsx#L695) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:700](../../mobile/src/components/HomeFeed.tsx#L700) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:724](../../mobile/src/components/HomeFeed.tsx#L724) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:738](../../mobile/src/components/HomeFeed.tsx#L738) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:739](../../mobile/src/components/HomeFeed.tsx#L739) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:740](../../mobile/src/components/HomeFeed.tsx#L740) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:741](../../mobile/src/components/HomeFeed.tsx#L741) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:761](../../mobile/src/components/HomeFeed.tsx#L761) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:762](../../mobile/src/components/HomeFeed.tsx#L762) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:778](../../mobile/src/components/HomeFeed.tsx#L778) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:782](../../mobile/src/components/HomeFeed.tsx#L782) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:792](../../mobile/src/components/HomeFeed.tsx#L792) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:810](../../mobile/src/components/HomeFeed.tsx#L810) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:811](../../mobile/src/components/HomeFeed.tsx#L811) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:819](../../mobile/src/components/HomeFeed.tsx#L819) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:837](../../mobile/src/components/HomeFeed.tsx#L837) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:839](../../mobile/src/components/HomeFeed.tsx#L839) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:857](../../mobile/src/components/HomeFeed.tsx#L857) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:859](../../mobile/src/components/HomeFeed.tsx#L859) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:875](../../mobile/src/components/HomeFeed.tsx#L875) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:877](../../mobile/src/components/HomeFeed.tsx#L877) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:892](../../mobile/src/components/HomeFeed.tsx#L892) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:893](../../mobile/src/components/HomeFeed.tsx#L893) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:906](../../mobile/src/components/HomeFeed.tsx#L906) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:907](../../mobile/src/components/HomeFeed.tsx#L907) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:927](../../mobile/src/components/HomeFeed.tsx#L927) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:939](../../mobile/src/components/HomeFeed.tsx#L939) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:941](../../mobile/src/components/HomeFeed.tsx#L941) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:967](../../mobile/src/components/HomeFeed.tsx#L967) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:973](../../mobile/src/components/HomeFeed.tsx#L973) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:974](../../mobile/src/components/HomeFeed.tsx#L974) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1000](../../mobile/src/components/HomeFeed.tsx#L1000) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1002](../../mobile/src/components/HomeFeed.tsx#L1002) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1021](../../mobile/src/components/HomeFeed.tsx#L1021) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1024](../../mobile/src/components/HomeFeed.tsx#L1024) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1044](../../mobile/src/components/HomeFeed.tsx#L1044) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1046](../../mobile/src/components/HomeFeed.tsx#L1046) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1062](../../mobile/src/components/HomeFeed.tsx#L1062) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1065](../../mobile/src/components/HomeFeed.tsx#L1065) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1066](../../mobile/src/components/HomeFeed.tsx#L1066) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1116](../../mobile/src/components/HomeFeed.tsx#L1116) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1119](../../mobile/src/components/HomeFeed.tsx#L1119) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1132](../../mobile/src/components/HomeFeed.tsx#L1132) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1134](../../mobile/src/components/HomeFeed.tsx#L1134) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1139](../../mobile/src/components/HomeFeed.tsx#L1139) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1142](../../mobile/src/components/HomeFeed.tsx#L1142) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1153](../../mobile/src/components/HomeFeed.tsx#L1153) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1154](../../mobile/src/components/HomeFeed.tsx#L1154) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1187](../../mobile/src/components/HomeFeed.tsx#L1187) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1189](../../mobile/src/components/HomeFeed.tsx#L1189) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1202](../../mobile/src/components/HomeFeed.tsx#L1202) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1204](../../mobile/src/components/HomeFeed.tsx#L1204) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1222](../../mobile/src/components/HomeFeed.tsx#L1222) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1225](../../mobile/src/components/HomeFeed.tsx#L1225) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1241](../../mobile/src/components/HomeFeed.tsx#L1241) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1244](../../mobile/src/components/HomeFeed.tsx#L1244) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1269](../../mobile/src/components/HomeFeed.tsx#L1269) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1271](../../mobile/src/components/HomeFeed.tsx#L1271) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1273](../../mobile/src/components/HomeFeed.tsx#L1273) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1295](../../mobile/src/components/HomeFeed.tsx#L1295) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1295](../../mobile/src/components/HomeFeed.tsx#L1295) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1297](../../mobile/src/components/HomeFeed.tsx#L1297) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1317](../../mobile/src/components/HomeFeed.tsx#L1317) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1319](../../mobile/src/components/HomeFeed.tsx#L1319) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1339](../../mobile/src/components/HomeFeed.tsx#L1339) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1341](../../mobile/src/components/HomeFeed.tsx#L1341) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1363](../../mobile/src/components/HomeFeed.tsx#L1363) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1364](../../mobile/src/components/HomeFeed.tsx#L1364) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1400](../../mobile/src/components/HomeFeed.tsx#L1400) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1401](../../mobile/src/components/HomeFeed.tsx#L1401) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1402](../../mobile/src/components/HomeFeed.tsx#L1402) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1403](../../mobile/src/components/HomeFeed.tsx#L1403) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1416](../../mobile/src/components/HomeFeed.tsx#L1416) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1452](../../mobile/src/components/HomeFeed.tsx#L1452) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1453](../../mobile/src/components/HomeFeed.tsx#L1453) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1467](../../mobile/src/components/HomeFeed.tsx#L1467) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1468](../../mobile/src/components/HomeFeed.tsx#L1468) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1608](../../mobile/src/components/HomeFeed.tsx#L1608) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1609](../../mobile/src/components/HomeFeed.tsx#L1609) |
| `SavedMukhtarPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1618](../../mobile/src/components/HomeFeed.tsx#L1618) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1619](../../mobile/src/components/HomeFeed.tsx#L1619) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1629](../../mobile/src/components/HomeFeed.tsx#L1629) |
| `SavedMufradatPost` | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1644](../../mobile/src/components/HomeFeed.tsx#L1644) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1655](../../mobile/src/components/HomeFeed.tsx#L1655) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1656](../../mobile/src/components/HomeFeed.tsx#L1656) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1672](../../mobile/src/components/HomeFeed.tsx#L1672) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1674](../../mobile/src/components/HomeFeed.tsx#L1674) |
| `SavedParagraphPost` | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1690](../../mobile/src/components/HomeFeed.tsx#L1690) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1838](../../mobile/src/components/HomeFeed.tsx#L1838) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:88](../../mobile/src/components/LifeTimeline.tsx#L88) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:88](../../mobile/src/components/LifeTimeline.tsx#L88) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:127](../../mobile/src/components/LifeTimeline.tsx#L127) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:127](../../mobile/src/components/LifeTimeline.tsx#L127) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:151](../../mobile/src/components/PersonView.tsx#L151) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:255](../../mobile/src/components/PersonView.tsx#L255) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:273](../../mobile/src/components/PersonView.tsx#L273) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:292](../../mobile/src/components/PersonView.tsx#L292) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:326](../../mobile/src/components/PersonView.tsx#L326) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:337](../../mobile/src/components/PersonView.tsx#L337) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:339](../../mobile/src/components/PersonView.tsx#L339) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [components/PersonView.tsx:348](../../mobile/src/components/PersonView.tsx#L348) |
|  | النسب | [النسب](nasab.md) | [components/PersonView.tsx:349](../../mobile/src/components/PersonView.tsx#L349) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [components/PersonView.tsx:350](../../mobile/src/components/PersonView.tsx#L350) |
|  | افتح ترجمته | [نص الترجمة](tarjama.md) | [components/PersonView.tsx:390](../../mobile/src/components/PersonView.tsx#L390) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:400](../../mobile/src/components/PersonView.tsx#L400) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:142](../../mobile/src/components/QuizCompare.tsx#L142) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:192](../../mobile/src/components/QuizLook.tsx#L192) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:224](../../mobile/src/components/QuizTree.tsx#L224) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:178](../../mobile/src/components/RahmanScene.tsx#L178) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `SettingsSheet` | عن نمق | [عن نمق](about.md) | [components/SettingsSheet.tsx:27](../../mobile/src/components/SettingsSheet.tsx#L27) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/SettingsSheet.tsx:28](../../mobile/src/components/SettingsSheet.tsx#L28) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/SettingsSheet.tsx:29](../../mobile/src/components/SettingsSheet.tsx#L29) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:73](../../mobile/src/components/StoryView.tsx#L73) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |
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
