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
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:133](../../mobile/src/components/BattleView.tsx#L133) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:159](../../mobile/src/components/BattleView.tsx#L159) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:160](../../mobile/src/components/BattleView.tsx#L160) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:40](../../mobile/src/components/BookShelf.tsx#L40) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:283](../../mobile/src/components/DarkSea.tsx#L283) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:284](../../mobile/src/components/DarkSea.tsx#L284) |
| `DrawnActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DrawnScene.tsx:217](../../mobile/src/components/DrawnScene.tsx#L217) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:63](../../mobile/src/components/FortyHadith.tsx#L63) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:67](../../mobile/src/components/FortyHadith.tsx#L67) |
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
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1039](../../mobile/src/components/HomeFeed.tsx#L1039) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1046](../../mobile/src/components/HomeFeed.tsx#L1046) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1047](../../mobile/src/components/HomeFeed.tsx#L1047) |
| `StoryPost` | افتح قصة ‹› | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1080](../../mobile/src/components/HomeFeed.tsx#L1080) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1082](../../mobile/src/components/HomeFeed.tsx#L1082) |
| `HadithRoutes` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1103](../../mobile/src/components/HomeFeed.tsx#L1103) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1137](../../mobile/src/components/HomeFeed.tsx#L1137) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1140](../../mobile/src/components/HomeFeed.tsx#L1140) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1173](../../mobile/src/components/HomeFeed.tsx#L1173) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1175](../../mobile/src/components/HomeFeed.tsx#L1175) |
| `PrayerPost` | افتح مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1201](../../mobile/src/components/HomeFeed.tsx#L1201) |
|  | مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1204](../../mobile/src/components/HomeFeed.tsx#L1204) |
|  | القبلة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1205](../../mobile/src/components/HomeFeed.tsx#L1205) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1255](../../mobile/src/components/HomeFeed.tsx#L1255) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1258](../../mobile/src/components/HomeFeed.tsx#L1258) |
| `ScenePost` | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1272](../../mobile/src/components/HomeFeed.tsx#L1272) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1274](../../mobile/src/components/HomeFeed.tsx#L1274) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1279](../../mobile/src/components/HomeFeed.tsx#L1279) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1281](../../mobile/src/components/HomeFeed.tsx#L1281) |
|  | افتح مشهد ‹› | [المشهد](scene.md) | [components/HomeFeed.tsx:1286](../../mobile/src/components/HomeFeed.tsx#L1286) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1288](../../mobile/src/components/HomeFeed.tsx#L1288) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1296](../../mobile/src/components/HomeFeed.tsx#L1296) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1299](../../mobile/src/components/HomeFeed.tsx#L1299) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1311](../../mobile/src/components/HomeFeed.tsx#L1311) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1312](../../mobile/src/components/HomeFeed.tsx#L1312) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1344](../../mobile/src/components/HomeFeed.tsx#L1344) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1346](../../mobile/src/components/HomeFeed.tsx#L1346) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1360](../../mobile/src/components/HomeFeed.tsx#L1360) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1362](../../mobile/src/components/HomeFeed.tsx#L1362) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1381](../../mobile/src/components/HomeFeed.tsx#L1381) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1384](../../mobile/src/components/HomeFeed.tsx#L1384) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1401](../../mobile/src/components/HomeFeed.tsx#L1401) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1430](../../mobile/src/components/HomeFeed.tsx#L1430) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1432](../../mobile/src/components/HomeFeed.tsx#L1432) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1454](../../mobile/src/components/HomeFeed.tsx#L1454) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1454](../../mobile/src/components/HomeFeed.tsx#L1454) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1456](../../mobile/src/components/HomeFeed.tsx#L1456) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1480](../../mobile/src/components/HomeFeed.tsx#L1480) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1482](../../mobile/src/components/HomeFeed.tsx#L1482) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1504](../../mobile/src/components/HomeFeed.tsx#L1504) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1506](../../mobile/src/components/HomeFeed.tsx#L1506) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1529](../../mobile/src/components/HomeFeed.tsx#L1529) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1530](../../mobile/src/components/HomeFeed.tsx#L1530) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1573](../../mobile/src/components/HomeFeed.tsx#L1573) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1574](../../mobile/src/components/HomeFeed.tsx#L1574) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1575](../../mobile/src/components/HomeFeed.tsx#L1575) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1576](../../mobile/src/components/HomeFeed.tsx#L1576) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1590](../../mobile/src/components/HomeFeed.tsx#L1590) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1628](../../mobile/src/components/HomeFeed.tsx#L1628) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1628](../../mobile/src/components/HomeFeed.tsx#L1628) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1629](../../mobile/src/components/HomeFeed.tsx#L1629) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1645](../../mobile/src/components/HomeFeed.tsx#L1645) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1647](../../mobile/src/components/HomeFeed.tsx#L1647) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1790](../../mobile/src/components/HomeFeed.tsx#L1790) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1791](../../mobile/src/components/HomeFeed.tsx#L1791) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1801](../../mobile/src/components/HomeFeed.tsx#L1801) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1801](../../mobile/src/components/HomeFeed.tsx#L1801) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1802](../../mobile/src/components/HomeFeed.tsx#L1802) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1813](../../mobile/src/components/HomeFeed.tsx#L1813) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1829](../../mobile/src/components/HomeFeed.tsx#L1829) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1840](../../mobile/src/components/HomeFeed.tsx#L1840) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1842](../../mobile/src/components/HomeFeed.tsx#L1842) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1858](../../mobile/src/components/HomeFeed.tsx#L1858) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1860](../../mobile/src/components/HomeFeed.tsx#L1860) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1876](../../mobile/src/components/HomeFeed.tsx#L1876) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1877](../../mobile/src/components/HomeFeed.tsx#L1877) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:2049](../../mobile/src/components/HomeFeed.tsx#L2049) |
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
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:178](../../mobile/src/components/PersonView.tsx#L178) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:292](../../mobile/src/components/PersonView.tsx#L292) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:322](../../mobile/src/components/PersonView.tsx#L322) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:361](../../mobile/src/components/PersonView.tsx#L361) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:362](../../mobile/src/components/PersonView.tsx#L362) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:363](../../mobile/src/components/PersonView.tsx#L363) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:403](../../mobile/src/components/PersonView.tsx#L403) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:418](../../mobile/src/components/PersonView.tsx#L418) |
| `Places` | (open) | [الغزوة](battle.md) | [components/PersonView.tsx:473](../../mobile/src/components/PersonView.tsx#L473) |
|  | (open) | [صفحة الموضع](place.md) | [components/PersonView.tsx:473](../../mobile/src/components/PersonView.tsx#L473) |
|  | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/PersonView.tsx:479](../../mobile/src/components/PersonView.tsx#L479) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:481](../../mobile/src/components/PersonView.tsx#L481) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:220](../../mobile/src/components/QuizTree.tsx#L220) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:255](../../mobile/src/components/RahmanScene.tsx#L255) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:69](../../mobile/src/components/Sahih.tsx#L69) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:69](../../mobile/src/components/Sahih.tsx#L69) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:46](../../mobile/src/components/StoryView.tsx#L46) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:93](../../mobile/src/components/StoryView.tsx#L93) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:104](../../mobile/src/components/StoryView.tsx#L104) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:91](../../mobile/src/components/TiesChain.tsx#L91) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:183](../../mobile/src/components/battles/BattleParts.tsx#L183) |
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
