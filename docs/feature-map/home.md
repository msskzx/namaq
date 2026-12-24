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
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:148](../../mobile/src/components/BattleView.tsx#L148) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:174](../../mobile/src/components/BattleView.tsx#L174) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:175](../../mobile/src/components/BattleView.tsx#L175) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:40](../../mobile/src/components/BookShelf.tsx#L40) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:262](../../mobile/src/components/DarkSea.tsx#L262) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:263](../../mobile/src/components/DarkSea.tsx#L263) |
| `DrawnActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DrawnScene.tsx:202](../../mobile/src/components/DrawnScene.tsx#L202) |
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
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:324](../../mobile/src/components/HomeFeed.tsx#L324) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:327](../../mobile/src/components/HomeFeed.tsx#L327) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:339](../../mobile/src/components/HomeFeed.tsx#L339) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:379](../../mobile/src/components/HomeFeed.tsx#L379) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:380](../../mobile/src/components/HomeFeed.tsx#L380) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:380](../../mobile/src/components/HomeFeed.tsx#L380) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:502](../../mobile/src/components/HomeFeed.tsx#L502) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:510](../../mobile/src/components/HomeFeed.tsx#L510) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:512](../../mobile/src/components/HomeFeed.tsx#L512) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:551](../../mobile/src/components/HomeFeed.tsx#L551) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:552](../../mobile/src/components/HomeFeed.tsx#L552) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:566](../../mobile/src/components/HomeFeed.tsx#L566) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:568](../../mobile/src/components/HomeFeed.tsx#L568) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:599](../../mobile/src/components/HomeFeed.tsx#L599) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:600](../../mobile/src/components/HomeFeed.tsx#L600) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:628](../../mobile/src/components/HomeFeed.tsx#L628) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:629](../../mobile/src/components/HomeFeed.tsx#L629) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:643](../../mobile/src/components/HomeFeed.tsx#L643) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:645](../../mobile/src/components/HomeFeed.tsx#L645) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:659](../../mobile/src/components/HomeFeed.tsx#L659) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:661](../../mobile/src/components/HomeFeed.tsx#L661) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:665](../../mobile/src/components/HomeFeed.tsx#L665) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:684](../../mobile/src/components/HomeFeed.tsx#L684) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:686](../../mobile/src/components/HomeFeed.tsx#L686) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:709](../../mobile/src/components/HomeFeed.tsx#L709) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:711](../../mobile/src/components/HomeFeed.tsx#L711) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:731](../../mobile/src/components/HomeFeed.tsx#L731) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:736](../../mobile/src/components/HomeFeed.tsx#L736) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:764](../../mobile/src/components/HomeFeed.tsx#L764) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:778](../../mobile/src/components/HomeFeed.tsx#L778) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:779](../../mobile/src/components/HomeFeed.tsx#L779) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:780](../../mobile/src/components/HomeFeed.tsx#L780) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:781](../../mobile/src/components/HomeFeed.tsx#L781) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:801](../../mobile/src/components/HomeFeed.tsx#L801) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:802](../../mobile/src/components/HomeFeed.tsx#L802) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:824](../../mobile/src/components/HomeFeed.tsx#L824) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:828](../../mobile/src/components/HomeFeed.tsx#L828) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:838](../../mobile/src/components/HomeFeed.tsx#L838) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:856](../../mobile/src/components/HomeFeed.tsx#L856) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:857](../../mobile/src/components/HomeFeed.tsx#L857) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:865](../../mobile/src/components/HomeFeed.tsx#L865) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:883](../../mobile/src/components/HomeFeed.tsx#L883) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:904](../../mobile/src/components/HomeFeed.tsx#L904) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:906](../../mobile/src/components/HomeFeed.tsx#L906) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:922](../../mobile/src/components/HomeFeed.tsx#L922) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:940](../../mobile/src/components/HomeFeed.tsx#L940) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:941](../../mobile/src/components/HomeFeed.tsx#L941) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:944](../../mobile/src/components/HomeFeed.tsx#L944) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:954](../../mobile/src/components/HomeFeed.tsx#L954) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:955](../../mobile/src/components/HomeFeed.tsx#L955) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:958](../../mobile/src/components/HomeFeed.tsx#L958) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:961](../../mobile/src/components/HomeFeed.tsx#L961) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:974](../../mobile/src/components/HomeFeed.tsx#L974) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:977](../../mobile/src/components/HomeFeed.tsx#L977) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:989](../../mobile/src/components/HomeFeed.tsx#L989) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:991](../../mobile/src/components/HomeFeed.tsx#L991) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1023](../../mobile/src/components/HomeFeed.tsx#L1023) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1029](../../mobile/src/components/HomeFeed.tsx#L1029) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1030](../../mobile/src/components/HomeFeed.tsx#L1030) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1059](../../mobile/src/components/HomeFeed.tsx#L1059) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1061](../../mobile/src/components/HomeFeed.tsx#L1061) |
| `HadithRoutes` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1082](../../mobile/src/components/HomeFeed.tsx#L1082) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1115](../../mobile/src/components/HomeFeed.tsx#L1115) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1118](../../mobile/src/components/HomeFeed.tsx#L1118) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1150](../../mobile/src/components/HomeFeed.tsx#L1150) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1152](../../mobile/src/components/HomeFeed.tsx#L1152) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1177](../../mobile/src/components/HomeFeed.tsx#L1177) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1180](../../mobile/src/components/HomeFeed.tsx#L1180) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1181](../../mobile/src/components/HomeFeed.tsx#L1181) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1231](../../mobile/src/components/HomeFeed.tsx#L1231) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1234](../../mobile/src/components/HomeFeed.tsx#L1234) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1247](../../mobile/src/components/HomeFeed.tsx#L1247) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1249](../../mobile/src/components/HomeFeed.tsx#L1249) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1254](../../mobile/src/components/HomeFeed.tsx#L1254) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1256](../../mobile/src/components/HomeFeed.tsx#L1256) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1261](../../mobile/src/components/HomeFeed.tsx#L1261) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1264](../../mobile/src/components/HomeFeed.tsx#L1264) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1275](../../mobile/src/components/HomeFeed.tsx#L1275) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1276](../../mobile/src/components/HomeFeed.tsx#L1276) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1307](../../mobile/src/components/HomeFeed.tsx#L1307) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1309](../../mobile/src/components/HomeFeed.tsx#L1309) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1322](../../mobile/src/components/HomeFeed.tsx#L1322) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1324](../../mobile/src/components/HomeFeed.tsx#L1324) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1341](../../mobile/src/components/HomeFeed.tsx#L1341) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1344](../../mobile/src/components/HomeFeed.tsx#L1344) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1360](../../mobile/src/components/HomeFeed.tsx#L1360) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1363](../../mobile/src/components/HomeFeed.tsx#L1363) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1388](../../mobile/src/components/HomeFeed.tsx#L1388) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1390](../../mobile/src/components/HomeFeed.tsx#L1390) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1411](../../mobile/src/components/HomeFeed.tsx#L1411) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1411](../../mobile/src/components/HomeFeed.tsx#L1411) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1413](../../mobile/src/components/HomeFeed.tsx#L1413) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1436](../../mobile/src/components/HomeFeed.tsx#L1436) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1438](../../mobile/src/components/HomeFeed.tsx#L1438) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1459](../../mobile/src/components/HomeFeed.tsx#L1459) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1461](../../mobile/src/components/HomeFeed.tsx#L1461) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1483](../../mobile/src/components/HomeFeed.tsx#L1483) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1484](../../mobile/src/components/HomeFeed.tsx#L1484) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1527](../../mobile/src/components/HomeFeed.tsx#L1527) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1528](../../mobile/src/components/HomeFeed.tsx#L1528) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1529](../../mobile/src/components/HomeFeed.tsx#L1529) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1530](../../mobile/src/components/HomeFeed.tsx#L1530) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1543](../../mobile/src/components/HomeFeed.tsx#L1543) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1580](../../mobile/src/components/HomeFeed.tsx#L1580) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1580](../../mobile/src/components/HomeFeed.tsx#L1580) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1581](../../mobile/src/components/HomeFeed.tsx#L1581) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1596](../../mobile/src/components/HomeFeed.tsx#L1596) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1598](../../mobile/src/components/HomeFeed.tsx#L1598) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1741](../../mobile/src/components/HomeFeed.tsx#L1741) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1742](../../mobile/src/components/HomeFeed.tsx#L1742) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1751](../../mobile/src/components/HomeFeed.tsx#L1751) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1751](../../mobile/src/components/HomeFeed.tsx#L1751) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1752](../../mobile/src/components/HomeFeed.tsx#L1752) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1762](../../mobile/src/components/HomeFeed.tsx#L1762) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1777](../../mobile/src/components/HomeFeed.tsx#L1777) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1787](../../mobile/src/components/HomeFeed.tsx#L1787) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1789](../../mobile/src/components/HomeFeed.tsx#L1789) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1804](../../mobile/src/components/HomeFeed.tsx#L1804) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1806](../../mobile/src/components/HomeFeed.tsx#L1806) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1821](../../mobile/src/components/HomeFeed.tsx#L1821) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1822](../../mobile/src/components/HomeFeed.tsx#L1822) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1994](../../mobile/src/components/HomeFeed.tsx#L1994) |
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
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:255](../../mobile/src/components/RahmanScene.tsx#L255) |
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
