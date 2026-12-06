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
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:287](../../mobile/src/components/HomeFeed.tsx#L287) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:290](../../mobile/src/components/HomeFeed.tsx#L290) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:303](../../mobile/src/components/HomeFeed.tsx#L303) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:343](../../mobile/src/components/HomeFeed.tsx#L343) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:344](../../mobile/src/components/HomeFeed.tsx#L344) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:344](../../mobile/src/components/HomeFeed.tsx#L344) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:460](../../mobile/src/components/HomeFeed.tsx#L460) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:466](../../mobile/src/components/HomeFeed.tsx#L466) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:503](../../mobile/src/components/HomeFeed.tsx#L503) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:505](../../mobile/src/components/HomeFeed.tsx#L505) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:522](../../mobile/src/components/HomeFeed.tsx#L522) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:524](../../mobile/src/components/HomeFeed.tsx#L524) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:551](../../mobile/src/components/HomeFeed.tsx#L551) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:555](../../mobile/src/components/HomeFeed.tsx#L555) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:584](../../mobile/src/components/HomeFeed.tsx#L584) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:586](../../mobile/src/components/HomeFeed.tsx#L586) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:601](../../mobile/src/components/HomeFeed.tsx#L601) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:603](../../mobile/src/components/HomeFeed.tsx#L603) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:617](../../mobile/src/components/HomeFeed.tsx#L617) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:619](../../mobile/src/components/HomeFeed.tsx#L619) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:623](../../mobile/src/components/HomeFeed.tsx#L623) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:642](../../mobile/src/components/HomeFeed.tsx#L642) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:644](../../mobile/src/components/HomeFeed.tsx#L644) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:662](../../mobile/src/components/HomeFeed.tsx#L662) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:664](../../mobile/src/components/HomeFeed.tsx#L664) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:684](../../mobile/src/components/HomeFeed.tsx#L684) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:689](../../mobile/src/components/HomeFeed.tsx#L689) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:719](../../mobile/src/components/HomeFeed.tsx#L719) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:733](../../mobile/src/components/HomeFeed.tsx#L733) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:734](../../mobile/src/components/HomeFeed.tsx#L734) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:734](../../mobile/src/components/HomeFeed.tsx#L734) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:735](../../mobile/src/components/HomeFeed.tsx#L735) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:736](../../mobile/src/components/HomeFeed.tsx#L736) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:737](../../mobile/src/components/HomeFeed.tsx#L737) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:760](../../mobile/src/components/HomeFeed.tsx#L760) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:762](../../mobile/src/components/HomeFeed.tsx#L762) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:779](../../mobile/src/components/HomeFeed.tsx#L779) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:783](../../mobile/src/components/HomeFeed.tsx#L783) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:793](../../mobile/src/components/HomeFeed.tsx#L793) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:811](../../mobile/src/components/HomeFeed.tsx#L811) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:812](../../mobile/src/components/HomeFeed.tsx#L812) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:820](../../mobile/src/components/HomeFeed.tsx#L820) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:838](../../mobile/src/components/HomeFeed.tsx#L838) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:840](../../mobile/src/components/HomeFeed.tsx#L840) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:858](../../mobile/src/components/HomeFeed.tsx#L858) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:860](../../mobile/src/components/HomeFeed.tsx#L860) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:876](../../mobile/src/components/HomeFeed.tsx#L876) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:878](../../mobile/src/components/HomeFeed.tsx#L878) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:893](../../mobile/src/components/HomeFeed.tsx#L893) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:894](../../mobile/src/components/HomeFeed.tsx#L894) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:907](../../mobile/src/components/HomeFeed.tsx#L907) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:908](../../mobile/src/components/HomeFeed.tsx#L908) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:926](../../mobile/src/components/HomeFeed.tsx#L926) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:952](../../mobile/src/components/HomeFeed.tsx#L952) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:958](../../mobile/src/components/HomeFeed.tsx#L958) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:959](../../mobile/src/components/HomeFeed.tsx#L959) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:985](../../mobile/src/components/HomeFeed.tsx#L985) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:987](../../mobile/src/components/HomeFeed.tsx#L987) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1006](../../mobile/src/components/HomeFeed.tsx#L1006) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1009](../../mobile/src/components/HomeFeed.tsx#L1009) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1020](../../mobile/src/components/HomeFeed.tsx#L1020) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1022](../../mobile/src/components/HomeFeed.tsx#L1022) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1038](../../mobile/src/components/HomeFeed.tsx#L1038) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1041](../../mobile/src/components/HomeFeed.tsx#L1041) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1042](../../mobile/src/components/HomeFeed.tsx#L1042) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1092](../../mobile/src/components/HomeFeed.tsx#L1092) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1095](../../mobile/src/components/HomeFeed.tsx#L1095) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1108](../../mobile/src/components/HomeFeed.tsx#L1108) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1110](../../mobile/src/components/HomeFeed.tsx#L1110) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1115](../../mobile/src/components/HomeFeed.tsx#L1115) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1118](../../mobile/src/components/HomeFeed.tsx#L1118) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1128](../../mobile/src/components/HomeFeed.tsx#L1128) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1130](../../mobile/src/components/HomeFeed.tsx#L1130) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1164](../../mobile/src/components/HomeFeed.tsx#L1164) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1166](../../mobile/src/components/HomeFeed.tsx#L1166) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1179](../../mobile/src/components/HomeFeed.tsx#L1179) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1181](../../mobile/src/components/HomeFeed.tsx#L1181) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1199](../../mobile/src/components/HomeFeed.tsx#L1199) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1202](../../mobile/src/components/HomeFeed.tsx#L1202) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1218](../../mobile/src/components/HomeFeed.tsx#L1218) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1221](../../mobile/src/components/HomeFeed.tsx#L1221) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1246](../../mobile/src/components/HomeFeed.tsx#L1246) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1248](../../mobile/src/components/HomeFeed.tsx#L1248) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1250](../../mobile/src/components/HomeFeed.tsx#L1250) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1280](../../mobile/src/components/HomeFeed.tsx#L1280) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1280](../../mobile/src/components/HomeFeed.tsx#L1280) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1282](../../mobile/src/components/HomeFeed.tsx#L1282) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1321](../../mobile/src/components/HomeFeed.tsx#L1321) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1323](../../mobile/src/components/HomeFeed.tsx#L1323) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1343](../../mobile/src/components/HomeFeed.tsx#L1343) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1345](../../mobile/src/components/HomeFeed.tsx#L1345) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1366](../../mobile/src/components/HomeFeed.tsx#L1366) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1368](../../mobile/src/components/HomeFeed.tsx#L1368) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1405](../../mobile/src/components/HomeFeed.tsx#L1405) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1406](../../mobile/src/components/HomeFeed.tsx#L1406) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1407](../../mobile/src/components/HomeFeed.tsx#L1407) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1408](../../mobile/src/components/HomeFeed.tsx#L1408) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1420](../../mobile/src/components/HomeFeed.tsx#L1420) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1453](../../mobile/src/components/HomeFeed.tsx#L1453) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1454](../../mobile/src/components/HomeFeed.tsx#L1454) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1468](../../mobile/src/components/HomeFeed.tsx#L1468) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1469](../../mobile/src/components/HomeFeed.tsx#L1469) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1724](../../mobile/src/components/HomeFeed.tsx#L1724) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:25](../../mobile/src/components/NasabTree.tsx#L25) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:150](../../mobile/src/components/PersonView.tsx#L150) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:255](../../mobile/src/components/PersonView.tsx#L255) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:272](../../mobile/src/components/PersonView.tsx#L272) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:291](../../mobile/src/components/PersonView.tsx#L291) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:324](../../mobile/src/components/PersonView.tsx#L324) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:335](../../mobile/src/components/PersonView.tsx#L335) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:337](../../mobile/src/components/PersonView.tsx#L337) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [components/PersonView.tsx:346](../../mobile/src/components/PersonView.tsx#L346) |
|  | النسب | [النسب](nasab.md) | [components/PersonView.tsx:347](../../mobile/src/components/PersonView.tsx#L347) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [components/PersonView.tsx:348](../../mobile/src/components/PersonView.tsx#L348) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:392](../../mobile/src/components/PersonView.tsx#L392) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:128](../../mobile/src/components/QuizCompare.tsx#L128) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:190](../../mobile/src/components/QuizLook.tsx#L190) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:221](../../mobile/src/components/QuizTree.tsx#L221) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:174](../../mobile/src/components/RahmanScene.tsx#L174) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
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
