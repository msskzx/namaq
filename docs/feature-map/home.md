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
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:73](../../mobile/src/app/(tabs)/(home)/index.tsx#L73) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:73](../../mobile/src/app/(tabs)/(home)/index.tsx#L73) |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:147](../../mobile/src/components/BattleView.tsx#L147) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:170](../../mobile/src/components/BattleView.tsx#L170) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:40](../../mobile/src/components/BookShelf.tsx#L40) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:278](../../mobile/src/components/DarkSea.tsx#L278) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:279](../../mobile/src/components/DarkSea.tsx#L279) |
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
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:322](../../mobile/src/components/HomeFeed.tsx#L322) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:325](../../mobile/src/components/HomeFeed.tsx#L325) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:337](../../mobile/src/components/HomeFeed.tsx#L337) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:377](../../mobile/src/components/HomeFeed.tsx#L377) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:378](../../mobile/src/components/HomeFeed.tsx#L378) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:378](../../mobile/src/components/HomeFeed.tsx#L378) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:500](../../mobile/src/components/HomeFeed.tsx#L500) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:508](../../mobile/src/components/HomeFeed.tsx#L508) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:549](../../mobile/src/components/HomeFeed.tsx#L549) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:550](../../mobile/src/components/HomeFeed.tsx#L550) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:564](../../mobile/src/components/HomeFeed.tsx#L564) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:598](../../mobile/src/components/HomeFeed.tsx#L598) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:626](../../mobile/src/components/HomeFeed.tsx#L626) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:627](../../mobile/src/components/HomeFeed.tsx#L627) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:641](../../mobile/src/components/HomeFeed.tsx#L641) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:643](../../mobile/src/components/HomeFeed.tsx#L643) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:657](../../mobile/src/components/HomeFeed.tsx#L657) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:659](../../mobile/src/components/HomeFeed.tsx#L659) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:663](../../mobile/src/components/HomeFeed.tsx#L663) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:682](../../mobile/src/components/HomeFeed.tsx#L682) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:684](../../mobile/src/components/HomeFeed.tsx#L684) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:707](../../mobile/src/components/HomeFeed.tsx#L707) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:709](../../mobile/src/components/HomeFeed.tsx#L709) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:729](../../mobile/src/components/HomeFeed.tsx#L729) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:734](../../mobile/src/components/HomeFeed.tsx#L734) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:762](../../mobile/src/components/HomeFeed.tsx#L762) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:776](../../mobile/src/components/HomeFeed.tsx#L776) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:777](../../mobile/src/components/HomeFeed.tsx#L777) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:778](../../mobile/src/components/HomeFeed.tsx#L778) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:779](../../mobile/src/components/HomeFeed.tsx#L779) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:799](../../mobile/src/components/HomeFeed.tsx#L799) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:800](../../mobile/src/components/HomeFeed.tsx#L800) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:822](../../mobile/src/components/HomeFeed.tsx#L822) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:826](../../mobile/src/components/HomeFeed.tsx#L826) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:836](../../mobile/src/components/HomeFeed.tsx#L836) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:854](../../mobile/src/components/HomeFeed.tsx#L854) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:863](../../mobile/src/components/HomeFeed.tsx#L863) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:881](../../mobile/src/components/HomeFeed.tsx#L881) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:883](../../mobile/src/components/HomeFeed.tsx#L883) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:902](../../mobile/src/components/HomeFeed.tsx#L902) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:904](../../mobile/src/components/HomeFeed.tsx#L904) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:920](../../mobile/src/components/HomeFeed.tsx#L920) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:922](../../mobile/src/components/HomeFeed.tsx#L922) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:938](../../mobile/src/components/HomeFeed.tsx#L938) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:939](../../mobile/src/components/HomeFeed.tsx#L939) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:941](../../mobile/src/components/HomeFeed.tsx#L941) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:942](../../mobile/src/components/HomeFeed.tsx#L942) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:952](../../mobile/src/components/HomeFeed.tsx#L952) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:953](../../mobile/src/components/HomeFeed.tsx#L953) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:956](../../mobile/src/components/HomeFeed.tsx#L956) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:959](../../mobile/src/components/HomeFeed.tsx#L959) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:972](../../mobile/src/components/HomeFeed.tsx#L972) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:975](../../mobile/src/components/HomeFeed.tsx#L975) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:987](../../mobile/src/components/HomeFeed.tsx#L987) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:989](../../mobile/src/components/HomeFeed.tsx#L989) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1021](../../mobile/src/components/HomeFeed.tsx#L1021) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1027](../../mobile/src/components/HomeFeed.tsx#L1027) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1028](../../mobile/src/components/HomeFeed.tsx#L1028) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1057](../../mobile/src/components/HomeFeed.tsx#L1057) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1059](../../mobile/src/components/HomeFeed.tsx#L1059) |
| `HadithRoutes` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1080](../../mobile/src/components/HomeFeed.tsx#L1080) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1113](../../mobile/src/components/HomeFeed.tsx#L1113) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1116](../../mobile/src/components/HomeFeed.tsx#L1116) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1148](../../mobile/src/components/HomeFeed.tsx#L1148) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1150](../../mobile/src/components/HomeFeed.tsx#L1150) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1175](../../mobile/src/components/HomeFeed.tsx#L1175) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1178](../../mobile/src/components/HomeFeed.tsx#L1178) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1179](../../mobile/src/components/HomeFeed.tsx#L1179) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1229](../../mobile/src/components/HomeFeed.tsx#L1229) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1232](../../mobile/src/components/HomeFeed.tsx#L1232) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1245](../../mobile/src/components/HomeFeed.tsx#L1245) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1247](../../mobile/src/components/HomeFeed.tsx#L1247) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1252](../../mobile/src/components/HomeFeed.tsx#L1252) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1255](../../mobile/src/components/HomeFeed.tsx#L1255) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1266](../../mobile/src/components/HomeFeed.tsx#L1266) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1267](../../mobile/src/components/HomeFeed.tsx#L1267) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1298](../../mobile/src/components/HomeFeed.tsx#L1298) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1300](../../mobile/src/components/HomeFeed.tsx#L1300) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1313](../../mobile/src/components/HomeFeed.tsx#L1313) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1315](../../mobile/src/components/HomeFeed.tsx#L1315) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1332](../../mobile/src/components/HomeFeed.tsx#L1332) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1335](../../mobile/src/components/HomeFeed.tsx#L1335) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1351](../../mobile/src/components/HomeFeed.tsx#L1351) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1354](../../mobile/src/components/HomeFeed.tsx#L1354) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1379](../../mobile/src/components/HomeFeed.tsx#L1379) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1381](../../mobile/src/components/HomeFeed.tsx#L1381) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1402](../../mobile/src/components/HomeFeed.tsx#L1402) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1402](../../mobile/src/components/HomeFeed.tsx#L1402) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1427](../../mobile/src/components/HomeFeed.tsx#L1427) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1429](../../mobile/src/components/HomeFeed.tsx#L1429) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1450](../../mobile/src/components/HomeFeed.tsx#L1450) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1452](../../mobile/src/components/HomeFeed.tsx#L1452) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1474](../../mobile/src/components/HomeFeed.tsx#L1474) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1475](../../mobile/src/components/HomeFeed.tsx#L1475) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1518](../../mobile/src/components/HomeFeed.tsx#L1518) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1519](../../mobile/src/components/HomeFeed.tsx#L1519) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1520](../../mobile/src/components/HomeFeed.tsx#L1520) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1521](../../mobile/src/components/HomeFeed.tsx#L1521) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1534](../../mobile/src/components/HomeFeed.tsx#L1534) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1571](../../mobile/src/components/HomeFeed.tsx#L1571) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1571](../../mobile/src/components/HomeFeed.tsx#L1571) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1572](../../mobile/src/components/HomeFeed.tsx#L1572) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1587](../../mobile/src/components/HomeFeed.tsx#L1587) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1589](../../mobile/src/components/HomeFeed.tsx#L1589) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1732](../../mobile/src/components/HomeFeed.tsx#L1732) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1733](../../mobile/src/components/HomeFeed.tsx#L1733) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1742](../../mobile/src/components/HomeFeed.tsx#L1742) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1742](../../mobile/src/components/HomeFeed.tsx#L1742) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1743](../../mobile/src/components/HomeFeed.tsx#L1743) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1753](../../mobile/src/components/HomeFeed.tsx#L1753) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1768](../../mobile/src/components/HomeFeed.tsx#L1768) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1778](../../mobile/src/components/HomeFeed.tsx#L1778) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1780](../../mobile/src/components/HomeFeed.tsx#L1780) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1795](../../mobile/src/components/HomeFeed.tsx#L1795) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1797](../../mobile/src/components/HomeFeed.tsx#L1797) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1812](../../mobile/src/components/HomeFeed.tsx#L1812) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1813](../../mobile/src/components/HomeFeed.tsx#L1813) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1985](../../mobile/src/components/HomeFeed.tsx#L1985) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:39](../../mobile/src/components/NasabTree.tsx#L39) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:160](../../mobile/src/components/PersonView.tsx#L160) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:272](../../mobile/src/components/PersonView.tsx#L272) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:302](../../mobile/src/components/PersonView.tsx#L302) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:339](../../mobile/src/components/PersonView.tsx#L339) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:340](../../mobile/src/components/PersonView.tsx#L340) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:341](../../mobile/src/components/PersonView.tsx#L341) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:382](../../mobile/src/components/PersonView.tsx#L382) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:390](../../mobile/src/components/PersonView.tsx#L390) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:392](../../mobile/src/components/PersonView.tsx#L392) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:400](../../mobile/src/components/PersonView.tsx#L400) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:193](../../mobile/src/components/QuizLook.tsx#L193) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:220](../../mobile/src/components/QuizTree.tsx#L220) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:253](../../mobile/src/components/RahmanScene.tsx#L253) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:63](../../mobile/src/components/Sahih.tsx#L63) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:63](../../mobile/src/components/Sahih.tsx#L63) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:42](../../mobile/src/components/StoryView.tsx#L42) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:76](../../mobile/src/components/StoryView.tsx#L76) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:87](../../mobile/src/components/StoryView.tsx#L87) |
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
