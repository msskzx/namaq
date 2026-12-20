# الرئيسية

`mobile/src/app/(tabs)/(home)/index.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الرئيسية"]
  style me stroke-width:3px
  in0(["الإعدادات"]) --> me
  in1(["صفحة الآية"]) --> me
  in2(["المكتبة"]) --> me
  in3(["عن نمق"]) --> me
  in4(["المصادر والتراخيص"]) --> me
  in5(["سياسة الخصوصية"]) --> me
  in6(["مدونتي"]) --> me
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

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:62](../../mobile/src/app/(tabs)/(home)/index.tsx#L62) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:62](../../mobile/src/app/(tabs)/(home)/index.tsx#L62) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:22](../../mobile/src/components/BookShelf.tsx#L22) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:23](../../mobile/src/components/BookShelf.tsx#L23) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:24](../../mobile/src/components/BookShelf.tsx#L24) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:296](../../mobile/src/components/DarkSea.tsx#L296) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:297](../../mobile/src/components/DarkSea.tsx#L297) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:102](../../mobile/src/components/EventPlaces.tsx#L102) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:119](../../mobile/src/components/EventPlaces.tsx#L119) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:129](../../mobile/src/components/EventPlaces.tsx#L129) |
| `BookRecords` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:57](../../mobile/src/components/FortyHadith.tsx#L57) |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:138](../../mobile/src/components/FortyHadith.tsx#L138) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:311](../../mobile/src/components/HomeFeed.tsx#L311) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:314](../../mobile/src/components/HomeFeed.tsx#L314) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:327](../../mobile/src/components/HomeFeed.tsx#L327) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:367](../../mobile/src/components/HomeFeed.tsx#L367) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:368](../../mobile/src/components/HomeFeed.tsx#L368) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:368](../../mobile/src/components/HomeFeed.tsx#L368) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:486](../../mobile/src/components/HomeFeed.tsx#L486) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:494](../../mobile/src/components/HomeFeed.tsx#L494) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:496](../../mobile/src/components/HomeFeed.tsx#L496) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:535](../../mobile/src/components/HomeFeed.tsx#L535) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:536](../../mobile/src/components/HomeFeed.tsx#L536) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:550](../../mobile/src/components/HomeFeed.tsx#L550) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:552](../../mobile/src/components/HomeFeed.tsx#L552) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:583](../../mobile/src/components/HomeFeed.tsx#L583) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:584](../../mobile/src/components/HomeFeed.tsx#L584) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:613](../../mobile/src/components/HomeFeed.tsx#L613) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:614](../../mobile/src/components/HomeFeed.tsx#L614) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:628](../../mobile/src/components/HomeFeed.tsx#L628) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:630](../../mobile/src/components/HomeFeed.tsx#L630) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:644](../../mobile/src/components/HomeFeed.tsx#L644) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:646](../../mobile/src/components/HomeFeed.tsx#L646) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:650](../../mobile/src/components/HomeFeed.tsx#L650) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:669](../../mobile/src/components/HomeFeed.tsx#L669) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:671](../../mobile/src/components/HomeFeed.tsx#L671) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:690](../../mobile/src/components/HomeFeed.tsx#L690) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:692](../../mobile/src/components/HomeFeed.tsx#L692) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:712](../../mobile/src/components/HomeFeed.tsx#L712) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:717](../../mobile/src/components/HomeFeed.tsx#L717) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:745](../../mobile/src/components/HomeFeed.tsx#L745) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:759](../../mobile/src/components/HomeFeed.tsx#L759) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:760](../../mobile/src/components/HomeFeed.tsx#L760) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:761](../../mobile/src/components/HomeFeed.tsx#L761) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:762](../../mobile/src/components/HomeFeed.tsx#L762) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:782](../../mobile/src/components/HomeFeed.tsx#L782) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:783](../../mobile/src/components/HomeFeed.tsx#L783) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:805](../../mobile/src/components/HomeFeed.tsx#L805) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:809](../../mobile/src/components/HomeFeed.tsx#L809) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:819](../../mobile/src/components/HomeFeed.tsx#L819) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:837](../../mobile/src/components/HomeFeed.tsx#L837) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:838](../../mobile/src/components/HomeFeed.tsx#L838) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:846](../../mobile/src/components/HomeFeed.tsx#L846) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:864](../../mobile/src/components/HomeFeed.tsx#L864) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:866](../../mobile/src/components/HomeFeed.tsx#L866) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:887](../../mobile/src/components/HomeFeed.tsx#L887) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:903](../../mobile/src/components/HomeFeed.tsx#L903) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:905](../../mobile/src/components/HomeFeed.tsx#L905) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:920](../../mobile/src/components/HomeFeed.tsx#L920) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:921](../../mobile/src/components/HomeFeed.tsx#L921) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:934](../../mobile/src/components/HomeFeed.tsx#L934) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:935](../../mobile/src/components/HomeFeed.tsx#L935) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:938](../../mobile/src/components/HomeFeed.tsx#L938) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:941](../../mobile/src/components/HomeFeed.tsx#L941) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:954](../../mobile/src/components/HomeFeed.tsx#L954) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:957](../../mobile/src/components/HomeFeed.tsx#L957) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:969](../../mobile/src/components/HomeFeed.tsx#L969) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:971](../../mobile/src/components/HomeFeed.tsx#L971) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:998](../../mobile/src/components/HomeFeed.tsx#L998) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1004](../../mobile/src/components/HomeFeed.tsx#L1004) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1005](../../mobile/src/components/HomeFeed.tsx#L1005) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1031](../../mobile/src/components/HomeFeed.tsx#L1031) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1033](../../mobile/src/components/HomeFeed.tsx#L1033) |
| `HadithRoutes` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1054](../../mobile/src/components/HomeFeed.tsx#L1054) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1087](../../mobile/src/components/HomeFeed.tsx#L1087) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1090](../../mobile/src/components/HomeFeed.tsx#L1090) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1122](../../mobile/src/components/HomeFeed.tsx#L1122) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1124](../../mobile/src/components/HomeFeed.tsx#L1124) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1149](../../mobile/src/components/HomeFeed.tsx#L1149) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1152](../../mobile/src/components/HomeFeed.tsx#L1152) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1153](../../mobile/src/components/HomeFeed.tsx#L1153) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1203](../../mobile/src/components/HomeFeed.tsx#L1203) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1206](../../mobile/src/components/HomeFeed.tsx#L1206) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1219](../../mobile/src/components/HomeFeed.tsx#L1219) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1221](../../mobile/src/components/HomeFeed.tsx#L1221) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1226](../../mobile/src/components/HomeFeed.tsx#L1226) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1229](../../mobile/src/components/HomeFeed.tsx#L1229) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1240](../../mobile/src/components/HomeFeed.tsx#L1240) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1241](../../mobile/src/components/HomeFeed.tsx#L1241) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1275](../../mobile/src/components/HomeFeed.tsx#L1275) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1277](../../mobile/src/components/HomeFeed.tsx#L1277) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1290](../../mobile/src/components/HomeFeed.tsx#L1290) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1292](../../mobile/src/components/HomeFeed.tsx#L1292) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1310](../../mobile/src/components/HomeFeed.tsx#L1310) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1313](../../mobile/src/components/HomeFeed.tsx#L1313) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1329](../../mobile/src/components/HomeFeed.tsx#L1329) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1332](../../mobile/src/components/HomeFeed.tsx#L1332) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1357](../../mobile/src/components/HomeFeed.tsx#L1357) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1359](../../mobile/src/components/HomeFeed.tsx#L1359) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1380](../../mobile/src/components/HomeFeed.tsx#L1380) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1380](../../mobile/src/components/HomeFeed.tsx#L1380) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1382](../../mobile/src/components/HomeFeed.tsx#L1382) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1406](../../mobile/src/components/HomeFeed.tsx#L1406) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1426](../../mobile/src/components/HomeFeed.tsx#L1426) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1428](../../mobile/src/components/HomeFeed.tsx#L1428) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1450](../../mobile/src/components/HomeFeed.tsx#L1450) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1451](../../mobile/src/components/HomeFeed.tsx#L1451) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1494](../../mobile/src/components/HomeFeed.tsx#L1494) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1495](../../mobile/src/components/HomeFeed.tsx#L1495) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1496](../../mobile/src/components/HomeFeed.tsx#L1496) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1497](../../mobile/src/components/HomeFeed.tsx#L1497) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1510](../../mobile/src/components/HomeFeed.tsx#L1510) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1546](../../mobile/src/components/HomeFeed.tsx#L1546) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1546](../../mobile/src/components/HomeFeed.tsx#L1546) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1547](../../mobile/src/components/HomeFeed.tsx#L1547) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1560](../../mobile/src/components/HomeFeed.tsx#L1560) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1562](../../mobile/src/components/HomeFeed.tsx#L1562) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1703](../../mobile/src/components/HomeFeed.tsx#L1703) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1704](../../mobile/src/components/HomeFeed.tsx#L1704) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1713](../../mobile/src/components/HomeFeed.tsx#L1713) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1713](../../mobile/src/components/HomeFeed.tsx#L1713) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1714](../../mobile/src/components/HomeFeed.tsx#L1714) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1724](../../mobile/src/components/HomeFeed.tsx#L1724) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1739](../../mobile/src/components/HomeFeed.tsx#L1739) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1750](../../mobile/src/components/HomeFeed.tsx#L1750) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1751](../../mobile/src/components/HomeFeed.tsx#L1751) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1765](../../mobile/src/components/HomeFeed.tsx#L1765) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1767](../../mobile/src/components/HomeFeed.tsx#L1767) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1782](../../mobile/src/components/HomeFeed.tsx#L1782) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1783](../../mobile/src/components/HomeFeed.tsx#L1783) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1937](../../mobile/src/components/HomeFeed.tsx#L1937) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:152](../../mobile/src/components/PersonView.tsx#L152) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:260](../../mobile/src/components/PersonView.tsx#L260) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:290](../../mobile/src/components/PersonView.tsx#L290) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:326](../../mobile/src/components/PersonView.tsx#L326) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:327](../../mobile/src/components/PersonView.tsx#L327) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:354](../../mobile/src/components/PersonView.tsx#L354) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:368](../../mobile/src/components/PersonView.tsx#L368) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:376](../../mobile/src/components/PersonView.tsx#L376) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:378](../../mobile/src/components/PersonView.tsx#L378) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:387](../../mobile/src/components/PersonView.tsx#L387) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:197](../../mobile/src/components/QuizLook.tsx#L197) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:224](../../mobile/src/components/QuizTree.tsx#L224) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:258](../../mobile/src/components/RahmanScene.tsx#L258) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:38](../../mobile/src/components/SahihSaying.tsx#L38) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:73](../../mobile/src/components/StoryView.tsx#L73) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:84](../../mobile/src/components/StoryView.tsx#L84) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:91](../../mobile/src/components/stories/StoryParts.tsx#L91) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:23](../../mobile/src/components/tarajim/NameChips.tsx#L23) |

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
