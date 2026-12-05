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
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:92](../../mobile/src/components/EventPlaces.tsx#L92) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:106](../../mobile/src/components/EventPlaces.tsx#L106) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:116](../../mobile/src/components/EventPlaces.tsx#L116) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:281](../../mobile/src/components/HomeFeed.tsx#L281) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:284](../../mobile/src/components/HomeFeed.tsx#L284) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:297](../../mobile/src/components/HomeFeed.tsx#L297) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:335](../../mobile/src/components/HomeFeed.tsx#L335) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:336](../../mobile/src/components/HomeFeed.tsx#L336) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:336](../../mobile/src/components/HomeFeed.tsx#L336) |
| `ReciteAction` | تسميع | [المصحف](read.md) | [components/HomeFeed.tsx:373](../../mobile/src/components/HomeFeed.tsx#L373) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:455](../../mobile/src/components/HomeFeed.tsx#L455) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:456](../../mobile/src/components/HomeFeed.tsx#L456) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:494](../../mobile/src/components/HomeFeed.tsx#L494) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:513](../../mobile/src/components/HomeFeed.tsx#L513) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:533](../../mobile/src/components/HomeFeed.tsx#L533) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:536](../../mobile/src/components/HomeFeed.tsx#L536) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:553](../../mobile/src/components/HomeFeed.tsx#L553) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:555](../../mobile/src/components/HomeFeed.tsx#L555) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:570](../../mobile/src/components/HomeFeed.tsx#L570) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:572](../../mobile/src/components/HomeFeed.tsx#L572) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:586](../../mobile/src/components/HomeFeed.tsx#L586) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:588](../../mobile/src/components/HomeFeed.tsx#L588) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:611](../../mobile/src/components/HomeFeed.tsx#L611) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:613](../../mobile/src/components/HomeFeed.tsx#L613) |
| `LivesPost` | قارن حياة ‹› و‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:631](../../mobile/src/components/HomeFeed.tsx#L631) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:633](../../mobile/src/components/HomeFeed.tsx#L633) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:649](../../mobile/src/components/HomeFeed.tsx#L649) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:652](../../mobile/src/components/HomeFeed.tsx#L652) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:673](../../mobile/src/components/HomeFeed.tsx#L673) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:687](../../mobile/src/components/HomeFeed.tsx#L687) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:688](../../mobile/src/components/HomeFeed.tsx#L688) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:688](../../mobile/src/components/HomeFeed.tsx#L688) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:689](../../mobile/src/components/HomeFeed.tsx#L689) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:690](../../mobile/src/components/HomeFeed.tsx#L690) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:691](../../mobile/src/components/HomeFeed.tsx#L691) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:714](../../mobile/src/components/HomeFeed.tsx#L714) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:716](../../mobile/src/components/HomeFeed.tsx#L716) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:733](../../mobile/src/components/HomeFeed.tsx#L733) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:737](../../mobile/src/components/HomeFeed.tsx#L737) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:747](../../mobile/src/components/HomeFeed.tsx#L747) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:766](../../mobile/src/components/HomeFeed.tsx#L766) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:767](../../mobile/src/components/HomeFeed.tsx#L767) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:776](../../mobile/src/components/HomeFeed.tsx#L776) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:794](../../mobile/src/components/HomeFeed.tsx#L794) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:796](../../mobile/src/components/HomeFeed.tsx#L796) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:814](../../mobile/src/components/HomeFeed.tsx#L814) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:816](../../mobile/src/components/HomeFeed.tsx#L816) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:829](../../mobile/src/components/HomeFeed.tsx#L829) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:831](../../mobile/src/components/HomeFeed.tsx#L831) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:833](../../mobile/src/components/HomeFeed.tsx#L833) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:847](../../mobile/src/components/HomeFeed.tsx#L847) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:848](../../mobile/src/components/HomeFeed.tsx#L848) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:860](../../mobile/src/components/HomeFeed.tsx#L860) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:861](../../mobile/src/components/HomeFeed.tsx#L861) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:877](../../mobile/src/components/HomeFeed.tsx#L877) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:879](../../mobile/src/components/HomeFeed.tsx#L879) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:905](../../mobile/src/components/HomeFeed.tsx#L905) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:911](../../mobile/src/components/HomeFeed.tsx#L911) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:912](../../mobile/src/components/HomeFeed.tsx#L912) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:939](../../mobile/src/components/HomeFeed.tsx#L939) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:941](../../mobile/src/components/HomeFeed.tsx#L941) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:962](../../mobile/src/components/HomeFeed.tsx#L962) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:965](../../mobile/src/components/HomeFeed.tsx#L965) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:976](../../mobile/src/components/HomeFeed.tsx#L976) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:978](../../mobile/src/components/HomeFeed.tsx#L978) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:994](../../mobile/src/components/HomeFeed.tsx#L994) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:997](../../mobile/src/components/HomeFeed.tsx#L997) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:998](../../mobile/src/components/HomeFeed.tsx#L998) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1048](../../mobile/src/components/HomeFeed.tsx#L1048) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1051](../../mobile/src/components/HomeFeed.tsx#L1051) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1064](../../mobile/src/components/HomeFeed.tsx#L1064) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1066](../../mobile/src/components/HomeFeed.tsx#L1066) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1071](../../mobile/src/components/HomeFeed.tsx#L1071) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1074](../../mobile/src/components/HomeFeed.tsx#L1074) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1084](../../mobile/src/components/HomeFeed.tsx#L1084) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1086](../../mobile/src/components/HomeFeed.tsx#L1086) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1120](../../mobile/src/components/HomeFeed.tsx#L1120) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1122](../../mobile/src/components/HomeFeed.tsx#L1122) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1135](../../mobile/src/components/HomeFeed.tsx#L1135) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1137](../../mobile/src/components/HomeFeed.tsx#L1137) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1155](../../mobile/src/components/HomeFeed.tsx#L1155) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1158](../../mobile/src/components/HomeFeed.tsx#L1158) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1171](../../mobile/src/components/HomeFeed.tsx#L1171) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1173](../../mobile/src/components/HomeFeed.tsx#L1173) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1193](../../mobile/src/components/HomeFeed.tsx#L1193) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1195](../../mobile/src/components/HomeFeed.tsx#L1195) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1197](../../mobile/src/components/HomeFeed.tsx#L1197) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1228](../../mobile/src/components/HomeFeed.tsx#L1228) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1228](../../mobile/src/components/HomeFeed.tsx#L1228) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1230](../../mobile/src/components/HomeFeed.tsx#L1230) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1269](../../mobile/src/components/HomeFeed.tsx#L1269) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1271](../../mobile/src/components/HomeFeed.tsx#L1271) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1291](../../mobile/src/components/HomeFeed.tsx#L1291) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1293](../../mobile/src/components/HomeFeed.tsx#L1293) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1313](../../mobile/src/components/HomeFeed.tsx#L1313) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1315](../../mobile/src/components/HomeFeed.tsx#L1315) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1350](../../mobile/src/components/HomeFeed.tsx#L1350) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1351](../../mobile/src/components/HomeFeed.tsx#L1351) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1352](../../mobile/src/components/HomeFeed.tsx#L1352) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1353](../../mobile/src/components/HomeFeed.tsx#L1353) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1394](../../mobile/src/components/HomeFeed.tsx#L1394) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1395](../../mobile/src/components/HomeFeed.tsx#L1395) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1409](../../mobile/src/components/HomeFeed.tsx#L1409) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1410](../../mobile/src/components/HomeFeed.tsx#L1410) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1663](../../mobile/src/components/HomeFeed.tsx#L1663) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:24](../../mobile/src/components/NasabTree.tsx#L24) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:160](../../mobile/src/components/PersonView.tsx#L160) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:254](../../mobile/src/components/PersonView.tsx#L254) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:279](../../mobile/src/components/PersonView.tsx#L279) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:298](../../mobile/src/components/PersonView.tsx#L298) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:331](../../mobile/src/components/PersonView.tsx#L331) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:342](../../mobile/src/components/PersonView.tsx#L342) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:344](../../mobile/src/components/PersonView.tsx#L344) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [components/PersonView.tsx:353](../../mobile/src/components/PersonView.tsx#L353) |
|  | النسب | [النسب](nasab.md) | [components/PersonView.tsx:354](../../mobile/src/components/PersonView.tsx#L354) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [components/PersonView.tsx:355](../../mobile/src/components/PersonView.tsx#L355) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:399](../../mobile/src/components/PersonView.tsx#L399) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:122](../../mobile/src/components/QuizCompare.tsx#L122) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:189](../../mobile/src/components/QuizLook.tsx#L189) |
| `TreeActions` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:181](../../mobile/src/components/QuizTree.tsx#L181) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:175](../../mobile/src/components/RahmanScene.tsx#L175) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:57](../../mobile/src/components/Sahih.tsx#L57) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:57](../../mobile/src/components/Sahih.tsx#L57) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `SettingsSheet` | عن نمق | [عن نمق](about.md) | [components/SettingsSheet.tsx:27](../../mobile/src/components/SettingsSheet.tsx#L27) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/SettingsSheet.tsx:28](../../mobile/src/components/SettingsSheet.tsx#L28) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/SettingsSheet.tsx:29](../../mobile/src/components/SettingsSheet.tsx#L29) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:68](../../mobile/src/components/StoryView.tsx#L68) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الصلات](ties.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:119](../../mobile/src/components/scenes/RahmanPage.tsx#L119) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:89](../../mobile/src/components/stories/StoryParts.tsx#L89) |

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
