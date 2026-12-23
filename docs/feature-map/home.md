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
  in7(["زمن الفتح"]) --> me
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
- [زمن الفتح](startup.md)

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
| `BookRecords` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:55](../../mobile/src/components/FortyHadith.tsx#L55) |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:141](../../mobile/src/components/FortyHadith.tsx#L141) |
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
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:495](../../mobile/src/components/HomeFeed.tsx#L495) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:536](../../mobile/src/components/HomeFeed.tsx#L536) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:537](../../mobile/src/components/HomeFeed.tsx#L537) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:551](../../mobile/src/components/HomeFeed.tsx#L551) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:553](../../mobile/src/components/HomeFeed.tsx#L553) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:584](../../mobile/src/components/HomeFeed.tsx#L584) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:585](../../mobile/src/components/HomeFeed.tsx#L585) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:613](../../mobile/src/components/HomeFeed.tsx#L613) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:614](../../mobile/src/components/HomeFeed.tsx#L614) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:628](../../mobile/src/components/HomeFeed.tsx#L628) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:630](../../mobile/src/components/HomeFeed.tsx#L630) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:644](../../mobile/src/components/HomeFeed.tsx#L644) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:646](../../mobile/src/components/HomeFeed.tsx#L646) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:650](../../mobile/src/components/HomeFeed.tsx#L650) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:669](../../mobile/src/components/HomeFeed.tsx#L669) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:671](../../mobile/src/components/HomeFeed.tsx#L671) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:694](../../mobile/src/components/HomeFeed.tsx#L694) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:696](../../mobile/src/components/HomeFeed.tsx#L696) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:716](../../mobile/src/components/HomeFeed.tsx#L716) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:721](../../mobile/src/components/HomeFeed.tsx#L721) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:749](../../mobile/src/components/HomeFeed.tsx#L749) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:763](../../mobile/src/components/HomeFeed.tsx#L763) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:764](../../mobile/src/components/HomeFeed.tsx#L764) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:765](../../mobile/src/components/HomeFeed.tsx#L765) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:766](../../mobile/src/components/HomeFeed.tsx#L766) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:786](../../mobile/src/components/HomeFeed.tsx#L786) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:787](../../mobile/src/components/HomeFeed.tsx#L787) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:809](../../mobile/src/components/HomeFeed.tsx#L809) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:813](../../mobile/src/components/HomeFeed.tsx#L813) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:823](../../mobile/src/components/HomeFeed.tsx#L823) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:841](../../mobile/src/components/HomeFeed.tsx#L841) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:842](../../mobile/src/components/HomeFeed.tsx#L842) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:850](../../mobile/src/components/HomeFeed.tsx#L850) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:868](../../mobile/src/components/HomeFeed.tsx#L868) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:870](../../mobile/src/components/HomeFeed.tsx#L870) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:889](../../mobile/src/components/HomeFeed.tsx#L889) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:891](../../mobile/src/components/HomeFeed.tsx#L891) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:907](../../mobile/src/components/HomeFeed.tsx#L907) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:909](../../mobile/src/components/HomeFeed.tsx#L909) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:924](../../mobile/src/components/HomeFeed.tsx#L924) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:925](../../mobile/src/components/HomeFeed.tsx#L925) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:927](../../mobile/src/components/HomeFeed.tsx#L927) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:928](../../mobile/src/components/HomeFeed.tsx#L928) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:938](../../mobile/src/components/HomeFeed.tsx#L938) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:939](../../mobile/src/components/HomeFeed.tsx#L939) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:942](../../mobile/src/components/HomeFeed.tsx#L942) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:945](../../mobile/src/components/HomeFeed.tsx#L945) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:958](../../mobile/src/components/HomeFeed.tsx#L958) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:961](../../mobile/src/components/HomeFeed.tsx#L961) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:973](../../mobile/src/components/HomeFeed.tsx#L973) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:975](../../mobile/src/components/HomeFeed.tsx#L975) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1007](../../mobile/src/components/HomeFeed.tsx#L1007) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1013](../../mobile/src/components/HomeFeed.tsx#L1013) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1014](../../mobile/src/components/HomeFeed.tsx#L1014) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1042](../../mobile/src/components/HomeFeed.tsx#L1042) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1044](../../mobile/src/components/HomeFeed.tsx#L1044) |
| `HadithRoutes` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1065](../../mobile/src/components/HomeFeed.tsx#L1065) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1098](../../mobile/src/components/HomeFeed.tsx#L1098) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1101](../../mobile/src/components/HomeFeed.tsx#L1101) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1133](../../mobile/src/components/HomeFeed.tsx#L1133) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1135](../../mobile/src/components/HomeFeed.tsx#L1135) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1160](../../mobile/src/components/HomeFeed.tsx#L1160) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1163](../../mobile/src/components/HomeFeed.tsx#L1163) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1164](../../mobile/src/components/HomeFeed.tsx#L1164) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1214](../../mobile/src/components/HomeFeed.tsx#L1214) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1217](../../mobile/src/components/HomeFeed.tsx#L1217) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1230](../../mobile/src/components/HomeFeed.tsx#L1230) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1232](../../mobile/src/components/HomeFeed.tsx#L1232) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1237](../../mobile/src/components/HomeFeed.tsx#L1237) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1240](../../mobile/src/components/HomeFeed.tsx#L1240) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1251](../../mobile/src/components/HomeFeed.tsx#L1251) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1252](../../mobile/src/components/HomeFeed.tsx#L1252) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1283](../../mobile/src/components/HomeFeed.tsx#L1283) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1285](../../mobile/src/components/HomeFeed.tsx#L1285) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1298](../../mobile/src/components/HomeFeed.tsx#L1298) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1300](../../mobile/src/components/HomeFeed.tsx#L1300) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1318](../../mobile/src/components/HomeFeed.tsx#L1318) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1321](../../mobile/src/components/HomeFeed.tsx#L1321) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1337](../../mobile/src/components/HomeFeed.tsx#L1337) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1340](../../mobile/src/components/HomeFeed.tsx#L1340) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1367](../../mobile/src/components/HomeFeed.tsx#L1367) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1388](../../mobile/src/components/HomeFeed.tsx#L1388) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1388](../../mobile/src/components/HomeFeed.tsx#L1388) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1390](../../mobile/src/components/HomeFeed.tsx#L1390) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1412](../../mobile/src/components/HomeFeed.tsx#L1412) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1414](../../mobile/src/components/HomeFeed.tsx#L1414) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1434](../../mobile/src/components/HomeFeed.tsx#L1434) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1436](../../mobile/src/components/HomeFeed.tsx#L1436) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1458](../../mobile/src/components/HomeFeed.tsx#L1458) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1459](../../mobile/src/components/HomeFeed.tsx#L1459) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1502](../../mobile/src/components/HomeFeed.tsx#L1502) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1503](../../mobile/src/components/HomeFeed.tsx#L1503) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1504](../../mobile/src/components/HomeFeed.tsx#L1504) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1505](../../mobile/src/components/HomeFeed.tsx#L1505) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1518](../../mobile/src/components/HomeFeed.tsx#L1518) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1554](../../mobile/src/components/HomeFeed.tsx#L1554) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1554](../../mobile/src/components/HomeFeed.tsx#L1554) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1555](../../mobile/src/components/HomeFeed.tsx#L1555) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1570](../../mobile/src/components/HomeFeed.tsx#L1570) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1572](../../mobile/src/components/HomeFeed.tsx#L1572) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1714](../../mobile/src/components/HomeFeed.tsx#L1714) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1715](../../mobile/src/components/HomeFeed.tsx#L1715) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1724](../../mobile/src/components/HomeFeed.tsx#L1724) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1724](../../mobile/src/components/HomeFeed.tsx#L1724) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1725](../../mobile/src/components/HomeFeed.tsx#L1725) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1735](../../mobile/src/components/HomeFeed.tsx#L1735) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1750](../../mobile/src/components/HomeFeed.tsx#L1750) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1760](../../mobile/src/components/HomeFeed.tsx#L1760) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1762](../../mobile/src/components/HomeFeed.tsx#L1762) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1777](../../mobile/src/components/HomeFeed.tsx#L1777) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1779](../../mobile/src/components/HomeFeed.tsx#L1779) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1794](../../mobile/src/components/HomeFeed.tsx#L1794) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1795](../../mobile/src/components/HomeFeed.tsx#L1795) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1949](../../mobile/src/components/HomeFeed.tsx#L1949) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:158](../../mobile/src/components/PersonView.tsx#L158) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:266](../../mobile/src/components/PersonView.tsx#L266) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:296](../../mobile/src/components/PersonView.tsx#L296) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:333](../../mobile/src/components/PersonView.tsx#L333) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:334](../../mobile/src/components/PersonView.tsx#L334) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:335](../../mobile/src/components/PersonView.tsx#L335) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:376](../../mobile/src/components/PersonView.tsx#L376) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:384](../../mobile/src/components/PersonView.tsx#L384) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:386](../../mobile/src/components/PersonView.tsx#L386) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:394](../../mobile/src/components/PersonView.tsx#L394) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:145](../../mobile/src/components/QuizCompare.tsx#L145) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:197](../../mobile/src/components/QuizLook.tsx#L197) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:221](../../mobile/src/components/QuizTree.tsx#L221) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:260](../../mobile/src/components/RahmanScene.tsx#L260) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:65](../../mobile/src/components/Sahih.tsx#L65) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:65](../../mobile/src/components/Sahih.tsx#L65) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:42](../../mobile/src/components/StoryView.tsx#L42) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:76](../../mobile/src/components/StoryView.tsx#L76) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:87](../../mobile/src/components/StoryView.tsx#L87) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:120](../../mobile/src/components/battles/BattleParts.tsx#L120) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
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
