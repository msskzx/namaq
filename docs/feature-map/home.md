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
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:140](../../mobile/src/components/BattleView.tsx#L140) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:166](../../mobile/src/components/BattleView.tsx#L166) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:167](../../mobile/src/components/BattleView.tsx#L167) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:40](../../mobile/src/components/BookShelf.tsx#L40) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:63](../../mobile/src/components/FortyHadith.tsx#L63) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:67](../../mobile/src/components/FortyHadith.tsx#L67) |
| `MemorizeCell` | تابع الحفظ، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:329](../../mobile/src/components/HomeFeed.tsx#L329) |
| `KahfCell` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:333](../../mobile/src/components/HomeFeed.tsx#L333) |
| `JuzCell` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:341](../../mobile/src/components/HomeFeed.tsx#L341) |
| `ReadingCard` | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:363](../../mobile/src/components/HomeFeed.tsx#L363) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:373](../../mobile/src/components/HomeFeed.tsx#L373) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:390](../../mobile/src/components/HomeFeed.tsx#L390) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:431](../../mobile/src/components/HomeFeed.tsx#L431) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:432](../../mobile/src/components/HomeFeed.tsx#L432) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:432](../../mobile/src/components/HomeFeed.tsx#L432) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:557](../../mobile/src/components/HomeFeed.tsx#L557) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:585](../../mobile/src/components/HomeFeed.tsx#L585) |
|  | افتح الجواب كاملًا | [جواب السؤال](quiz-answer.md) | [components/HomeFeed.tsx:591](../../mobile/src/components/HomeFeed.tsx#L591) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:592](../../mobile/src/components/HomeFeed.tsx#L592) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:615](../../mobile/src/components/HomeFeed.tsx#L615) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:616](../../mobile/src/components/HomeFeed.tsx#L616) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:631](../../mobile/src/components/HomeFeed.tsx#L631) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:633](../../mobile/src/components/HomeFeed.tsx#L633) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:665](../../mobile/src/components/HomeFeed.tsx#L665) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:666](../../mobile/src/components/HomeFeed.tsx#L666) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:696](../../mobile/src/components/HomeFeed.tsx#L696) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:697](../../mobile/src/components/HomeFeed.tsx#L697) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:712](../../mobile/src/components/HomeFeed.tsx#L712) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:714](../../mobile/src/components/HomeFeed.tsx#L714) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:729](../../mobile/src/components/HomeFeed.tsx#L729) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:731](../../mobile/src/components/HomeFeed.tsx#L731) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:735](../../mobile/src/components/HomeFeed.tsx#L735) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:755](../../mobile/src/components/HomeFeed.tsx#L755) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:757](../../mobile/src/components/HomeFeed.tsx#L757) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:781](../../mobile/src/components/HomeFeed.tsx#L781) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:783](../../mobile/src/components/HomeFeed.tsx#L783) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:804](../../mobile/src/components/HomeFeed.tsx#L804) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:809](../../mobile/src/components/HomeFeed.tsx#L809) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:838](../../mobile/src/components/HomeFeed.tsx#L838) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:852](../../mobile/src/components/HomeFeed.tsx#L852) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:853](../../mobile/src/components/HomeFeed.tsx#L853) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:854](../../mobile/src/components/HomeFeed.tsx#L854) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:855](../../mobile/src/components/HomeFeed.tsx#L855) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:876](../../mobile/src/components/HomeFeed.tsx#L876) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:877](../../mobile/src/components/HomeFeed.tsx#L877) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:902](../../mobile/src/components/HomeFeed.tsx#L902) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:906](../../mobile/src/components/HomeFeed.tsx#L906) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:916](../../mobile/src/components/HomeFeed.tsx#L916) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:935](../../mobile/src/components/HomeFeed.tsx#L935) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:936](../../mobile/src/components/HomeFeed.tsx#L936) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:944](../../mobile/src/components/HomeFeed.tsx#L944) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:965](../../mobile/src/components/HomeFeed.tsx#L965) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:967](../../mobile/src/components/HomeFeed.tsx#L967) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:972](../../mobile/src/components/HomeFeed.tsx#L972) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:987](../../mobile/src/components/HomeFeed.tsx#L987) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:989](../../mobile/src/components/HomeFeed.tsx#L989) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1006](../../mobile/src/components/HomeFeed.tsx#L1006) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1008](../../mobile/src/components/HomeFeed.tsx#L1008) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1025](../../mobile/src/components/HomeFeed.tsx#L1025) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1026](../../mobile/src/components/HomeFeed.tsx#L1026) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1028](../../mobile/src/components/HomeFeed.tsx#L1028) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1029](../../mobile/src/components/HomeFeed.tsx#L1029) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1040](../../mobile/src/components/HomeFeed.tsx#L1040) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1041](../../mobile/src/components/HomeFeed.tsx#L1041) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1044](../../mobile/src/components/HomeFeed.tsx#L1044) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1047](../../mobile/src/components/HomeFeed.tsx#L1047) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1061](../../mobile/src/components/HomeFeed.tsx#L1061) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1064](../../mobile/src/components/HomeFeed.tsx#L1064) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1093](../../mobile/src/components/HomeFeed.tsx#L1093) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1100](../../mobile/src/components/HomeFeed.tsx#L1100) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1101](../../mobile/src/components/HomeFeed.tsx#L1101) |
| `StoryPost` | افتح ‹› | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1133](../../mobile/src/components/HomeFeed.tsx#L1133) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1134](../../mobile/src/components/HomeFeed.tsx#L1134) |
| `PrayerPost` | افتح مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1154](../../mobile/src/components/HomeFeed.tsx#L1154) |
|  | مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1157](../../mobile/src/components/HomeFeed.tsx#L1157) |
|  | القبلة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1158](../../mobile/src/components/HomeFeed.tsx#L1158) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1208](../../mobile/src/components/HomeFeed.tsx#L1208) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1211](../../mobile/src/components/HomeFeed.tsx#L1211) |
| `ScenePost` | افتح مشهد ‹› | [المشهد](scene.md) | [components/HomeFeed.tsx:1226](../../mobile/src/components/HomeFeed.tsx#L1226) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1228](../../mobile/src/components/HomeFeed.tsx#L1228) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1243](../../mobile/src/components/HomeFeed.tsx#L1243) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1244](../../mobile/src/components/HomeFeed.tsx#L1244) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1248](../../mobile/src/components/HomeFeed.tsx#L1248) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1280](../../mobile/src/components/HomeFeed.tsx#L1280) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1282](../../mobile/src/components/HomeFeed.tsx#L1282) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1296](../../mobile/src/components/HomeFeed.tsx#L1296) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1298](../../mobile/src/components/HomeFeed.tsx#L1298) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1344](../../mobile/src/components/HomeFeed.tsx#L1344) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1347](../../mobile/src/components/HomeFeed.tsx#L1347) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1364](../../mobile/src/components/HomeFeed.tsx#L1364) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1367](../../mobile/src/components/HomeFeed.tsx#L1367) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1393](../../mobile/src/components/HomeFeed.tsx#L1393) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1395](../../mobile/src/components/HomeFeed.tsx#L1395) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1417](../../mobile/src/components/HomeFeed.tsx#L1417) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1417](../../mobile/src/components/HomeFeed.tsx#L1417) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1419](../../mobile/src/components/HomeFeed.tsx#L1419) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1443](../../mobile/src/components/HomeFeed.tsx#L1443) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1445](../../mobile/src/components/HomeFeed.tsx#L1445) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1467](../../mobile/src/components/HomeFeed.tsx#L1467) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1469](../../mobile/src/components/HomeFeed.tsx#L1469) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1492](../../mobile/src/components/HomeFeed.tsx#L1492) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1493](../../mobile/src/components/HomeFeed.tsx#L1493) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1536](../../mobile/src/components/HomeFeed.tsx#L1536) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1537](../../mobile/src/components/HomeFeed.tsx#L1537) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1538](../../mobile/src/components/HomeFeed.tsx#L1538) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1539](../../mobile/src/components/HomeFeed.tsx#L1539) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1553](../../mobile/src/components/HomeFeed.tsx#L1553) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1591](../../mobile/src/components/HomeFeed.tsx#L1591) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1591](../../mobile/src/components/HomeFeed.tsx#L1591) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1592](../../mobile/src/components/HomeFeed.tsx#L1592) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1608](../../mobile/src/components/HomeFeed.tsx#L1608) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1610](../../mobile/src/components/HomeFeed.tsx#L1610) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1753](../../mobile/src/components/HomeFeed.tsx#L1753) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1754](../../mobile/src/components/HomeFeed.tsx#L1754) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1764](../../mobile/src/components/HomeFeed.tsx#L1764) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1764](../../mobile/src/components/HomeFeed.tsx#L1764) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1765](../../mobile/src/components/HomeFeed.tsx#L1765) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1776](../../mobile/src/components/HomeFeed.tsx#L1776) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1792](../../mobile/src/components/HomeFeed.tsx#L1792) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1803](../../mobile/src/components/HomeFeed.tsx#L1803) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1805](../../mobile/src/components/HomeFeed.tsx#L1805) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1821](../../mobile/src/components/HomeFeed.tsx#L1821) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1823](../../mobile/src/components/HomeFeed.tsx#L1823) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1839](../../mobile/src/components/HomeFeed.tsx#L1839) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1840](../../mobile/src/components/HomeFeed.tsx#L1840) |
| `SECTIONS` | القرآن | [القرآن](quran.md) | [components/HomeSections.tsx:12](../../mobile/src/components/HomeSections.tsx#L12) |
|  | الحديث | [الحديث](hadith.md) | [components/HomeSections.tsx:13](../../mobile/src/components/HomeSections.tsx#L13) |
|  | التراجم | [التراجم](tarajim.md) | [components/HomeSections.tsx:14](../../mobile/src/components/HomeSections.tsx#L14) |
|  | المشاهد | [المشاهد](scenes.md) | [components/HomeSections.tsx:15](../../mobile/src/components/HomeSections.tsx#L15) |
|  | الاختبارات | [الاختبارات](quizzes.md) | [components/HomeSections.tsx:16](../../mobile/src/components/HomeSections.tsx#L16) |
|  | الأدوات | [الأدوات](tools.md) | [components/HomeSections.tsx:17](../../mobile/src/components/HomeSections.tsx#L17) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:57](../../mobile/src/components/NasabTree.tsx#L57) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:168](../../mobile/src/components/PersonView.tsx#L168) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:309](../../mobile/src/components/PersonView.tsx#L309) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:334](../../mobile/src/components/PersonView.tsx#L334) |
| `PersonPage` | افتح خريطة أماكنه | [خريطة أماكنه](person-map.md) | [components/PersonView.tsx:372](../../mobile/src/components/PersonView.tsx#L372) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:374](../../mobile/src/components/PersonView.tsx#L374) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:375](../../mobile/src/components/PersonView.tsx#L375) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:376](../../mobile/src/components/PersonView.tsx#L376) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:415](../../mobile/src/components/PersonView.tsx#L415) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:431](../../mobile/src/components/PersonView.tsx#L431) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:116](../../mobile/src/components/QuizCompare.tsx#L116) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:191](../../mobile/src/components/QuizTree.tsx#L191) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (watch) | [مشاهدة الحديث](watch.md) | [components/StoryView.tsx:35](../../mobile/src/components/StoryView.tsx#L35) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:46](../../mobile/src/components/StoryView.tsx#L46) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:93](../../mobile/src/components/StoryView.tsx#L93) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:104](../../mobile/src/components/StoryView.tsx#L104) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:32](../../mobile/src/components/TermSheet.tsx#L32) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:90](../../mobile/src/components/TiesChain.tsx#L90) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:183](../../mobile/src/components/battles/BattleParts.tsx#L183) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:36](../../mobile/src/components/tarajim/PersonCards.tsx#L36) |
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:77](../../mobile/src/components/tarajim/PersonPlaces.tsx#L77) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:79](../../mobile/src/components/tarajim/PersonPlaces.tsx#L79) |
| `PersonPlaces` | (onPin) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:96](../../mobile/src/components/tarajim/PersonPlaces.tsx#L96) |
|  | (onPin) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:96](../../mobile/src/components/tarajim/PersonPlaces.tsx#L96) |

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
