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
  me -.-> sheet7{{"SurahSheet"}}
  me -.-> sheet8{{"TieSheet"}}
  me -.-> sheet9{{"VideoSheet"}}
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
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:64](../../mobile/src/app/(tabs)/(home)/index.tsx#L64) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:64](../../mobile/src/app/(tabs)/(home)/index.tsx#L64) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
|  | (open) | [غريب القرآن](words.md) | [components/BookShelf.tsx:43](../../mobile/src/components/BookShelf.tsx#L43) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:44](../../mobile/src/components/BookShelf.tsx#L44) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:278](../../mobile/src/components/DarkSea.tsx#L278) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:279](../../mobile/src/components/DarkSea.tsx#L279) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:102](../../mobile/src/components/EventPlaces.tsx#L102) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:115](../../mobile/src/components/EventPlaces.tsx#L115) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:125](../../mobile/src/components/EventPlaces.tsx#L125) |
| `BookRecords` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:55](../../mobile/src/components/FortyHadith.tsx#L55) |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:141](../../mobile/src/components/FortyHadith.tsx#L141) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:315](../../mobile/src/components/HomeFeed.tsx#L315) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:318](../../mobile/src/components/HomeFeed.tsx#L318) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:330](../../mobile/src/components/HomeFeed.tsx#L330) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:370](../../mobile/src/components/HomeFeed.tsx#L370) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:371](../../mobile/src/components/HomeFeed.tsx#L371) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:371](../../mobile/src/components/HomeFeed.tsx#L371) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:491](../../mobile/src/components/HomeFeed.tsx#L491) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:499](../../mobile/src/components/HomeFeed.tsx#L499) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:501](../../mobile/src/components/HomeFeed.tsx#L501) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:540](../../mobile/src/components/HomeFeed.tsx#L540) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:541](../../mobile/src/components/HomeFeed.tsx#L541) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:555](../../mobile/src/components/HomeFeed.tsx#L555) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:557](../../mobile/src/components/HomeFeed.tsx#L557) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:588](../../mobile/src/components/HomeFeed.tsx#L588) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:589](../../mobile/src/components/HomeFeed.tsx#L589) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:617](../../mobile/src/components/HomeFeed.tsx#L617) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:618](../../mobile/src/components/HomeFeed.tsx#L618) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:632](../../mobile/src/components/HomeFeed.tsx#L632) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:634](../../mobile/src/components/HomeFeed.tsx#L634) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:648](../../mobile/src/components/HomeFeed.tsx#L648) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:650](../../mobile/src/components/HomeFeed.tsx#L650) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:654](../../mobile/src/components/HomeFeed.tsx#L654) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:673](../../mobile/src/components/HomeFeed.tsx#L673) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:675](../../mobile/src/components/HomeFeed.tsx#L675) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:698](../../mobile/src/components/HomeFeed.tsx#L698) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:700](../../mobile/src/components/HomeFeed.tsx#L700) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:720](../../mobile/src/components/HomeFeed.tsx#L720) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:725](../../mobile/src/components/HomeFeed.tsx#L725) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:753](../../mobile/src/components/HomeFeed.tsx#L753) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:767](../../mobile/src/components/HomeFeed.tsx#L767) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:768](../../mobile/src/components/HomeFeed.tsx#L768) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:769](../../mobile/src/components/HomeFeed.tsx#L769) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:770](../../mobile/src/components/HomeFeed.tsx#L770) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:790](../../mobile/src/components/HomeFeed.tsx#L790) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:791](../../mobile/src/components/HomeFeed.tsx#L791) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:813](../../mobile/src/components/HomeFeed.tsx#L813) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:817](../../mobile/src/components/HomeFeed.tsx#L817) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:827](../../mobile/src/components/HomeFeed.tsx#L827) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:845](../../mobile/src/components/HomeFeed.tsx#L845) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:846](../../mobile/src/components/HomeFeed.tsx#L846) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:854](../../mobile/src/components/HomeFeed.tsx#L854) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:872](../../mobile/src/components/HomeFeed.tsx#L872) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:874](../../mobile/src/components/HomeFeed.tsx#L874) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:893](../../mobile/src/components/HomeFeed.tsx#L893) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:895](../../mobile/src/components/HomeFeed.tsx#L895) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:911](../../mobile/src/components/HomeFeed.tsx#L911) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:913](../../mobile/src/components/HomeFeed.tsx#L913) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:929](../../mobile/src/components/HomeFeed.tsx#L929) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:930](../../mobile/src/components/HomeFeed.tsx#L930) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:932](../../mobile/src/components/HomeFeed.tsx#L932) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:933](../../mobile/src/components/HomeFeed.tsx#L933) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:944](../../mobile/src/components/HomeFeed.tsx#L944) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:947](../../mobile/src/components/HomeFeed.tsx#L947) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:950](../../mobile/src/components/HomeFeed.tsx#L950) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:963](../../mobile/src/components/HomeFeed.tsx#L963) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:966](../../mobile/src/components/HomeFeed.tsx#L966) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:978](../../mobile/src/components/HomeFeed.tsx#L978) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:980](../../mobile/src/components/HomeFeed.tsx#L980) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1012](../../mobile/src/components/HomeFeed.tsx#L1012) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1018](../../mobile/src/components/HomeFeed.tsx#L1018) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1019](../../mobile/src/components/HomeFeed.tsx#L1019) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1048](../../mobile/src/components/HomeFeed.tsx#L1048) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1050](../../mobile/src/components/HomeFeed.tsx#L1050) |
| `HadithRoutes` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1071](../../mobile/src/components/HomeFeed.tsx#L1071) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1104](../../mobile/src/components/HomeFeed.tsx#L1104) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1107](../../mobile/src/components/HomeFeed.tsx#L1107) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1139](../../mobile/src/components/HomeFeed.tsx#L1139) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1141](../../mobile/src/components/HomeFeed.tsx#L1141) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1166](../../mobile/src/components/HomeFeed.tsx#L1166) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1169](../../mobile/src/components/HomeFeed.tsx#L1169) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1170](../../mobile/src/components/HomeFeed.tsx#L1170) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1220](../../mobile/src/components/HomeFeed.tsx#L1220) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1223](../../mobile/src/components/HomeFeed.tsx#L1223) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1236](../../mobile/src/components/HomeFeed.tsx#L1236) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1238](../../mobile/src/components/HomeFeed.tsx#L1238) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1243](../../mobile/src/components/HomeFeed.tsx#L1243) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1246](../../mobile/src/components/HomeFeed.tsx#L1246) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1257](../../mobile/src/components/HomeFeed.tsx#L1257) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1258](../../mobile/src/components/HomeFeed.tsx#L1258) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1289](../../mobile/src/components/HomeFeed.tsx#L1289) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1291](../../mobile/src/components/HomeFeed.tsx#L1291) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1304](../../mobile/src/components/HomeFeed.tsx#L1304) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1306](../../mobile/src/components/HomeFeed.tsx#L1306) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1323](../../mobile/src/components/HomeFeed.tsx#L1323) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1326](../../mobile/src/components/HomeFeed.tsx#L1326) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1342](../../mobile/src/components/HomeFeed.tsx#L1342) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1345](../../mobile/src/components/HomeFeed.tsx#L1345) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1370](../../mobile/src/components/HomeFeed.tsx#L1370) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1372](../../mobile/src/components/HomeFeed.tsx#L1372) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1393](../../mobile/src/components/HomeFeed.tsx#L1393) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1393](../../mobile/src/components/HomeFeed.tsx#L1393) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1395](../../mobile/src/components/HomeFeed.tsx#L1395) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1418](../../mobile/src/components/HomeFeed.tsx#L1418) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1420](../../mobile/src/components/HomeFeed.tsx#L1420) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1441](../../mobile/src/components/HomeFeed.tsx#L1441) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1443](../../mobile/src/components/HomeFeed.tsx#L1443) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1465](../../mobile/src/components/HomeFeed.tsx#L1465) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1466](../../mobile/src/components/HomeFeed.tsx#L1466) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1509](../../mobile/src/components/HomeFeed.tsx#L1509) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1510](../../mobile/src/components/HomeFeed.tsx#L1510) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1511](../../mobile/src/components/HomeFeed.tsx#L1511) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1512](../../mobile/src/components/HomeFeed.tsx#L1512) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1525](../../mobile/src/components/HomeFeed.tsx#L1525) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1562](../../mobile/src/components/HomeFeed.tsx#L1562) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1562](../../mobile/src/components/HomeFeed.tsx#L1562) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1563](../../mobile/src/components/HomeFeed.tsx#L1563) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1578](../../mobile/src/components/HomeFeed.tsx#L1578) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1580](../../mobile/src/components/HomeFeed.tsx#L1580) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1722](../../mobile/src/components/HomeFeed.tsx#L1722) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1723](../../mobile/src/components/HomeFeed.tsx#L1723) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1732](../../mobile/src/components/HomeFeed.tsx#L1732) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1732](../../mobile/src/components/HomeFeed.tsx#L1732) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1733](../../mobile/src/components/HomeFeed.tsx#L1733) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1743](../../mobile/src/components/HomeFeed.tsx#L1743) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1758](../../mobile/src/components/HomeFeed.tsx#L1758) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1768](../../mobile/src/components/HomeFeed.tsx#L1768) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1770](../../mobile/src/components/HomeFeed.tsx#L1770) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1785](../../mobile/src/components/HomeFeed.tsx#L1785) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1787](../../mobile/src/components/HomeFeed.tsx#L1787) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1802](../../mobile/src/components/HomeFeed.tsx#L1802) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1803](../../mobile/src/components/HomeFeed.tsx#L1803) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1968](../../mobile/src/components/HomeFeed.tsx#L1968) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:39](../../mobile/src/components/NasabTree.tsx#L39) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:159](../../mobile/src/components/PersonView.tsx#L159) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:271](../../mobile/src/components/PersonView.tsx#L271) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:301](../../mobile/src/components/PersonView.tsx#L301) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:338](../../mobile/src/components/PersonView.tsx#L338) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:339](../../mobile/src/components/PersonView.tsx#L339) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:340](../../mobile/src/components/PersonView.tsx#L340) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:381](../../mobile/src/components/PersonView.tsx#L381) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:389](../../mobile/src/components/PersonView.tsx#L389) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:391](../../mobile/src/components/PersonView.tsx#L391) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:399](../../mobile/src/components/PersonView.tsx#L399) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:192](../../mobile/src/components/QuizLook.tsx#L192) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:220](../../mobile/src/components/QuizTree.tsx#L220) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:254](../../mobile/src/components/RahmanScene.tsx#L254) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:63](../../mobile/src/components/Sahih.tsx#L63) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:63](../../mobile/src/components/Sahih.tsx#L63) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:42](../../mobile/src/components/StoryView.tsx#L42) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:76](../../mobile/src/components/StoryView.tsx#L76) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:87](../../mobile/src/components/StoryView.tsx#L87) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:35](../../mobile/src/components/TermSheet.tsx#L35) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:182](../../mobile/src/components/TiesChain.tsx#L182) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:121](../../mobile/src/components/battles/BattleParts.tsx#L121) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `InterestsSheet`
- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `NotMineMenu`
- `SurahSheet`
- `TieSheet`
- `VideoSheet`
