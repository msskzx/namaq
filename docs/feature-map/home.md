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
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:92](../../mobile/src/components/EventPlaces.tsx#L92) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:106](../../mobile/src/components/EventPlaces.tsx#L106) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:116](../../mobile/src/components/EventPlaces.tsx#L116) |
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
| `LaqabPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:544](../../mobile/src/components/HomeFeed.tsx#L544) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:547](../../mobile/src/components/HomeFeed.tsx#L547) |
| `KunyaPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:574](../../mobile/src/components/HomeFeed.tsx#L574) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:577](../../mobile/src/components/HomeFeed.tsx#L577) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:594](../../mobile/src/components/HomeFeed.tsx#L594) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:611](../../mobile/src/components/HomeFeed.tsx#L611) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:613](../../mobile/src/components/HomeFeed.tsx#L613) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:627](../../mobile/src/components/HomeFeed.tsx#L627) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:629](../../mobile/src/components/HomeFeed.tsx#L629) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:633](../../mobile/src/components/HomeFeed.tsx#L633) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:652](../../mobile/src/components/HomeFeed.tsx#L652) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:654](../../mobile/src/components/HomeFeed.tsx#L654) |
| `LivesPost` | قارن حياة ‹› و‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:672](../../mobile/src/components/HomeFeed.tsx#L672) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:674](../../mobile/src/components/HomeFeed.tsx#L674) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:690](../../mobile/src/components/HomeFeed.tsx#L690) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:693](../../mobile/src/components/HomeFeed.tsx#L693) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:714](../../mobile/src/components/HomeFeed.tsx#L714) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:728](../../mobile/src/components/HomeFeed.tsx#L728) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:729](../../mobile/src/components/HomeFeed.tsx#L729) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:729](../../mobile/src/components/HomeFeed.tsx#L729) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:730](../../mobile/src/components/HomeFeed.tsx#L730) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:731](../../mobile/src/components/HomeFeed.tsx#L731) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:732](../../mobile/src/components/HomeFeed.tsx#L732) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:755](../../mobile/src/components/HomeFeed.tsx#L755) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:757](../../mobile/src/components/HomeFeed.tsx#L757) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:774](../../mobile/src/components/HomeFeed.tsx#L774) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:778](../../mobile/src/components/HomeFeed.tsx#L778) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:788](../../mobile/src/components/HomeFeed.tsx#L788) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:806](../../mobile/src/components/HomeFeed.tsx#L806) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:807](../../mobile/src/components/HomeFeed.tsx#L807) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:815](../../mobile/src/components/HomeFeed.tsx#L815) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:833](../../mobile/src/components/HomeFeed.tsx#L833) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:835](../../mobile/src/components/HomeFeed.tsx#L835) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:853](../../mobile/src/components/HomeFeed.tsx#L853) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:871](../../mobile/src/components/HomeFeed.tsx#L871) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:873](../../mobile/src/components/HomeFeed.tsx#L873) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:888](../../mobile/src/components/HomeFeed.tsx#L888) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:889](../../mobile/src/components/HomeFeed.tsx#L889) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:902](../../mobile/src/components/HomeFeed.tsx#L902) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:903](../../mobile/src/components/HomeFeed.tsx#L903) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:919](../../mobile/src/components/HomeFeed.tsx#L919) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:921](../../mobile/src/components/HomeFeed.tsx#L921) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:947](../../mobile/src/components/HomeFeed.tsx#L947) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:953](../../mobile/src/components/HomeFeed.tsx#L953) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:954](../../mobile/src/components/HomeFeed.tsx#L954) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:980](../../mobile/src/components/HomeFeed.tsx#L980) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:982](../../mobile/src/components/HomeFeed.tsx#L982) |
| `JuzPost` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:1001](../../mobile/src/components/HomeFeed.tsx#L1001) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1004](../../mobile/src/components/HomeFeed.tsx#L1004) |
| `KahfPost` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:1015](../../mobile/src/components/HomeFeed.tsx#L1015) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:1017](../../mobile/src/components/HomeFeed.tsx#L1017) |
| `PrayerPost` | افتح مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1033](../../mobile/src/components/HomeFeed.tsx#L1033) |
|  | مواقيت الصلاة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1036](../../mobile/src/components/HomeFeed.tsx#L1036) |
|  | القبلة | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1037](../../mobile/src/components/HomeFeed.tsx#L1037) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1087](../../mobile/src/components/HomeFeed.tsx#L1087) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1090](../../mobile/src/components/HomeFeed.tsx#L1090) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1103](../../mobile/src/components/HomeFeed.tsx#L1103) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1105](../../mobile/src/components/HomeFeed.tsx#L1105) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1110](../../mobile/src/components/HomeFeed.tsx#L1110) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1113](../../mobile/src/components/HomeFeed.tsx#L1113) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1123](../../mobile/src/components/HomeFeed.tsx#L1123) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1125](../../mobile/src/components/HomeFeed.tsx#L1125) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1159](../../mobile/src/components/HomeFeed.tsx#L1159) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1161](../../mobile/src/components/HomeFeed.tsx#L1161) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1174](../../mobile/src/components/HomeFeed.tsx#L1174) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1176](../../mobile/src/components/HomeFeed.tsx#L1176) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1194](../../mobile/src/components/HomeFeed.tsx#L1194) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1197](../../mobile/src/components/HomeFeed.tsx#L1197) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1213](../../mobile/src/components/HomeFeed.tsx#L1213) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1215](../../mobile/src/components/HomeFeed.tsx#L1215) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1236](../../mobile/src/components/HomeFeed.tsx#L1236) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1238](../../mobile/src/components/HomeFeed.tsx#L1238) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1240](../../mobile/src/components/HomeFeed.tsx#L1240) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1270](../../mobile/src/components/HomeFeed.tsx#L1270) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1270](../../mobile/src/components/HomeFeed.tsx#L1270) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1272](../../mobile/src/components/HomeFeed.tsx#L1272) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1311](../../mobile/src/components/HomeFeed.tsx#L1311) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1313](../../mobile/src/components/HomeFeed.tsx#L1313) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1333](../../mobile/src/components/HomeFeed.tsx#L1333) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1335](../../mobile/src/components/HomeFeed.tsx#L1335) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1356](../../mobile/src/components/HomeFeed.tsx#L1356) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1358](../../mobile/src/components/HomeFeed.tsx#L1358) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1395](../../mobile/src/components/HomeFeed.tsx#L1395) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1396](../../mobile/src/components/HomeFeed.tsx#L1396) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1397](../../mobile/src/components/HomeFeed.tsx#L1397) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1398](../../mobile/src/components/HomeFeed.tsx#L1398) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1410](../../mobile/src/components/HomeFeed.tsx#L1410) |
| `HadithTermPost` | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1443](../../mobile/src/components/HomeFeed.tsx#L1443) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1444](../../mobile/src/components/HomeFeed.tsx#L1444) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1458](../../mobile/src/components/HomeFeed.tsx#L1458) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1459](../../mobile/src/components/HomeFeed.tsx#L1459) |
| `Feed` | (review) | [المصحف](read.md) | [components/HomeFeed.tsx:1714](../../mobile/src/components/HomeFeed.tsx#L1714) |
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
