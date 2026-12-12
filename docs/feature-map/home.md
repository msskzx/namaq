# الرئيسية

`mobile/src/app/(tabs)/(home)/index.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الرئيسية"]
  style me stroke-width:3px
  in0(["صفحة الآية"]) --> me
  in1(["المكتبة"]) --> me
  in2(["عن نمق"]) --> me
  in3(["المصادر والتراخيص"]) --> me
  in4(["سياسة الخصوصية"]) --> me
  in5(["مدونتي"]) --> me
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"InterestsSheet"}}
  me -.-> sheet3{{"LifeSheet"}}
  me -.-> sheet4{{"MoreMenu"}}
  me -.-> sheet5{{"NotMineMenu"}}
  me -.-> sheet6{{"SettingsSheet"}}
  me -.-> sheet7{{"SurahSheet"}}
  me -.-> sheet8{{"TieSheet"}}
```

## Ways in

- The tab bar's «الرئيسية».
- [صفحة الآية](ayah.md)
- [المكتبة](books.md)
- [عن نمق](about.md)
- [المصادر والتراخيص](attributions.md)
- [سياسة الخصوصية](privacy.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HomeScreen` | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:63](../../mobile/src/app/(tabs)/(home)/index.tsx#L63) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:22](../../mobile/src/components/BookShelf.tsx#L22) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:23](../../mobile/src/components/BookShelf.tsx#L23) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:24](../../mobile/src/components/BookShelf.tsx#L24) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:283](../../mobile/src/components/DarkSea.tsx#L283) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:284](../../mobile/src/components/DarkSea.tsx#L284) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:95](../../mobile/src/components/EventPlaces.tsx#L95) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:109](../../mobile/src/components/EventPlaces.tsx#L109) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:119](../../mobile/src/components/EventPlaces.tsx#L119) |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:116](../../mobile/src/components/FortyHadith.tsx#L116) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:288](../../mobile/src/components/HomeFeed.tsx#L288) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:291](../../mobile/src/components/HomeFeed.tsx#L291) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:304](../../mobile/src/components/HomeFeed.tsx#L304) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:344](../../mobile/src/components/HomeFeed.tsx#L344) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:345](../../mobile/src/components/HomeFeed.tsx#L345) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:345](../../mobile/src/components/HomeFeed.tsx#L345) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:462](../../mobile/src/components/HomeFeed.tsx#L462) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:467](../../mobile/src/components/HomeFeed.tsx#L467) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:468](../../mobile/src/components/HomeFeed.tsx#L468) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:505](../../mobile/src/components/HomeFeed.tsx#L505) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:507](../../mobile/src/components/HomeFeed.tsx#L507) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:524](../../mobile/src/components/HomeFeed.tsx#L524) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:526](../../mobile/src/components/HomeFeed.tsx#L526) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:553](../../mobile/src/components/HomeFeed.tsx#L553) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:557](../../mobile/src/components/HomeFeed.tsx#L557) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:586](../../mobile/src/components/HomeFeed.tsx#L586) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:588](../../mobile/src/components/HomeFeed.tsx#L588) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:603](../../mobile/src/components/HomeFeed.tsx#L603) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:605](../../mobile/src/components/HomeFeed.tsx#L605) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:619](../../mobile/src/components/HomeFeed.tsx#L619) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:621](../../mobile/src/components/HomeFeed.tsx#L621) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:625](../../mobile/src/components/HomeFeed.tsx#L625) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:644](../../mobile/src/components/HomeFeed.tsx#L644) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:646](../../mobile/src/components/HomeFeed.tsx#L646) |
| `LivesPost` | قارن حياة ‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:664](../../mobile/src/components/HomeFeed.tsx#L664) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:666](../../mobile/src/components/HomeFeed.tsx#L666) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:686](../../mobile/src/components/HomeFeed.tsx#L686) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:691](../../mobile/src/components/HomeFeed.tsx#L691) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:715](../../mobile/src/components/HomeFeed.tsx#L715) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:729](../../mobile/src/components/HomeFeed.tsx#L729) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:730](../../mobile/src/components/HomeFeed.tsx#L730) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:731](../../mobile/src/components/HomeFeed.tsx#L731) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:751](../../mobile/src/components/HomeFeed.tsx#L751) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:753](../../mobile/src/components/HomeFeed.tsx#L753) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:770](../../mobile/src/components/HomeFeed.tsx#L770) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:774](../../mobile/src/components/HomeFeed.tsx#L774) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:784](../../mobile/src/components/HomeFeed.tsx#L784) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:802](../../mobile/src/components/HomeFeed.tsx#L802) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:803](../../mobile/src/components/HomeFeed.tsx#L803) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:811](../../mobile/src/components/HomeFeed.tsx#L811) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:829](../../mobile/src/components/HomeFeed.tsx#L829) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:831](../../mobile/src/components/HomeFeed.tsx#L831) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:849](../../mobile/src/components/HomeFeed.tsx#L849) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:851](../../mobile/src/components/HomeFeed.tsx#L851) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:867](../../mobile/src/components/HomeFeed.tsx#L867) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:869](../../mobile/src/components/HomeFeed.tsx#L869) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:884](../../mobile/src/components/HomeFeed.tsx#L884) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:885](../../mobile/src/components/HomeFeed.tsx#L885) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:898](../../mobile/src/components/HomeFeed.tsx#L898) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:899](../../mobile/src/components/HomeFeed.tsx#L899) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:915](../../mobile/src/components/HomeFeed.tsx#L915) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:917](../../mobile/src/components/HomeFeed.tsx#L917) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:949](../../mobile/src/components/HomeFeed.tsx#L949) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:950](../../mobile/src/components/HomeFeed.tsx#L950) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:976](../../mobile/src/components/HomeFeed.tsx#L976) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:978](../../mobile/src/components/HomeFeed.tsx#L978) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:997](../../mobile/src/components/HomeFeed.tsx#L997) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1000](../../mobile/src/components/HomeFeed.tsx#L1000) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1011](../../mobile/src/components/HomeFeed.tsx#L1011) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1013](../../mobile/src/components/HomeFeed.tsx#L1013) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1029](../../mobile/src/components/HomeFeed.tsx#L1029) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1032](../../mobile/src/components/HomeFeed.tsx#L1032) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1033](../../mobile/src/components/HomeFeed.tsx#L1033) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1083](../../mobile/src/components/HomeFeed.tsx#L1083) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1086](../../mobile/src/components/HomeFeed.tsx#L1086) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1099](../../mobile/src/components/HomeFeed.tsx#L1099) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1101](../../mobile/src/components/HomeFeed.tsx#L1101) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1106](../../mobile/src/components/HomeFeed.tsx#L1106) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1109](../../mobile/src/components/HomeFeed.tsx#L1109) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1119](../../mobile/src/components/HomeFeed.tsx#L1119) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1121](../../mobile/src/components/HomeFeed.tsx#L1121) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1155](../../mobile/src/components/HomeFeed.tsx#L1155) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1157](../../mobile/src/components/HomeFeed.tsx#L1157) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1170](../../mobile/src/components/HomeFeed.tsx#L1170) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1172](../../mobile/src/components/HomeFeed.tsx#L1172) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1190](../../mobile/src/components/HomeFeed.tsx#L1190) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1193](../../mobile/src/components/HomeFeed.tsx#L1193) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1209](../../mobile/src/components/HomeFeed.tsx#L1209) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1212](../../mobile/src/components/HomeFeed.tsx#L1212) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1237](../../mobile/src/components/HomeFeed.tsx#L1237) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1239](../../mobile/src/components/HomeFeed.tsx#L1239) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1241](../../mobile/src/components/HomeFeed.tsx#L1241) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1263](../../mobile/src/components/HomeFeed.tsx#L1263) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1263](../../mobile/src/components/HomeFeed.tsx#L1263) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1265](../../mobile/src/components/HomeFeed.tsx#L1265) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1285](../../mobile/src/components/HomeFeed.tsx#L1285) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1287](../../mobile/src/components/HomeFeed.tsx#L1287) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1307](../../mobile/src/components/HomeFeed.tsx#L1307) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1309](../../mobile/src/components/HomeFeed.tsx#L1309) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1330](../../mobile/src/components/HomeFeed.tsx#L1330) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1332](../../mobile/src/components/HomeFeed.tsx#L1332) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1369](../../mobile/src/components/HomeFeed.tsx#L1369) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1370](../../mobile/src/components/HomeFeed.tsx#L1370) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1371](../../mobile/src/components/HomeFeed.tsx#L1371) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1372](../../mobile/src/components/HomeFeed.tsx#L1372) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1384](../../mobile/src/components/HomeFeed.tsx#L1384) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1418](../../mobile/src/components/HomeFeed.tsx#L1418) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1419](../../mobile/src/components/HomeFeed.tsx#L1419) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1433](../../mobile/src/components/HomeFeed.tsx#L1433) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1434](../../mobile/src/components/HomeFeed.tsx#L1434) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1572](../../mobile/src/components/HomeFeed.tsx#L1572) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1573](../../mobile/src/components/HomeFeed.tsx#L1573) |
| `SavedMukhtarPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1582](../../mobile/src/components/HomeFeed.tsx#L1582) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1583](../../mobile/src/components/HomeFeed.tsx#L1583) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1593](../../mobile/src/components/HomeFeed.tsx#L1593) |
| `SavedMufradatPost` | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1603](../../mobile/src/components/HomeFeed.tsx#L1603) |
| `SavedExamplePost` | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1614](../../mobile/src/components/HomeFeed.tsx#L1614) |
|  | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1615](../../mobile/src/components/HomeFeed.tsx#L1615) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1631](../../mobile/src/components/HomeFeed.tsx#L1631) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1633](../../mobile/src/components/HomeFeed.tsx#L1633) |
| `SavedParagraphPost` | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1649](../../mobile/src/components/HomeFeed.tsx#L1649) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1796](../../mobile/src/components/HomeFeed.tsx#L1796) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:18](../../mobile/src/components/LifeColumns.tsx#L18) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:18](../../mobile/src/components/LifeColumns.tsx#L18) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:88](../../mobile/src/components/LifeTimeline.tsx#L88) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:88](../../mobile/src/components/LifeTimeline.tsx#L88) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:127](../../mobile/src/components/LifeTimeline.tsx#L127) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:127](../../mobile/src/components/LifeTimeline.tsx#L127) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:153](../../mobile/src/components/PersonView.tsx#L153) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:257](../../mobile/src/components/PersonView.tsx#L257) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:275](../../mobile/src/components/PersonView.tsx#L275) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:294](../../mobile/src/components/PersonView.tsx#L294) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:328](../../mobile/src/components/PersonView.tsx#L328) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:339](../../mobile/src/components/PersonView.tsx#L339) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:341](../../mobile/src/components/PersonView.tsx#L341) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [components/PersonView.tsx:350](../../mobile/src/components/PersonView.tsx#L350) |
|  | النسب | [النسب](nasab.md) | [components/PersonView.tsx:351](../../mobile/src/components/PersonView.tsx#L351) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [components/PersonView.tsx:352](../../mobile/src/components/PersonView.tsx#L352) |
|  | افتح ترجمته | [نص الترجمة](tarjama.md) | [components/PersonView.tsx:392](../../mobile/src/components/PersonView.tsx#L392) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:402](../../mobile/src/components/PersonView.tsx#L402) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:128](../../mobile/src/components/QuizCompare.tsx#L128) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:191](../../mobile/src/components/QuizLook.tsx#L191) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:213](../../mobile/src/components/QuizTree.tsx#L213) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:176](../../mobile/src/components/RahmanScene.tsx#L176) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:64](../../mobile/src/components/Sahih.tsx#L64) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:64](../../mobile/src/components/Sahih.tsx#L64) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `SettingsSheet` | عن نمق | [عن نمق](about.md) | [components/SettingsSheet.tsx:27](../../mobile/src/components/SettingsSheet.tsx#L27) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/SettingsSheet.tsx:28](../../mobile/src/components/SettingsSheet.tsx#L28) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/SettingsSheet.tsx:29](../../mobile/src/components/SettingsSheet.tsx#L29) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:72](../../mobile/src/components/StoryView.tsx#L72) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:90](../../mobile/src/components/stories/StoryParts.tsx#L90) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `InterestsSheet`
- `LifeSheet`
- `MoreMenu`
- `NotMineMenu`
- `SettingsSheet`
- `SurahSheet`
- `TieSheet`
