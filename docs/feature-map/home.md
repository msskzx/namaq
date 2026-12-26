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
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:73](../../mobile/src/app/(tabs)/(home)/index.tsx#L73) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:73](../../mobile/src/app/(tabs)/(home)/index.tsx#L73) |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:134](../../mobile/src/components/BattleView.tsx#L134) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:160](../../mobile/src/components/BattleView.tsx#L160) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:161](../../mobile/src/components/BattleView.tsx#L161) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:40](../../mobile/src/components/BookShelf.tsx#L40) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:293](../../mobile/src/components/DarkSea.tsx#L293) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:294](../../mobile/src/components/DarkSea.tsx#L294) |
| `DrawnActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DrawnScene.tsx:272](../../mobile/src/components/DrawnScene.tsx#L272) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:63](../../mobile/src/components/FortyHadith.tsx#L63) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:67](../../mobile/src/components/FortyHadith.tsx#L67) |
| `KahfRow` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:338](../../mobile/src/components/HomeFeed.tsx#L338) |
| `JuzRow` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:349](../../mobile/src/components/HomeFeed.tsx#L349) |
| `ReadingCard` | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:375](../../mobile/src/components/HomeFeed.tsx#L375) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:384](../../mobile/src/components/HomeFeed.tsx#L384) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:387](../../mobile/src/components/HomeFeed.tsx#L387) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:400](../../mobile/src/components/HomeFeed.tsx#L400) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:441](../../mobile/src/components/HomeFeed.tsx#L441) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:442](../../mobile/src/components/HomeFeed.tsx#L442) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:442](../../mobile/src/components/HomeFeed.tsx#L442) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:565](../../mobile/src/components/HomeFeed.tsx#L565) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:573](../../mobile/src/components/HomeFeed.tsx#L573) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:575](../../mobile/src/components/HomeFeed.tsx#L575) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:616](../../mobile/src/components/HomeFeed.tsx#L616) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:617](../../mobile/src/components/HomeFeed.tsx#L617) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:632](../../mobile/src/components/HomeFeed.tsx#L632) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:634](../../mobile/src/components/HomeFeed.tsx#L634) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:666](../../mobile/src/components/HomeFeed.tsx#L666) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:667](../../mobile/src/components/HomeFeed.tsx#L667) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:697](../../mobile/src/components/HomeFeed.tsx#L697) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:698](../../mobile/src/components/HomeFeed.tsx#L698) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:713](../../mobile/src/components/HomeFeed.tsx#L713) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:715](../../mobile/src/components/HomeFeed.tsx#L715) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:730](../../mobile/src/components/HomeFeed.tsx#L730) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:736](../../mobile/src/components/HomeFeed.tsx#L736) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:756](../../mobile/src/components/HomeFeed.tsx#L756) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:758](../../mobile/src/components/HomeFeed.tsx#L758) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:782](../../mobile/src/components/HomeFeed.tsx#L782) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:784](../../mobile/src/components/HomeFeed.tsx#L784) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:805](../../mobile/src/components/HomeFeed.tsx#L805) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:810](../../mobile/src/components/HomeFeed.tsx#L810) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:839](../../mobile/src/components/HomeFeed.tsx#L839) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:853](../../mobile/src/components/HomeFeed.tsx#L853) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:854](../../mobile/src/components/HomeFeed.tsx#L854) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:856](../../mobile/src/components/HomeFeed.tsx#L856) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:877](../../mobile/src/components/HomeFeed.tsx#L877) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:878](../../mobile/src/components/HomeFeed.tsx#L878) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:903](../../mobile/src/components/HomeFeed.tsx#L903) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:907](../../mobile/src/components/HomeFeed.tsx#L907) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:917](../../mobile/src/components/HomeFeed.tsx#L917) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:936](../../mobile/src/components/HomeFeed.tsx#L936) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:937](../../mobile/src/components/HomeFeed.tsx#L937) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:945](../../mobile/src/components/HomeFeed.tsx#L945) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:966](../../mobile/src/components/HomeFeed.tsx#L966) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:968](../../mobile/src/components/HomeFeed.tsx#L968) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:973](../../mobile/src/components/HomeFeed.tsx#L973) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:988](../../mobile/src/components/HomeFeed.tsx#L988) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:990](../../mobile/src/components/HomeFeed.tsx#L990) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1007](../../mobile/src/components/HomeFeed.tsx#L1007) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1009](../../mobile/src/components/HomeFeed.tsx#L1009) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1026](../../mobile/src/components/HomeFeed.tsx#L1026) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1027](../../mobile/src/components/HomeFeed.tsx#L1027) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1029](../../mobile/src/components/HomeFeed.tsx#L1029) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1030](../../mobile/src/components/HomeFeed.tsx#L1030) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1041](../../mobile/src/components/HomeFeed.tsx#L1041) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1042](../../mobile/src/components/HomeFeed.tsx#L1042) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1045](../../mobile/src/components/HomeFeed.tsx#L1045) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1048](../../mobile/src/components/HomeFeed.tsx#L1048) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1062](../../mobile/src/components/HomeFeed.tsx#L1062) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1065](../../mobile/src/components/HomeFeed.tsx#L1065) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1092](../../mobile/src/components/HomeFeed.tsx#L1092) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1099](../../mobile/src/components/HomeFeed.tsx#L1099) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1100](../../mobile/src/components/HomeFeed.tsx#L1100) |
| `StoryPost` | افتح قصة ‹› | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1133](../../mobile/src/components/HomeFeed.tsx#L1133) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1135](../../mobile/src/components/HomeFeed.tsx#L1135) |
| `PrayerPost` | افتح مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1155](../../mobile/src/components/HomeFeed.tsx#L1155) |
|  | مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1158](../../mobile/src/components/HomeFeed.tsx#L1158) |
|  | القبلة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1159](../../mobile/src/components/HomeFeed.tsx#L1159) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1209](../../mobile/src/components/HomeFeed.tsx#L1209) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1212](../../mobile/src/components/HomeFeed.tsx#L1212) |
| `ScenePost` | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1226](../../mobile/src/components/HomeFeed.tsx#L1226) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1228](../../mobile/src/components/HomeFeed.tsx#L1228) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1233](../../mobile/src/components/HomeFeed.tsx#L1233) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1235](../../mobile/src/components/HomeFeed.tsx#L1235) |
|  | افتح مشهد ‹› | [المشهد](scene.md) | [components/HomeFeed.tsx:1240](../../mobile/src/components/HomeFeed.tsx#L1240) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1242](../../mobile/src/components/HomeFeed.tsx#L1242) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1250](../../mobile/src/components/HomeFeed.tsx#L1250) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1253](../../mobile/src/components/HomeFeed.tsx#L1253) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1266](../../mobile/src/components/HomeFeed.tsx#L1266) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1267](../../mobile/src/components/HomeFeed.tsx#L1267) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1271](../../mobile/src/components/HomeFeed.tsx#L1271) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1303](../../mobile/src/components/HomeFeed.tsx#L1303) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1305](../../mobile/src/components/HomeFeed.tsx#L1305) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1319](../../mobile/src/components/HomeFeed.tsx#L1319) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1321](../../mobile/src/components/HomeFeed.tsx#L1321) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1367](../../mobile/src/components/HomeFeed.tsx#L1367) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1370](../../mobile/src/components/HomeFeed.tsx#L1370) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1387](../../mobile/src/components/HomeFeed.tsx#L1387) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1390](../../mobile/src/components/HomeFeed.tsx#L1390) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1416](../../mobile/src/components/HomeFeed.tsx#L1416) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1418](../../mobile/src/components/HomeFeed.tsx#L1418) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1440](../../mobile/src/components/HomeFeed.tsx#L1440) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1440](../../mobile/src/components/HomeFeed.tsx#L1440) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1442](../../mobile/src/components/HomeFeed.tsx#L1442) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1466](../../mobile/src/components/HomeFeed.tsx#L1466) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1468](../../mobile/src/components/HomeFeed.tsx#L1468) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1490](../../mobile/src/components/HomeFeed.tsx#L1490) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1492](../../mobile/src/components/HomeFeed.tsx#L1492) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1515](../../mobile/src/components/HomeFeed.tsx#L1515) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1516](../../mobile/src/components/HomeFeed.tsx#L1516) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1559](../../mobile/src/components/HomeFeed.tsx#L1559) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1560](../../mobile/src/components/HomeFeed.tsx#L1560) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1561](../../mobile/src/components/HomeFeed.tsx#L1561) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1562](../../mobile/src/components/HomeFeed.tsx#L1562) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1576](../../mobile/src/components/HomeFeed.tsx#L1576) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1614](../../mobile/src/components/HomeFeed.tsx#L1614) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1614](../../mobile/src/components/HomeFeed.tsx#L1614) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1615](../../mobile/src/components/HomeFeed.tsx#L1615) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1631](../../mobile/src/components/HomeFeed.tsx#L1631) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1633](../../mobile/src/components/HomeFeed.tsx#L1633) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1776](../../mobile/src/components/HomeFeed.tsx#L1776) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1777](../../mobile/src/components/HomeFeed.tsx#L1777) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1787](../../mobile/src/components/HomeFeed.tsx#L1787) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1787](../../mobile/src/components/HomeFeed.tsx#L1787) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1788](../../mobile/src/components/HomeFeed.tsx#L1788) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1799](../../mobile/src/components/HomeFeed.tsx#L1799) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1815](../../mobile/src/components/HomeFeed.tsx#L1815) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1826](../../mobile/src/components/HomeFeed.tsx#L1826) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1828](../../mobile/src/components/HomeFeed.tsx#L1828) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1844](../../mobile/src/components/HomeFeed.tsx#L1844) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1846](../../mobile/src/components/HomeFeed.tsx#L1846) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1862](../../mobile/src/components/HomeFeed.tsx#L1862) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1863](../../mobile/src/components/HomeFeed.tsx#L1863) |
| `SECTIONS` | القرآن | [القرآن](quran.md) | [components/HomeSections.tsx:12](../../mobile/src/components/HomeSections.tsx#L12) |
|  | الحديث | [الحديث](hadith.md) | [components/HomeSections.tsx:13](../../mobile/src/components/HomeSections.tsx#L13) |
|  | التراجم | [التراجم](tarajim.md) | [components/HomeSections.tsx:14](../../mobile/src/components/HomeSections.tsx#L14) |
|  | المشاهد | [المشاهد](scenes.md) | [components/HomeSections.tsx:17](../../mobile/src/components/HomeSections.tsx#L17) |
|  | الاختبارات | [الاختبارات](quizzes.md) | [components/HomeSections.tsx:18](../../mobile/src/components/HomeSections.tsx#L18) |
|  | الأدوات | [الأدوات](tools.md) | [components/HomeSections.tsx:19](../../mobile/src/components/HomeSections.tsx#L19) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:57](../../mobile/src/components/NasabTree.tsx#L57) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:179](../../mobile/src/components/PersonView.tsx#L179) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:320](../../mobile/src/components/PersonView.tsx#L320) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:345](../../mobile/src/components/PersonView.tsx#L345) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:384](../../mobile/src/components/PersonView.tsx#L384) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:385](../../mobile/src/components/PersonView.tsx#L385) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:386](../../mobile/src/components/PersonView.tsx#L386) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:426](../../mobile/src/components/PersonView.tsx#L426) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:441](../../mobile/src/components/PersonView.tsx#L441) |
| `Places` | (open) | [الغزوة](battle.md) | [components/PersonView.tsx:496](../../mobile/src/components/PersonView.tsx#L496) |
|  | (open) | [صفحة الموضع](place.md) | [components/PersonView.tsx:496](../../mobile/src/components/PersonView.tsx#L496) |
|  | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/PersonView.tsx:502](../../mobile/src/components/PersonView.tsx#L502) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:504](../../mobile/src/components/PersonView.tsx#L504) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:220](../../mobile/src/components/QuizTree.tsx#L220) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:268](../../mobile/src/components/RahmanScene.tsx#L268) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (watch) | [مشاهدة الحديث](watch.md) | [components/StoryView.tsx:35](../../mobile/src/components/StoryView.tsx#L35) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:46](../../mobile/src/components/StoryView.tsx#L46) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:93](../../mobile/src/components/StoryView.tsx#L93) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:104](../../mobile/src/components/StoryView.tsx#L104) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:91](../../mobile/src/components/TiesChain.tsx#L91) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:183](../../mobile/src/components/battles/BattleParts.tsx#L183) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:35](../../mobile/src/components/tarajim/PersonCards.tsx#L35) |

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
