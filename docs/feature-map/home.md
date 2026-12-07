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
| `HomeScreen` | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:67](../../mobile/src/app/(tabs)/(home)/index.tsx#L67) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:22](../../mobile/src/components/BookShelf.tsx#L22) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:23](../../mobile/src/components/BookShelf.tsx#L23) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:24](../../mobile/src/components/BookShelf.tsx#L24) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:230](../../mobile/src/components/DarkSea.tsx#L230) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:231](../../mobile/src/components/DarkSea.tsx#L231) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:91](../../mobile/src/components/EventPlaces.tsx#L91) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:105](../../mobile/src/components/EventPlaces.tsx#L105) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:115](../../mobile/src/components/EventPlaces.tsx#L115) |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:116](../../mobile/src/components/FortyHadith.tsx#L116) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:288](../../mobile/src/components/HomeFeed.tsx#L288) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:291](../../mobile/src/components/HomeFeed.tsx#L291) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:304](../../mobile/src/components/HomeFeed.tsx#L304) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:344](../../mobile/src/components/HomeFeed.tsx#L344) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:345](../../mobile/src/components/HomeFeed.tsx#L345) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:345](../../mobile/src/components/HomeFeed.tsx#L345) |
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
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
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
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:664](../../mobile/src/components/HomeFeed.tsx#L664) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:666](../../mobile/src/components/HomeFeed.tsx#L666) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:686](../../mobile/src/components/HomeFeed.tsx#L686) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:691](../../mobile/src/components/HomeFeed.tsx#L691) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:716](../../mobile/src/components/HomeFeed.tsx#L716) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:730](../../mobile/src/components/HomeFeed.tsx#L730) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:731](../../mobile/src/components/HomeFeed.tsx#L731) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:731](../../mobile/src/components/HomeFeed.tsx#L731) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:733](../../mobile/src/components/HomeFeed.tsx#L733) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:734](../../mobile/src/components/HomeFeed.tsx#L734) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:757](../../mobile/src/components/HomeFeed.tsx#L757) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:759](../../mobile/src/components/HomeFeed.tsx#L759) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:776](../../mobile/src/components/HomeFeed.tsx#L776) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:780](../../mobile/src/components/HomeFeed.tsx#L780) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:790](../../mobile/src/components/HomeFeed.tsx#L790) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:808](../../mobile/src/components/HomeFeed.tsx#L808) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:809](../../mobile/src/components/HomeFeed.tsx#L809) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:817](../../mobile/src/components/HomeFeed.tsx#L817) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:835](../../mobile/src/components/HomeFeed.tsx#L835) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:837](../../mobile/src/components/HomeFeed.tsx#L837) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:857](../../mobile/src/components/HomeFeed.tsx#L857) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:873](../../mobile/src/components/HomeFeed.tsx#L873) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:875](../../mobile/src/components/HomeFeed.tsx#L875) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:890](../../mobile/src/components/HomeFeed.tsx#L890) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:891](../../mobile/src/components/HomeFeed.tsx#L891) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:904](../../mobile/src/components/HomeFeed.tsx#L904) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:905](../../mobile/src/components/HomeFeed.tsx#L905) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:921](../../mobile/src/components/HomeFeed.tsx#L921) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:923](../../mobile/src/components/HomeFeed.tsx#L923) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:949](../../mobile/src/components/HomeFeed.tsx#L949) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:955](../../mobile/src/components/HomeFeed.tsx#L955) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:956](../../mobile/src/components/HomeFeed.tsx#L956) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:982](../../mobile/src/components/HomeFeed.tsx#L982) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:984](../../mobile/src/components/HomeFeed.tsx#L984) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1003](../../mobile/src/components/HomeFeed.tsx#L1003) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1006](../../mobile/src/components/HomeFeed.tsx#L1006) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1017](../../mobile/src/components/HomeFeed.tsx#L1017) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1019](../../mobile/src/components/HomeFeed.tsx#L1019) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1035](../../mobile/src/components/HomeFeed.tsx#L1035) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1038](../../mobile/src/components/HomeFeed.tsx#L1038) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1039](../../mobile/src/components/HomeFeed.tsx#L1039) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1089](../../mobile/src/components/HomeFeed.tsx#L1089) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1092](../../mobile/src/components/HomeFeed.tsx#L1092) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1105](../../mobile/src/components/HomeFeed.tsx#L1105) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1107](../../mobile/src/components/HomeFeed.tsx#L1107) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1112](../../mobile/src/components/HomeFeed.tsx#L1112) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1115](../../mobile/src/components/HomeFeed.tsx#L1115) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1125](../../mobile/src/components/HomeFeed.tsx#L1125) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1127](../../mobile/src/components/HomeFeed.tsx#L1127) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1161](../../mobile/src/components/HomeFeed.tsx#L1161) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1163](../../mobile/src/components/HomeFeed.tsx#L1163) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1176](../../mobile/src/components/HomeFeed.tsx#L1176) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1178](../../mobile/src/components/HomeFeed.tsx#L1178) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1196](../../mobile/src/components/HomeFeed.tsx#L1196) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1199](../../mobile/src/components/HomeFeed.tsx#L1199) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1215](../../mobile/src/components/HomeFeed.tsx#L1215) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1218](../../mobile/src/components/HomeFeed.tsx#L1218) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1243](../../mobile/src/components/HomeFeed.tsx#L1243) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1245](../../mobile/src/components/HomeFeed.tsx#L1245) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1247](../../mobile/src/components/HomeFeed.tsx#L1247) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1277](../../mobile/src/components/HomeFeed.tsx#L1277) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1277](../../mobile/src/components/HomeFeed.tsx#L1277) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1279](../../mobile/src/components/HomeFeed.tsx#L1279) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1318](../../mobile/src/components/HomeFeed.tsx#L1318) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1320](../../mobile/src/components/HomeFeed.tsx#L1320) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1340](../../mobile/src/components/HomeFeed.tsx#L1340) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1342](../../mobile/src/components/HomeFeed.tsx#L1342) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1363](../../mobile/src/components/HomeFeed.tsx#L1363) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1402](../../mobile/src/components/HomeFeed.tsx#L1402) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1403](../../mobile/src/components/HomeFeed.tsx#L1403) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1405](../../mobile/src/components/HomeFeed.tsx#L1405) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1417](../../mobile/src/components/HomeFeed.tsx#L1417) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1450](../../mobile/src/components/HomeFeed.tsx#L1450) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1451](../../mobile/src/components/HomeFeed.tsx#L1451) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1465](../../mobile/src/components/HomeFeed.tsx#L1465) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1466](../../mobile/src/components/HomeFeed.tsx#L1466) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1721](../../mobile/src/components/HomeFeed.tsx#L1721) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:26](../../mobile/src/components/NasabTree.tsx#L26) |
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
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:191](../../mobile/src/components/QuizLook.tsx#L191) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:221](../../mobile/src/components/QuizTree.tsx#L221) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:176](../../mobile/src/components/RahmanScene.tsx#L176) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:64](../../mobile/src/components/Sahih.tsx#L64) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:64](../../mobile/src/components/Sahih.tsx#L64) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `SettingsSheet` | عن نمق | [عن نمق](about.md) | [components/SettingsSheet.tsx:27](../../mobile/src/components/SettingsSheet.tsx#L27) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/SettingsSheet.tsx:28](../../mobile/src/components/SettingsSheet.tsx#L28) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/SettingsSheet.tsx:29](../../mobile/src/components/SettingsSheet.tsx#L29) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:68](../../mobile/src/components/StoryView.tsx#L68) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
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
