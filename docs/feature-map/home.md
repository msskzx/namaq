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
  me -.-> sheet5{{"NotMineMenu"}}
  me -.-> sheet6{{"SurahSheet"}}
  me -.-> sheet7{{"TieSheet"}}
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
| `HomeScreen` | (onSettings) | [الإعدادات](settings.md) | [app/(tabs)/(home)/index.tsx:59](../../mobile/src/app/(tabs)/(home)/index.tsx#L59) |
|  | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:59](../../mobile/src/app/(tabs)/(home)/index.tsx#L59) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:22](../../mobile/src/components/BookShelf.tsx#L22) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:23](../../mobile/src/components/BookShelf.tsx#L23) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:24](../../mobile/src/components/BookShelf.tsx#L24) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:296](../../mobile/src/components/DarkSea.tsx#L296) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:297](../../mobile/src/components/DarkSea.tsx#L297) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:102](../../mobile/src/components/EventPlaces.tsx#L102) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:119](../../mobile/src/components/EventPlaces.tsx#L119) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:129](../../mobile/src/components/EventPlaces.tsx#L129) |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:121](../../mobile/src/components/FortyHadith.tsx#L121) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:307](../../mobile/src/components/HomeFeed.tsx#L307) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:310](../../mobile/src/components/HomeFeed.tsx#L310) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:323](../../mobile/src/components/HomeFeed.tsx#L323) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:363](../../mobile/src/components/HomeFeed.tsx#L363) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:364](../../mobile/src/components/HomeFeed.tsx#L364) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:364](../../mobile/src/components/HomeFeed.tsx#L364) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:481](../../mobile/src/components/HomeFeed.tsx#L481) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:486](../../mobile/src/components/HomeFeed.tsx#L486) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:487](../../mobile/src/components/HomeFeed.tsx#L487) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:525](../../mobile/src/components/HomeFeed.tsx#L525) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:526](../../mobile/src/components/HomeFeed.tsx#L526) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:540](../../mobile/src/components/HomeFeed.tsx#L540) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:542](../../mobile/src/components/HomeFeed.tsx#L542) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:573](../../mobile/src/components/HomeFeed.tsx#L573) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:574](../../mobile/src/components/HomeFeed.tsx#L574) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:603](../../mobile/src/components/HomeFeed.tsx#L603) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:604](../../mobile/src/components/HomeFeed.tsx#L604) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:618](../../mobile/src/components/HomeFeed.tsx#L618) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:620](../../mobile/src/components/HomeFeed.tsx#L620) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:634](../../mobile/src/components/HomeFeed.tsx#L634) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:636](../../mobile/src/components/HomeFeed.tsx#L636) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:640](../../mobile/src/components/HomeFeed.tsx#L640) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:659](../../mobile/src/components/HomeFeed.tsx#L659) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:661](../../mobile/src/components/HomeFeed.tsx#L661) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:680](../../mobile/src/components/HomeFeed.tsx#L680) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:682](../../mobile/src/components/HomeFeed.tsx#L682) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:702](../../mobile/src/components/HomeFeed.tsx#L702) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:707](../../mobile/src/components/HomeFeed.tsx#L707) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:731](../../mobile/src/components/HomeFeed.tsx#L731) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:745](../../mobile/src/components/HomeFeed.tsx#L745) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:746](../../mobile/src/components/HomeFeed.tsx#L746) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:747](../../mobile/src/components/HomeFeed.tsx#L747) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:748](../../mobile/src/components/HomeFeed.tsx#L748) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:768](../../mobile/src/components/HomeFeed.tsx#L768) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:769](../../mobile/src/components/HomeFeed.tsx#L769) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:786](../../mobile/src/components/HomeFeed.tsx#L786) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:790](../../mobile/src/components/HomeFeed.tsx#L790) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:800](../../mobile/src/components/HomeFeed.tsx#L800) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:818](../../mobile/src/components/HomeFeed.tsx#L818) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:819](../../mobile/src/components/HomeFeed.tsx#L819) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:827](../../mobile/src/components/HomeFeed.tsx#L827) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:845](../../mobile/src/components/HomeFeed.tsx#L845) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:847](../../mobile/src/components/HomeFeed.tsx#L847) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:865](../../mobile/src/components/HomeFeed.tsx#L865) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:867](../../mobile/src/components/HomeFeed.tsx#L867) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:883](../../mobile/src/components/HomeFeed.tsx#L883) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:900](../../mobile/src/components/HomeFeed.tsx#L900) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:901](../../mobile/src/components/HomeFeed.tsx#L901) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:904](../../mobile/src/components/HomeFeed.tsx#L904) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:914](../../mobile/src/components/HomeFeed.tsx#L914) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:915](../../mobile/src/components/HomeFeed.tsx#L915) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:918](../../mobile/src/components/HomeFeed.tsx#L918) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:921](../../mobile/src/components/HomeFeed.tsx#L921) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:934](../../mobile/src/components/HomeFeed.tsx#L934) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:937](../../mobile/src/components/HomeFeed.tsx#L937) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:949](../../mobile/src/components/HomeFeed.tsx#L949) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:951](../../mobile/src/components/HomeFeed.tsx#L951) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:978](../../mobile/src/components/HomeFeed.tsx#L978) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:984](../../mobile/src/components/HomeFeed.tsx#L984) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:985](../../mobile/src/components/HomeFeed.tsx#L985) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1011](../../mobile/src/components/HomeFeed.tsx#L1011) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1013](../../mobile/src/components/HomeFeed.tsx#L1013) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1032](../../mobile/src/components/HomeFeed.tsx#L1032) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1035](../../mobile/src/components/HomeFeed.tsx#L1035) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1058](../../mobile/src/components/HomeFeed.tsx#L1058) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1064](../../mobile/src/components/HomeFeed.tsx#L1064) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1075](../../mobile/src/components/HomeFeed.tsx#L1075) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1093](../../mobile/src/components/HomeFeed.tsx#L1093) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1096](../../mobile/src/components/HomeFeed.tsx#L1096) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1097](../../mobile/src/components/HomeFeed.tsx#L1097) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1147](../../mobile/src/components/HomeFeed.tsx#L1147) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1150](../../mobile/src/components/HomeFeed.tsx#L1150) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1163](../../mobile/src/components/HomeFeed.tsx#L1163) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1165](../../mobile/src/components/HomeFeed.tsx#L1165) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1170](../../mobile/src/components/HomeFeed.tsx#L1170) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1173](../../mobile/src/components/HomeFeed.tsx#L1173) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1184](../../mobile/src/components/HomeFeed.tsx#L1184) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1185](../../mobile/src/components/HomeFeed.tsx#L1185) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1221](../../mobile/src/components/HomeFeed.tsx#L1221) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1223](../../mobile/src/components/HomeFeed.tsx#L1223) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1236](../../mobile/src/components/HomeFeed.tsx#L1236) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1238](../../mobile/src/components/HomeFeed.tsx#L1238) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1256](../../mobile/src/components/HomeFeed.tsx#L1256) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1259](../../mobile/src/components/HomeFeed.tsx#L1259) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1275](../../mobile/src/components/HomeFeed.tsx#L1275) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1278](../../mobile/src/components/HomeFeed.tsx#L1278) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1305](../../mobile/src/components/HomeFeed.tsx#L1305) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1307](../../mobile/src/components/HomeFeed.tsx#L1307) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1333](../../mobile/src/components/HomeFeed.tsx#L1333) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1333](../../mobile/src/components/HomeFeed.tsx#L1333) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1335](../../mobile/src/components/HomeFeed.tsx#L1335) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1357](../../mobile/src/components/HomeFeed.tsx#L1357) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1359](../../mobile/src/components/HomeFeed.tsx#L1359) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1379](../../mobile/src/components/HomeFeed.tsx#L1379) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1381](../../mobile/src/components/HomeFeed.tsx#L1381) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1403](../../mobile/src/components/HomeFeed.tsx#L1403) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1447](../../mobile/src/components/HomeFeed.tsx#L1447) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1448](../../mobile/src/components/HomeFeed.tsx#L1448) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1449](../../mobile/src/components/HomeFeed.tsx#L1449) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1450](../../mobile/src/components/HomeFeed.tsx#L1450) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1463](../../mobile/src/components/HomeFeed.tsx#L1463) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1499](../../mobile/src/components/HomeFeed.tsx#L1499) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1499](../../mobile/src/components/HomeFeed.tsx#L1499) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1500](../../mobile/src/components/HomeFeed.tsx#L1500) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1513](../../mobile/src/components/HomeFeed.tsx#L1513) |
|  | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1515](../../mobile/src/components/HomeFeed.tsx#L1515) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1656](../../mobile/src/components/HomeFeed.tsx#L1656) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1657](../../mobile/src/components/HomeFeed.tsx#L1657) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1666](../../mobile/src/components/HomeFeed.tsx#L1666) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1666](../../mobile/src/components/HomeFeed.tsx#L1666) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1667](../../mobile/src/components/HomeFeed.tsx#L1667) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1677](../../mobile/src/components/HomeFeed.tsx#L1677) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1692](../../mobile/src/components/HomeFeed.tsx#L1692) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1703](../../mobile/src/components/HomeFeed.tsx#L1703) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1704](../../mobile/src/components/HomeFeed.tsx#L1704) |
|  | (onPress) | [المصطلح](term.md) | [components/HomeFeed.tsx:1709](../../mobile/src/components/HomeFeed.tsx#L1709) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1722](../../mobile/src/components/HomeFeed.tsx#L1722) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1724](../../mobile/src/components/HomeFeed.tsx#L1724) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1739](../../mobile/src/components/HomeFeed.tsx#L1739) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1740](../../mobile/src/components/HomeFeed.tsx#L1740) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1893](../../mobile/src/components/HomeFeed.tsx#L1893) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:151](../../mobile/src/components/PersonView.tsx#L151) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:259](../../mobile/src/components/PersonView.tsx#L259) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:282](../../mobile/src/components/PersonView.tsx#L282) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:299](../../mobile/src/components/PersonView.tsx#L299) |
| `PersonPage` | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:335](../../mobile/src/components/PersonView.tsx#L335) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:362](../../mobile/src/components/PersonView.tsx#L362) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:376](../../mobile/src/components/PersonView.tsx#L376) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:384](../../mobile/src/components/PersonView.tsx#L384) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:386](../../mobile/src/components/PersonView.tsx#L386) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:395](../../mobile/src/components/PersonView.tsx#L395) |
|  | (onPress) | [الكتاب](book.md) | [components/PersonView.tsx:412](../../mobile/src/components/PersonView.tsx#L412) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:413](../../mobile/src/components/PersonView.tsx#L413) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:142](../../mobile/src/components/QuizCompare.tsx#L142) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:197](../../mobile/src/components/QuizLook.tsx#L197) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:224](../../mobile/src/components/QuizTree.tsx#L224) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:247](../../mobile/src/components/RahmanScene.tsx#L247) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:38](../../mobile/src/components/SahihSaying.tsx#L38) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:70](../../mobile/src/components/StoryView.tsx#L70) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:81](../../mobile/src/components/StoryView.tsx#L81) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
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
- `SurahSheet`
- `TieSheet`
