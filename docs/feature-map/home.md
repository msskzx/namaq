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
| `HomeScreen` | (search) | [البحث](search.md) | [app/(tabs)/(home)/index.tsx:64](../../mobile/src/app/(tabs)/(home)/index.tsx#L64) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:22](../../mobile/src/components/BookShelf.tsx#L22) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:23](../../mobile/src/components/BookShelf.tsx#L23) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:24](../../mobile/src/components/BookShelf.tsx#L24) |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:230](../../mobile/src/components/DarkSea.tsx#L230) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/DarkSea.tsx:231](../../mobile/src/components/DarkSea.tsx#L231) |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:91](../../mobile/src/components/EventPlaces.tsx#L91) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:105](../../mobile/src/components/EventPlaces.tsx#L105) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:115](../../mobile/src/components/EventPlaces.tsx#L115) |
| `BUTTONS` | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:9](../../mobile/src/components/HomeButtons.tsx#L9) |
|  | الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeButtons.tsx:10](../../mobile/src/components/HomeButtons.tsx#L10) |
|  | المكتبة | [المكتبة](books.md) | [components/HomeButtons.tsx:11](../../mobile/src/components/HomeButtons.tsx#L11) |
|  | مشاهد | [مشاهد](scenes.md) | [components/HomeButtons.tsx:12](../../mobile/src/components/HomeButtons.tsx#L12) |
|  | مدونتي | [مدونتي](library.md) | [components/HomeButtons.tsx:13](../../mobile/src/components/HomeButtons.tsx#L13) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:286](../../mobile/src/components/HomeFeed.tsx#L286) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:289](../../mobile/src/components/HomeFeed.tsx#L289) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:302](../../mobile/src/components/HomeFeed.tsx#L302) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:342](../../mobile/src/components/HomeFeed.tsx#L342) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:343](../../mobile/src/components/HomeFeed.tsx#L343) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:343](../../mobile/src/components/HomeFeed.tsx#L343) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:459](../../mobile/src/components/HomeFeed.tsx#L459) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:464](../../mobile/src/components/HomeFeed.tsx#L464) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:465](../../mobile/src/components/HomeFeed.tsx#L465) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:502](../../mobile/src/components/HomeFeed.tsx#L502) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:504](../../mobile/src/components/HomeFeed.tsx#L504) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:521](../../mobile/src/components/HomeFeed.tsx#L521) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:523](../../mobile/src/components/HomeFeed.tsx#L523) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:550](../../mobile/src/components/HomeFeed.tsx#L550) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:554](../../mobile/src/components/HomeFeed.tsx#L554) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:583](../../mobile/src/components/HomeFeed.tsx#L583) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:585](../../mobile/src/components/HomeFeed.tsx#L585) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:600](../../mobile/src/components/HomeFeed.tsx#L600) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:602](../../mobile/src/components/HomeFeed.tsx#L602) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:616](../../mobile/src/components/HomeFeed.tsx#L616) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:618](../../mobile/src/components/HomeFeed.tsx#L618) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:622](../../mobile/src/components/HomeFeed.tsx#L622) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:641](../../mobile/src/components/HomeFeed.tsx#L641) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:643](../../mobile/src/components/HomeFeed.tsx#L643) |
| `LivesPost` | قارن حياة ‹› و‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:661](../../mobile/src/components/HomeFeed.tsx#L661) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:663](../../mobile/src/components/HomeFeed.tsx#L663) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:679](../../mobile/src/components/HomeFeed.tsx#L679) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:682](../../mobile/src/components/HomeFeed.tsx#L682) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:703](../../mobile/src/components/HomeFeed.tsx#L703) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:717](../../mobile/src/components/HomeFeed.tsx#L717) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:718](../../mobile/src/components/HomeFeed.tsx#L718) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:718](../../mobile/src/components/HomeFeed.tsx#L718) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:719](../../mobile/src/components/HomeFeed.tsx#L719) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:720](../../mobile/src/components/HomeFeed.tsx#L720) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:721](../../mobile/src/components/HomeFeed.tsx#L721) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:744](../../mobile/src/components/HomeFeed.tsx#L744) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:746](../../mobile/src/components/HomeFeed.tsx#L746) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:763](../../mobile/src/components/HomeFeed.tsx#L763) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:767](../../mobile/src/components/HomeFeed.tsx#L767) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:777](../../mobile/src/components/HomeFeed.tsx#L777) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:795](../../mobile/src/components/HomeFeed.tsx#L795) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:796](../../mobile/src/components/HomeFeed.tsx#L796) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:804](../../mobile/src/components/HomeFeed.tsx#L804) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:822](../../mobile/src/components/HomeFeed.tsx#L822) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:824](../../mobile/src/components/HomeFeed.tsx#L824) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:842](../../mobile/src/components/HomeFeed.tsx#L842) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:844](../../mobile/src/components/HomeFeed.tsx#L844) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:860](../../mobile/src/components/HomeFeed.tsx#L860) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:862](../../mobile/src/components/HomeFeed.tsx#L862) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:877](../../mobile/src/components/HomeFeed.tsx#L877) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:878](../../mobile/src/components/HomeFeed.tsx#L878) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:891](../../mobile/src/components/HomeFeed.tsx#L891) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:892](../../mobile/src/components/HomeFeed.tsx#L892) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:908](../../mobile/src/components/HomeFeed.tsx#L908) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:910](../../mobile/src/components/HomeFeed.tsx#L910) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:936](../../mobile/src/components/HomeFeed.tsx#L936) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:942](../../mobile/src/components/HomeFeed.tsx#L942) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:943](../../mobile/src/components/HomeFeed.tsx#L943) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:969](../../mobile/src/components/HomeFeed.tsx#L969) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:971](../../mobile/src/components/HomeFeed.tsx#L971) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:990](../../mobile/src/components/HomeFeed.tsx#L990) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:993](../../mobile/src/components/HomeFeed.tsx#L993) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1004](../../mobile/src/components/HomeFeed.tsx#L1004) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1006](../../mobile/src/components/HomeFeed.tsx#L1006) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1022](../../mobile/src/components/HomeFeed.tsx#L1022) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1025](../../mobile/src/components/HomeFeed.tsx#L1025) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1026](../../mobile/src/components/HomeFeed.tsx#L1026) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1076](../../mobile/src/components/HomeFeed.tsx#L1076) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1079](../../mobile/src/components/HomeFeed.tsx#L1079) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1092](../../mobile/src/components/HomeFeed.tsx#L1092) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1094](../../mobile/src/components/HomeFeed.tsx#L1094) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1099](../../mobile/src/components/HomeFeed.tsx#L1099) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1102](../../mobile/src/components/HomeFeed.tsx#L1102) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1112](../../mobile/src/components/HomeFeed.tsx#L1112) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1114](../../mobile/src/components/HomeFeed.tsx#L1114) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1148](../../mobile/src/components/HomeFeed.tsx#L1148) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1150](../../mobile/src/components/HomeFeed.tsx#L1150) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1163](../../mobile/src/components/HomeFeed.tsx#L1163) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1165](../../mobile/src/components/HomeFeed.tsx#L1165) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1183](../../mobile/src/components/HomeFeed.tsx#L1183) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1186](../../mobile/src/components/HomeFeed.tsx#L1186) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1202](../../mobile/src/components/HomeFeed.tsx#L1202) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1205](../../mobile/src/components/HomeFeed.tsx#L1205) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1230](../../mobile/src/components/HomeFeed.tsx#L1230) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1232](../../mobile/src/components/HomeFeed.tsx#L1232) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1234](../../mobile/src/components/HomeFeed.tsx#L1234) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1264](../../mobile/src/components/HomeFeed.tsx#L1264) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1264](../../mobile/src/components/HomeFeed.tsx#L1264) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1266](../../mobile/src/components/HomeFeed.tsx#L1266) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1305](../../mobile/src/components/HomeFeed.tsx#L1305) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1307](../../mobile/src/components/HomeFeed.tsx#L1307) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1327](../../mobile/src/components/HomeFeed.tsx#L1327) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1329](../../mobile/src/components/HomeFeed.tsx#L1329) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1350](../../mobile/src/components/HomeFeed.tsx#L1350) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1352](../../mobile/src/components/HomeFeed.tsx#L1352) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1389](../../mobile/src/components/HomeFeed.tsx#L1389) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1390](../../mobile/src/components/HomeFeed.tsx#L1390) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1391](../../mobile/src/components/HomeFeed.tsx#L1391) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1392](../../mobile/src/components/HomeFeed.tsx#L1392) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1404](../../mobile/src/components/HomeFeed.tsx#L1404) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1437](../../mobile/src/components/HomeFeed.tsx#L1437) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1438](../../mobile/src/components/HomeFeed.tsx#L1438) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1452](../../mobile/src/components/HomeFeed.tsx#L1452) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1453](../../mobile/src/components/HomeFeed.tsx#L1453) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1708](../../mobile/src/components/HomeFeed.tsx#L1708) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:24](../../mobile/src/components/NasabTree.tsx#L24) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:150](../../mobile/src/components/PersonView.tsx#L150) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:255](../../mobile/src/components/PersonView.tsx#L255) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:272](../../mobile/src/components/PersonView.tsx#L272) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:291](../../mobile/src/components/PersonView.tsx#L291) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:324](../../mobile/src/components/PersonView.tsx#L324) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:335](../../mobile/src/components/PersonView.tsx#L335) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:337](../../mobile/src/components/PersonView.tsx#L337) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [components/PersonView.tsx:346](../../mobile/src/components/PersonView.tsx#L346) |
|  | النسب | [النسب](nasab.md) | [components/PersonView.tsx:347](../../mobile/src/components/PersonView.tsx#L347) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [components/PersonView.tsx:348](../../mobile/src/components/PersonView.tsx#L348) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:392](../../mobile/src/components/PersonView.tsx#L392) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:128](../../mobile/src/components/QuizCompare.tsx#L128) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:190](../../mobile/src/components/QuizLook.tsx#L190) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:221](../../mobile/src/components/QuizTree.tsx#L221) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:174](../../mobile/src/components/RahmanScene.tsx#L174) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `SettingsSheet` | عن نمق | [عن نمق](about.md) | [components/SettingsSheet.tsx:27](../../mobile/src/components/SettingsSheet.tsx#L27) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/SettingsSheet.tsx:28](../../mobile/src/components/SettingsSheet.tsx#L28) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/SettingsSheet.tsx:29](../../mobile/src/components/SettingsSheet.tsx#L29) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:68](../../mobile/src/components/StoryView.tsx#L68) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `TiesChain` | (open) | [الصلات](ties.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `TreePost` | (open) | [متشابهات القرآن](branches.md) | [components/TreePost.tsx:26](../../mobile/src/components/TreePost.tsx#L26) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:91](../../mobile/src/components/stories/StoryParts.tsx#L91) |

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
