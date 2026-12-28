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
| `KahfRow` | اقرأ سورة الكهف | [المصحف](read.md) | [components/HomeFeed.tsx:326](../../mobile/src/components/HomeFeed.tsx#L326) |
| `JuzRow` | اقرأ ‹›، جزء اليوم | [المصحف](read.md) | [components/HomeFeed.tsx:337](../../mobile/src/components/HomeFeed.tsx#L337) |
| `ReadingCard` | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:363](../../mobile/src/components/HomeFeed.tsx#L363) |
| `ContinueReading` | افتح المصحف ‹›، سورة ‹› | [المصحف](read.md) | [components/HomeFeed.tsx:372](../../mobile/src/components/HomeFeed.tsx#L372) |
|  | افتح القرآن | [القرآن](quran.md) | [components/HomeFeed.tsx:375](../../mobile/src/components/HomeFeed.tsx#L375) |
| `FeedPairPost` | افتح الآيات المتشابهة | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:388](../../mobile/src/components/HomeFeed.tsx#L388) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:429](../../mobile/src/components/HomeFeed.tsx#L429) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:430](../../mobile/src/components/HomeFeed.tsx#L430) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:430](../../mobile/src/components/HomeFeed.tsx#L430) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:555](../../mobile/src/components/HomeFeed.tsx#L555) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:583](../../mobile/src/components/HomeFeed.tsx#L583) |
|  | افتح الجواب كاملًا | [جواب السؤال](quiz-answer.md) | [components/HomeFeed.tsx:589](../../mobile/src/components/HomeFeed.tsx#L589) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:613](../../mobile/src/components/HomeFeed.tsx#L613) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:614](../../mobile/src/components/HomeFeed.tsx#L614) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:629](../../mobile/src/components/HomeFeed.tsx#L629) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:631](../../mobile/src/components/HomeFeed.tsx#L631) |
| `NamePost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:663](../../mobile/src/components/HomeFeed.tsx#L663) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:664](../../mobile/src/components/HomeFeed.tsx#L664) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:694](../../mobile/src/components/HomeFeed.tsx#L694) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:695](../../mobile/src/components/HomeFeed.tsx#L695) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:710](../../mobile/src/components/HomeFeed.tsx#L710) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:712](../../mobile/src/components/HomeFeed.tsx#L712) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:727](../../mobile/src/components/HomeFeed.tsx#L727) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:729](../../mobile/src/components/HomeFeed.tsx#L729) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:733](../../mobile/src/components/HomeFeed.tsx#L733) |
| `GroupPost` | ارسم الصلة بينهم | [شبكة الصلات](between.md) | [components/HomeFeed.tsx:753](../../mobile/src/components/HomeFeed.tsx#L753) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:755](../../mobile/src/components/HomeFeed.tsx#L755) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:779](../../mobile/src/components/HomeFeed.tsx#L779) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:781](../../mobile/src/components/HomeFeed.tsx#L781) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:802](../../mobile/src/components/HomeFeed.tsx#L802) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:807](../../mobile/src/components/HomeFeed.tsx#L807) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:836](../../mobile/src/components/HomeFeed.tsx#L836) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:850](../../mobile/src/components/HomeFeed.tsx#L850) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:851](../../mobile/src/components/HomeFeed.tsx#L851) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:852](../../mobile/src/components/HomeFeed.tsx#L852) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:853](../../mobile/src/components/HomeFeed.tsx#L853) |
| `BattlePost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:874](../../mobile/src/components/HomeFeed.tsx#L874) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:875](../../mobile/src/components/HomeFeed.tsx#L875) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:900](../../mobile/src/components/HomeFeed.tsx#L900) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:904](../../mobile/src/components/HomeFeed.tsx#L904) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:914](../../mobile/src/components/HomeFeed.tsx#L914) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:933](../../mobile/src/components/HomeFeed.tsx#L933) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:934](../../mobile/src/components/HomeFeed.tsx#L934) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:942](../../mobile/src/components/HomeFeed.tsx#L942) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:963](../../mobile/src/components/HomeFeed.tsx#L963) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:965](../../mobile/src/components/HomeFeed.tsx#L965) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:970](../../mobile/src/components/HomeFeed.tsx#L970) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:985](../../mobile/src/components/HomeFeed.tsx#L985) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:987](../../mobile/src/components/HomeFeed.tsx#L987) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1004](../../mobile/src/components/HomeFeed.tsx#L1004) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1006](../../mobile/src/components/HomeFeed.tsx#L1006) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1023](../../mobile/src/components/HomeFeed.tsx#L1023) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1024](../../mobile/src/components/HomeFeed.tsx#L1024) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1026](../../mobile/src/components/HomeFeed.tsx#L1026) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1027](../../mobile/src/components/HomeFeed.tsx#L1027) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1038](../../mobile/src/components/HomeFeed.tsx#L1038) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1039](../../mobile/src/components/HomeFeed.tsx#L1039) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1042](../../mobile/src/components/HomeFeed.tsx#L1042) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1045](../../mobile/src/components/HomeFeed.tsx#L1045) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1059](../../mobile/src/components/HomeFeed.tsx#L1059) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1062](../../mobile/src/components/HomeFeed.tsx#L1062) |
| `TreeFeedPost` | افتح متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:1091](../../mobile/src/components/HomeFeed.tsx#L1091) |
| `SavedAyahPost` | افتح المحفوظات | [مدونتي](library.md) | [components/HomeFeed.tsx:1098](../../mobile/src/components/HomeFeed.tsx#L1098) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1099](../../mobile/src/components/HomeFeed.tsx#L1099) |
| `StoryPost` | افتح ‹› | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1131](../../mobile/src/components/HomeFeed.tsx#L1131) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1132](../../mobile/src/components/HomeFeed.tsx#L1132) |
| `PrayerPost` | افتح مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1152](../../mobile/src/components/HomeFeed.tsx#L1152) |
|  | مواقيت الصلاة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1155](../../mobile/src/components/HomeFeed.tsx#L1155) |
|  | القبلة | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1156](../../mobile/src/components/HomeFeed.tsx#L1156) |
| `BooksPost` | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1206](../../mobile/src/components/HomeFeed.tsx#L1206) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1209](../../mobile/src/components/HomeFeed.tsx#L1209) |
| `ScenePost` | افتح مشهد ‹› | [المشهد](scene.md) | [components/HomeFeed.tsx:1224](../../mobile/src/components/HomeFeed.tsx#L1224) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1226](../../mobile/src/components/HomeFeed.tsx#L1226) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1241](../../mobile/src/components/HomeFeed.tsx#L1241) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1242](../../mobile/src/components/HomeFeed.tsx#L1242) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1246](../../mobile/src/components/HomeFeed.tsx#L1246) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1278](../../mobile/src/components/HomeFeed.tsx#L1278) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1280](../../mobile/src/components/HomeFeed.tsx#L1280) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1294](../../mobile/src/components/HomeFeed.tsx#L1294) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1296](../../mobile/src/components/HomeFeed.tsx#L1296) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1342](../../mobile/src/components/HomeFeed.tsx#L1342) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1345](../../mobile/src/components/HomeFeed.tsx#L1345) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1362](../../mobile/src/components/HomeFeed.tsx#L1362) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1391](../../mobile/src/components/HomeFeed.tsx#L1391) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1393](../../mobile/src/components/HomeFeed.tsx#L1393) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1415](../../mobile/src/components/HomeFeed.tsx#L1415) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1415](../../mobile/src/components/HomeFeed.tsx#L1415) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1417](../../mobile/src/components/HomeFeed.tsx#L1417) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1441](../../mobile/src/components/HomeFeed.tsx#L1441) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1443](../../mobile/src/components/HomeFeed.tsx#L1443) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1465](../../mobile/src/components/HomeFeed.tsx#L1465) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1467](../../mobile/src/components/HomeFeed.tsx#L1467) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1490](../../mobile/src/components/HomeFeed.tsx#L1490) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1491](../../mobile/src/components/HomeFeed.tsx#L1491) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1534](../../mobile/src/components/HomeFeed.tsx#L1534) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1535](../../mobile/src/components/HomeFeed.tsx#L1535) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1536](../../mobile/src/components/HomeFeed.tsx#L1536) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1537](../../mobile/src/components/HomeFeed.tsx#L1537) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1551](../../mobile/src/components/HomeFeed.tsx#L1551) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1589](../../mobile/src/components/HomeFeed.tsx#L1589) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1589](../../mobile/src/components/HomeFeed.tsx#L1589) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1590](../../mobile/src/components/HomeFeed.tsx#L1590) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1606](../../mobile/src/components/HomeFeed.tsx#L1606) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1608](../../mobile/src/components/HomeFeed.tsx#L1608) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1751](../../mobile/src/components/HomeFeed.tsx#L1751) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1752](../../mobile/src/components/HomeFeed.tsx#L1752) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1762](../../mobile/src/components/HomeFeed.tsx#L1762) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1762](../../mobile/src/components/HomeFeed.tsx#L1762) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1763](../../mobile/src/components/HomeFeed.tsx#L1763) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1774](../../mobile/src/components/HomeFeed.tsx#L1774) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1790](../../mobile/src/components/HomeFeed.tsx#L1790) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1801](../../mobile/src/components/HomeFeed.tsx#L1801) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1803](../../mobile/src/components/HomeFeed.tsx#L1803) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1819](../../mobile/src/components/HomeFeed.tsx#L1819) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1821](../../mobile/src/components/HomeFeed.tsx#L1821) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1837](../../mobile/src/components/HomeFeed.tsx#L1837) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1838](../../mobile/src/components/HomeFeed.tsx#L1838) |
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
