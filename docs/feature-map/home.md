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
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:74](../../mobile/src/app/(tabs)/(home)/index.tsx#L74) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:74](../../mobile/src/app/(tabs)/(home)/index.tsx#L74) |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:132](../../mobile/src/components/BattleView.tsx#L132) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:158](../../mobile/src/components/BattleView.tsx#L158) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:159](../../mobile/src/components/BattleView.tsx#L159) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:40](../../mobile/src/components/BookShelf.tsx#L40) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:283](../../mobile/src/components/DarkSea.tsx#L283) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:284](../../mobile/src/components/DarkSea.tsx#L284) |
| `DrawnActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DrawnScene.tsx:217](../../mobile/src/components/DrawnScene.tsx#L217) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:62](../../mobile/src/components/FortyHadith.tsx#L62) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:66](../../mobile/src/components/FortyHadith.tsx#L66) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:334](../../mobile/src/components/HomeFeed.tsx#L334) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:337](../../mobile/src/components/HomeFeed.tsx#L337) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:350](../../mobile/src/components/HomeFeed.tsx#L350) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:391](../../mobile/src/components/HomeFeed.tsx#L391) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:392](../../mobile/src/components/HomeFeed.tsx#L392) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:392](../../mobile/src/components/HomeFeed.tsx#L392) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:523](../../mobile/src/components/HomeFeed.tsx#L523) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:567](../../mobile/src/components/HomeFeed.tsx#L567) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:582](../../mobile/src/components/HomeFeed.tsx#L582) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:584](../../mobile/src/components/HomeFeed.tsx#L584) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:616](../../mobile/src/components/HomeFeed.tsx#L616) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:617](../../mobile/src/components/HomeFeed.tsx#L617) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:647](../../mobile/src/components/HomeFeed.tsx#L647) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:648](../../mobile/src/components/HomeFeed.tsx#L648) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:663](../../mobile/src/components/HomeFeed.tsx#L663) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:665](../../mobile/src/components/HomeFeed.tsx#L665) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:680](../../mobile/src/components/HomeFeed.tsx#L680) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:682](../../mobile/src/components/HomeFeed.tsx#L682) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:686](../../mobile/src/components/HomeFeed.tsx#L686) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:706](../../mobile/src/components/HomeFeed.tsx#L706) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:708](../../mobile/src/components/HomeFeed.tsx#L708) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:734](../../mobile/src/components/HomeFeed.tsx#L734) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:755](../../mobile/src/components/HomeFeed.tsx#L755) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:760](../../mobile/src/components/HomeFeed.tsx#L760) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:789](../../mobile/src/components/HomeFeed.tsx#L789) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:803](../../mobile/src/components/HomeFeed.tsx#L803) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:804](../../mobile/src/components/HomeFeed.tsx#L804) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:805](../../mobile/src/components/HomeFeed.tsx#L805) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:806](../../mobile/src/components/HomeFeed.tsx#L806) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:827](../../mobile/src/components/HomeFeed.tsx#L827) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:828](../../mobile/src/components/HomeFeed.tsx#L828) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:851](../../mobile/src/components/HomeFeed.tsx#L851) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:865](../../mobile/src/components/HomeFeed.tsx#L865) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:884](../../mobile/src/components/HomeFeed.tsx#L884) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:893](../../mobile/src/components/HomeFeed.tsx#L893) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:912](../../mobile/src/components/HomeFeed.tsx#L912) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:914](../../mobile/src/components/HomeFeed.tsx#L914) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:934](../../mobile/src/components/HomeFeed.tsx#L934) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:936](../../mobile/src/components/HomeFeed.tsx#L936) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:953](../../mobile/src/components/HomeFeed.tsx#L953) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:955](../../mobile/src/components/HomeFeed.tsx#L955) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:972](../../mobile/src/components/HomeFeed.tsx#L972) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:973](../../mobile/src/components/HomeFeed.tsx#L973) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:975](../../mobile/src/components/HomeFeed.tsx#L975) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:976](../../mobile/src/components/HomeFeed.tsx#L976) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:987](../../mobile/src/components/HomeFeed.tsx#L987) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:988](../../mobile/src/components/HomeFeed.tsx#L988) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:991](../../mobile/src/components/HomeFeed.tsx#L991) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:994](../../mobile/src/components/HomeFeed.tsx#L994) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1008](../../mobile/src/components/HomeFeed.tsx#L1008) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1011](../../mobile/src/components/HomeFeed.tsx#L1011) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1038](../../mobile/src/components/HomeFeed.tsx#L1038) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1045](../../mobile/src/components/HomeFeed.tsx#L1045) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1046](../../mobile/src/components/HomeFeed.tsx#L1046) |
| `StoryPost` | افتح قصة ‹› | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1079](../../mobile/src/components/HomeFeed.tsx#L1079) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1081](../../mobile/src/components/HomeFeed.tsx#L1081) |
| `HadithRoutes` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1102](../../mobile/src/components/HomeFeed.tsx#L1102) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1136](../../mobile/src/components/HomeFeed.tsx#L1136) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1139](../../mobile/src/components/HomeFeed.tsx#L1139) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1172](../../mobile/src/components/HomeFeed.tsx#L1172) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1174](../../mobile/src/components/HomeFeed.tsx#L1174) |
| `PrayerPost` | افتح مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1200](../../mobile/src/components/HomeFeed.tsx#L1200) |
|  | مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1203](../../mobile/src/components/HomeFeed.tsx#L1203) |
|  | القبلة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1204](../../mobile/src/components/HomeFeed.tsx#L1204) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1254](../../mobile/src/components/HomeFeed.tsx#L1254) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1257](../../mobile/src/components/HomeFeed.tsx#L1257) |
| `ScenePost` | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1271](../../mobile/src/components/HomeFeed.tsx#L1271) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1273](../../mobile/src/components/HomeFeed.tsx#L1273) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1278](../../mobile/src/components/HomeFeed.tsx#L1278) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1280](../../mobile/src/components/HomeFeed.tsx#L1280) |
|  | افتح مشهد ‹› | [المشهد](scene.md) | [components/HomeFeed.tsx:1285](../../mobile/src/components/HomeFeed.tsx#L1285) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1287](../../mobile/src/components/HomeFeed.tsx#L1287) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1295](../../mobile/src/components/HomeFeed.tsx#L1295) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1298](../../mobile/src/components/HomeFeed.tsx#L1298) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1310](../../mobile/src/components/HomeFeed.tsx#L1310) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1311](../../mobile/src/components/HomeFeed.tsx#L1311) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1343](../../mobile/src/components/HomeFeed.tsx#L1343) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1345](../../mobile/src/components/HomeFeed.tsx#L1345) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1359](../../mobile/src/components/HomeFeed.tsx#L1359) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1361](../../mobile/src/components/HomeFeed.tsx#L1361) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1380](../../mobile/src/components/HomeFeed.tsx#L1380) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1383](../../mobile/src/components/HomeFeed.tsx#L1383) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1400](../../mobile/src/components/HomeFeed.tsx#L1400) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1403](../../mobile/src/components/HomeFeed.tsx#L1403) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1429](../../mobile/src/components/HomeFeed.tsx#L1429) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1431](../../mobile/src/components/HomeFeed.tsx#L1431) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1453](../../mobile/src/components/HomeFeed.tsx#L1453) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1453](../../mobile/src/components/HomeFeed.tsx#L1453) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1455](../../mobile/src/components/HomeFeed.tsx#L1455) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1479](../../mobile/src/components/HomeFeed.tsx#L1479) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1481](../../mobile/src/components/HomeFeed.tsx#L1481) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1503](../../mobile/src/components/HomeFeed.tsx#L1503) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1505](../../mobile/src/components/HomeFeed.tsx#L1505) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1528](../../mobile/src/components/HomeFeed.tsx#L1528) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1529](../../mobile/src/components/HomeFeed.tsx#L1529) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1572](../../mobile/src/components/HomeFeed.tsx#L1572) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1573](../../mobile/src/components/HomeFeed.tsx#L1573) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1574](../../mobile/src/components/HomeFeed.tsx#L1574) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1575](../../mobile/src/components/HomeFeed.tsx#L1575) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1589](../../mobile/src/components/HomeFeed.tsx#L1589) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1627](../../mobile/src/components/HomeFeed.tsx#L1627) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1627](../../mobile/src/components/HomeFeed.tsx#L1627) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1628](../../mobile/src/components/HomeFeed.tsx#L1628) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1644](../../mobile/src/components/HomeFeed.tsx#L1644) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1646](../../mobile/src/components/HomeFeed.tsx#L1646) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1789](../../mobile/src/components/HomeFeed.tsx#L1789) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1790](../../mobile/src/components/HomeFeed.tsx#L1790) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1800](../../mobile/src/components/HomeFeed.tsx#L1800) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1800](../../mobile/src/components/HomeFeed.tsx#L1800) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1801](../../mobile/src/components/HomeFeed.tsx#L1801) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1812](../../mobile/src/components/HomeFeed.tsx#L1812) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1828](../../mobile/src/components/HomeFeed.tsx#L1828) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1839](../../mobile/src/components/HomeFeed.tsx#L1839) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1841](../../mobile/src/components/HomeFeed.tsx#L1841) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1857](../../mobile/src/components/HomeFeed.tsx#L1857) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1859](../../mobile/src/components/HomeFeed.tsx#L1859) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1875](../../mobile/src/components/HomeFeed.tsx#L1875) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1876](../../mobile/src/components/HomeFeed.tsx#L1876) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:2048](../../mobile/src/components/HomeFeed.tsx#L2048) |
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
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:46](../../mobile/src/components/StoryView.tsx#L46) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:93](../../mobile/src/components/StoryView.tsx#L93) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:104](../../mobile/src/components/StoryView.tsx#L104) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:91](../../mobile/src/components/TiesChain.tsx#L91) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:165](../../mobile/src/components/battles/BattleParts.tsx#L165) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:181](../../mobile/src/components/battles/BattleParts.tsx#L181) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:34](../../mobile/src/components/tarajim/PersonCards.tsx#L34) |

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
