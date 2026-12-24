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
- [زمن الفتح](startup.md)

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
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:262](../../mobile/src/components/DarkSea.tsx#L262) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:263](../../mobile/src/components/DarkSea.tsx#L263) |
| `DrawnActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DrawnScene.tsx:210](../../mobile/src/components/DrawnScene.tsx#L210) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:102](../../mobile/src/components/EventPlaces.tsx#L102) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:115](../../mobile/src/components/EventPlaces.tsx#L115) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:125](../../mobile/src/components/EventPlaces.tsx#L125) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:60](../../mobile/src/components/FortyHadith.tsx#L60) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:64](../../mobile/src/components/FortyHadith.tsx#L64) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:327](../../mobile/src/components/HomeFeed.tsx#L327) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:330](../../mobile/src/components/HomeFeed.tsx#L330) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:342](../../mobile/src/components/HomeFeed.tsx#L342) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:382](../../mobile/src/components/HomeFeed.tsx#L382) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:383](../../mobile/src/components/HomeFeed.tsx#L383) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:383](../../mobile/src/components/HomeFeed.tsx#L383) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:505](../../mobile/src/components/HomeFeed.tsx#L505) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:513](../../mobile/src/components/HomeFeed.tsx#L513) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:515](../../mobile/src/components/HomeFeed.tsx#L515) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:554](../../mobile/src/components/HomeFeed.tsx#L554) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:555](../../mobile/src/components/HomeFeed.tsx#L555) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:569](../../mobile/src/components/HomeFeed.tsx#L569) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:571](../../mobile/src/components/HomeFeed.tsx#L571) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:602](../../mobile/src/components/HomeFeed.tsx#L602) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:603](../../mobile/src/components/HomeFeed.tsx#L603) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:631](../../mobile/src/components/HomeFeed.tsx#L631) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:632](../../mobile/src/components/HomeFeed.tsx#L632) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:646](../../mobile/src/components/HomeFeed.tsx#L646) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:648](../../mobile/src/components/HomeFeed.tsx#L648) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:662](../../mobile/src/components/HomeFeed.tsx#L662) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:664](../../mobile/src/components/HomeFeed.tsx#L664) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:668](../../mobile/src/components/HomeFeed.tsx#L668) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:687](../../mobile/src/components/HomeFeed.tsx#L687) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:689](../../mobile/src/components/HomeFeed.tsx#L689) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:712](../../mobile/src/components/HomeFeed.tsx#L712) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:714](../../mobile/src/components/HomeFeed.tsx#L714) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:734](../../mobile/src/components/HomeFeed.tsx#L734) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:739](../../mobile/src/components/HomeFeed.tsx#L739) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:767](../../mobile/src/components/HomeFeed.tsx#L767) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:781](../../mobile/src/components/HomeFeed.tsx#L781) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:782](../../mobile/src/components/HomeFeed.tsx#L782) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:783](../../mobile/src/components/HomeFeed.tsx#L783) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:784](../../mobile/src/components/HomeFeed.tsx#L784) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:804](../../mobile/src/components/HomeFeed.tsx#L804) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:805](../../mobile/src/components/HomeFeed.tsx#L805) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:827](../../mobile/src/components/HomeFeed.tsx#L827) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:831](../../mobile/src/components/HomeFeed.tsx#L831) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:841](../../mobile/src/components/HomeFeed.tsx#L841) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:859](../../mobile/src/components/HomeFeed.tsx#L859) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:860](../../mobile/src/components/HomeFeed.tsx#L860) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:868](../../mobile/src/components/HomeFeed.tsx#L868) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:886](../../mobile/src/components/HomeFeed.tsx#L886) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:888](../../mobile/src/components/HomeFeed.tsx#L888) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:907](../../mobile/src/components/HomeFeed.tsx#L907) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:909](../../mobile/src/components/HomeFeed.tsx#L909) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:925](../../mobile/src/components/HomeFeed.tsx#L925) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:927](../../mobile/src/components/HomeFeed.tsx#L927) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:944](../../mobile/src/components/HomeFeed.tsx#L944) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:946](../../mobile/src/components/HomeFeed.tsx#L946) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:947](../../mobile/src/components/HomeFeed.tsx#L947) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:957](../../mobile/src/components/HomeFeed.tsx#L957) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:958](../../mobile/src/components/HomeFeed.tsx#L958) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:961](../../mobile/src/components/HomeFeed.tsx#L961) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:964](../../mobile/src/components/HomeFeed.tsx#L964) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:977](../../mobile/src/components/HomeFeed.tsx#L977) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:980](../../mobile/src/components/HomeFeed.tsx#L980) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:992](../../mobile/src/components/HomeFeed.tsx#L992) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:994](../../mobile/src/components/HomeFeed.tsx#L994) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1026](../../mobile/src/components/HomeFeed.tsx#L1026) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1032](../../mobile/src/components/HomeFeed.tsx#L1032) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1033](../../mobile/src/components/HomeFeed.tsx#L1033) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1062](../../mobile/src/components/HomeFeed.tsx#L1062) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1064](../../mobile/src/components/HomeFeed.tsx#L1064) |
| `HadithRoutes` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1085](../../mobile/src/components/HomeFeed.tsx#L1085) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1118](../../mobile/src/components/HomeFeed.tsx#L1118) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1121](../../mobile/src/components/HomeFeed.tsx#L1121) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1153](../../mobile/src/components/HomeFeed.tsx#L1153) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1155](../../mobile/src/components/HomeFeed.tsx#L1155) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1180](../../mobile/src/components/HomeFeed.tsx#L1180) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1183](../../mobile/src/components/HomeFeed.tsx#L1183) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1184](../../mobile/src/components/HomeFeed.tsx#L1184) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1233](../../mobile/src/components/HomeFeed.tsx#L1233) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1236](../../mobile/src/components/HomeFeed.tsx#L1236) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1249](../../mobile/src/components/HomeFeed.tsx#L1249) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1251](../../mobile/src/components/HomeFeed.tsx#L1251) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1256](../../mobile/src/components/HomeFeed.tsx#L1256) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1258](../../mobile/src/components/HomeFeed.tsx#L1258) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1263](../../mobile/src/components/HomeFeed.tsx#L1263) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1266](../../mobile/src/components/HomeFeed.tsx#L1266) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1277](../../mobile/src/components/HomeFeed.tsx#L1277) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1278](../../mobile/src/components/HomeFeed.tsx#L1278) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1309](../../mobile/src/components/HomeFeed.tsx#L1309) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1311](../../mobile/src/components/HomeFeed.tsx#L1311) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1324](../../mobile/src/components/HomeFeed.tsx#L1324) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1326](../../mobile/src/components/HomeFeed.tsx#L1326) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1343](../../mobile/src/components/HomeFeed.tsx#L1343) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1346](../../mobile/src/components/HomeFeed.tsx#L1346) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1362](../../mobile/src/components/HomeFeed.tsx#L1362) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1390](../../mobile/src/components/HomeFeed.tsx#L1390) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1392](../../mobile/src/components/HomeFeed.tsx#L1392) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1413](../../mobile/src/components/HomeFeed.tsx#L1413) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1413](../../mobile/src/components/HomeFeed.tsx#L1413) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1415](../../mobile/src/components/HomeFeed.tsx#L1415) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1438](../../mobile/src/components/HomeFeed.tsx#L1438) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1440](../../mobile/src/components/HomeFeed.tsx#L1440) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1461](../../mobile/src/components/HomeFeed.tsx#L1461) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1463](../../mobile/src/components/HomeFeed.tsx#L1463) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1485](../../mobile/src/components/HomeFeed.tsx#L1485) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1486](../../mobile/src/components/HomeFeed.tsx#L1486) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1529](../../mobile/src/components/HomeFeed.tsx#L1529) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1530](../../mobile/src/components/HomeFeed.tsx#L1530) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1531](../../mobile/src/components/HomeFeed.tsx#L1531) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1532](../../mobile/src/components/HomeFeed.tsx#L1532) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1545](../../mobile/src/components/HomeFeed.tsx#L1545) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1582](../../mobile/src/components/HomeFeed.tsx#L1582) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1582](../../mobile/src/components/HomeFeed.tsx#L1582) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1583](../../mobile/src/components/HomeFeed.tsx#L1583) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1598](../../mobile/src/components/HomeFeed.tsx#L1598) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1600](../../mobile/src/components/HomeFeed.tsx#L1600) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1743](../../mobile/src/components/HomeFeed.tsx#L1743) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1744](../../mobile/src/components/HomeFeed.tsx#L1744) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1753](../../mobile/src/components/HomeFeed.tsx#L1753) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1753](../../mobile/src/components/HomeFeed.tsx#L1753) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1754](../../mobile/src/components/HomeFeed.tsx#L1754) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1764](../../mobile/src/components/HomeFeed.tsx#L1764) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1779](../../mobile/src/components/HomeFeed.tsx#L1779) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1789](../../mobile/src/components/HomeFeed.tsx#L1789) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1791](../../mobile/src/components/HomeFeed.tsx#L1791) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1806](../../mobile/src/components/HomeFeed.tsx#L1806) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1808](../../mobile/src/components/HomeFeed.tsx#L1808) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1823](../../mobile/src/components/HomeFeed.tsx#L1823) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1824](../../mobile/src/components/HomeFeed.tsx#L1824) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1996](../../mobile/src/components/HomeFeed.tsx#L1996) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:39](../../mobile/src/components/NasabTree.tsx#L39) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:167](../../mobile/src/components/PersonView.tsx#L167) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:279](../../mobile/src/components/PersonView.tsx#L279) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:309](../../mobile/src/components/PersonView.tsx#L309) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:346](../../mobile/src/components/PersonView.tsx#L346) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:347](../../mobile/src/components/PersonView.tsx#L347) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:348](../../mobile/src/components/PersonView.tsx#L348) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:388](../../mobile/src/components/PersonView.tsx#L388) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:396](../../mobile/src/components/PersonView.tsx#L396) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:398](../../mobile/src/components/PersonView.tsx#L398) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:406](../../mobile/src/components/PersonView.tsx#L406) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:193](../../mobile/src/components/QuizLook.tsx#L193) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:220](../../mobile/src/components/QuizTree.tsx#L220) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:255](../../mobile/src/components/RahmanScene.tsx#L255) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:63](../../mobile/src/components/Sahih.tsx#L63) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:63](../../mobile/src/components/Sahih.tsx#L63) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:46](../../mobile/src/components/StoryView.tsx#L46) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:93](../../mobile/src/components/StoryView.tsx#L93) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:104](../../mobile/src/components/StoryView.tsx#L104) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:35](../../mobile/src/components/TermSheet.tsx#L35) |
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
