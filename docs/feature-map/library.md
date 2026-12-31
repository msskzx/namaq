# مدونتي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/library.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مدونتي"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["جواب السؤال"]) --> me
  in2(["سؤال من البحث"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["العلم"]) --> me
  in5(["الأدوات"]) --> me
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"LifeSheet"}}
  me -.-> sheet3{{"MoreMenu"}}
  me -.-> sheet4{{"NameSheet"}}
  me -.-> sheet5{{"NoteSheet"}}
  me -.-> sheet6{{"TieSheet"}}
  me -.-> sheet7{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [الأدوات](tools.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `useHomeCards` | (onPress) | [المصحف عند آية](mushaf.md) | [components/HomeCards.tsx:84](../../mobile/src/components/HomeCards.tsx#L84) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:84](../../mobile/src/components/HomeCards.tsx#L84) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/HomeCards.tsx:84](../../mobile/src/components/HomeCards.tsx#L84) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeCards.tsx:103](../../mobile/src/components/HomeCards.tsx#L103) |
|  | افتح المقارنة | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:106](../../mobile/src/components/HomeCards.tsx#L106) |
|  | افتح المقارنة | [مقارنة السور](compare.md) | [components/HomeCards.tsx:106](../../mobile/src/components/HomeCards.tsx#L106) |
|  | افتح المقارنة | [المصحف](read.md) | [components/HomeCards.tsx:106](../../mobile/src/components/HomeCards.tsx#L106) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeCards.tsx:110](../../mobile/src/components/HomeCards.tsx#L110) |
|  | (onPick) | [المصحف عند آية](mushaf.md) | [components/HomeCards.tsx:113](../../mobile/src/components/HomeCards.tsx#L113) |
|  | (onPick) | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:113](../../mobile/src/components/HomeCards.tsx#L113) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/HomeCards.tsx:113](../../mobile/src/components/HomeCards.tsx#L113) |
| `ForgottenPost` | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:437](../../mobile/src/components/HomeFeed.tsx#L437) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
| `TarajimPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:622](../../mobile/src/components/HomeFeed.tsx#L622) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:623](../../mobile/src/components/HomeFeed.tsx#L623) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [العلاقات](between.md) | [components/HomeFeed.tsx:638](../../mobile/src/components/HomeFeed.tsx#L638) |
| `NamePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:672](../../mobile/src/components/HomeFeed.tsx#L672) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:673](../../mobile/src/components/HomeFeed.tsx#L673) |
| `LifePost` | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:703](../../mobile/src/components/HomeFeed.tsx#L703) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:704](../../mobile/src/components/HomeFeed.tsx#L704) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:719](../../mobile/src/components/HomeFeed.tsx#L719) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:721](../../mobile/src/components/HomeFeed.tsx#L721) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:736](../../mobile/src/components/HomeFeed.tsx#L736) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:738](../../mobile/src/components/HomeFeed.tsx#L738) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:742](../../mobile/src/components/HomeFeed.tsx#L742) |
| `GroupPost` | ارسم الصلة بينهم | [العلاقات](between.md) | [components/HomeFeed.tsx:762](../../mobile/src/components/HomeFeed.tsx#L762) |
| `LivesPost` | قارن حياة ‹› | [حياتهم معًا](life.md) | [components/HomeFeed.tsx:790](../../mobile/src/components/HomeFeed.tsx#L790) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:813](../../mobile/src/components/HomeFeed.tsx#L813) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:848](../../mobile/src/components/HomeFeed.tsx#L848) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:861](../../mobile/src/components/HomeFeed.tsx#L861) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:862](../../mobile/src/components/HomeFeed.tsx#L862) |
|  | (openSub) | [الترجمة](person.md) | [components/HomeFeed.tsx:864](../../mobile/src/components/HomeFeed.tsx#L864) |
| `BattlePost` | (open) | [الغزوة](battle.md) | [components/HomeFeed.tsx:886](../../mobile/src/components/HomeFeed.tsx#L886) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:887](../../mobile/src/components/HomeFeed.tsx#L887) |
| `BattleYearPost` | (toYear) | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:912](../../mobile/src/components/HomeFeed.tsx#L912) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:916](../../mobile/src/components/HomeFeed.tsx#L916) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:926](../../mobile/src/components/HomeFeed.tsx#L926) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:945](../../mobile/src/components/HomeFeed.tsx#L945) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:946](../../mobile/src/components/HomeFeed.tsx#L946) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:954](../../mobile/src/components/HomeFeed.tsx#L954) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:975](../../mobile/src/components/HomeFeed.tsx#L975) |
|  | (openSource) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:978](../../mobile/src/components/HomeFeed.tsx#L978) |
|  | (openSource) | [الحديث](hadith.md) | [components/HomeFeed.tsx:978](../../mobile/src/components/HomeFeed.tsx#L978) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:986](../../mobile/src/components/HomeFeed.tsx#L986) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [نوع من فواتح السور](opening-kind.md) | [components/HomeFeed.tsx:1001](../../mobile/src/components/HomeFeed.tsx#L1001) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:1003](../../mobile/src/components/HomeFeed.tsx#L1003) |
| `OathPost` | افتح ‹› في الأقسام | [نوع من الأقسام](oath-part.md) | [components/HomeFeed.tsx:1020](../../mobile/src/components/HomeFeed.tsx#L1020) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:1022](../../mobile/src/components/HomeFeed.tsx#L1022) |
| `SurahAimPost` | (open) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1039](../../mobile/src/components/HomeFeed.tsx#L1039) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1040](../../mobile/src/components/HomeFeed.tsx#L1040) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1042](../../mobile/src/components/HomeFeed.tsx#L1042) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1044](../../mobile/src/components/HomeFeed.tsx#L1044) |
| `SurahLinkPost` | (open) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1056](../../mobile/src/components/HomeFeed.tsx#L1056) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1057](../../mobile/src/components/HomeFeed.tsx#L1057) |
|  | (onPress) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1060](../../mobile/src/components/HomeFeed.tsx#L1060) |
|  | (onOpen) | [ترتيب السور](order.md) | [components/HomeFeed.tsx:1063](../../mobile/src/components/HomeFeed.tsx#L1063) |
| `SurahTopicsPost` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1076](../../mobile/src/components/HomeFeed.tsx#L1076) |
|  | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1077](../../mobile/src/components/HomeFeed.tsx#L1077) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:1080](../../mobile/src/components/HomeFeed.tsx#L1080) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:1149](../../mobile/src/components/HomeFeed.tsx#L1149) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:1150](../../mobile/src/components/HomeFeed.tsx#L1150) |
| `ScenePost` | (show) | [المشهد](scene.md) | [components/HomeFeed.tsx:1242](../../mobile/src/components/HomeFeed.tsx#L1242) |
|  | افتح المشاهد | [المشاهد](scenes.md) | [components/HomeFeed.tsx:1244](../../mobile/src/components/HomeFeed.tsx#L1244) |
| `SiraPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1259](../../mobile/src/components/HomeFeed.tsx#L1259) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1260](../../mobile/src/components/HomeFeed.tsx#L1260) |
|  | (onWatch) | [مشاهدة الحديث](watch.md) | [components/HomeFeed.tsx:1264](../../mobile/src/components/HomeFeed.tsx#L1264) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1298](../../mobile/src/components/HomeFeed.tsx#L1298) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1300](../../mobile/src/components/HomeFeed.tsx#L1300) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1314](../../mobile/src/components/HomeFeed.tsx#L1314) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1316](../../mobile/src/components/HomeFeed.tsx#L1316) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1362](../../mobile/src/components/HomeFeed.tsx#L1362) |
|  | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1365](../../mobile/src/components/HomeFeed.tsx#L1365) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1408](../../mobile/src/components/HomeFeed.tsx#L1408) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1437](../../mobile/src/components/HomeFeed.tsx#L1437) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1439](../../mobile/src/components/HomeFeed.tsx#L1439) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1461](../../mobile/src/components/HomeFeed.tsx#L1461) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1461](../../mobile/src/components/HomeFeed.tsx#L1461) |
|  | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1463](../../mobile/src/components/HomeFeed.tsx#L1463) |
| `LexiconPost` | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1487](../../mobile/src/components/HomeFeed.tsx#L1487) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1489](../../mobile/src/components/HomeFeed.tsx#L1489) |
| `TuhfaPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1511](../../mobile/src/components/HomeFeed.tsx#L1511) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1513](../../mobile/src/components/HomeFeed.tsx#L1513) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1536](../../mobile/src/components/HomeFeed.tsx#L1536) |
|  | افتح الرواية | [رواية من الغزوة](battle-report.md) | [components/HomeFeed.tsx:1537](../../mobile/src/components/HomeFeed.tsx#L1537) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1580](../../mobile/src/components/HomeFeed.tsx#L1580) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1581](../../mobile/src/components/HomeFeed.tsx#L1581) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1582](../../mobile/src/components/HomeFeed.tsx#L1582) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1583](../../mobile/src/components/HomeFeed.tsx#L1583) |
| `openNote` | (tafsir) | [الكتاب](book.md) | [components/HomeFeed.tsx:1587](../../mobile/src/components/HomeFeed.tsx#L1587) |
|  | (balagha) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1588](../../mobile/src/components/HomeFeed.tsx#L1588) |
|  | (irab) | [قسم من الآية](ayah-part.md) | [components/HomeFeed.tsx:1589](../../mobile/src/components/HomeFeed.tsx#L1589) |
|  | (qiraat) | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1590](../../mobile/src/components/HomeFeed.tsx#L1590) |
| `HadithTermPost` | (onPress) | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1642](../../mobile/src/components/HomeFeed.tsx#L1642) |
|  | افتح مصطلحات الحديث | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1642](../../mobile/src/components/HomeFeed.tsx#L1642) |
|  | افتح ‹› | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:1643](../../mobile/src/components/HomeFeed.tsx#L1643) |
| `DhikrPost` | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1665](../../mobile/src/components/HomeFeed.tsx#L1665) |
|  | افتح الأذكار | [القبلة والأذكار](utilities.md) | [components/HomeFeed.tsx:1666](../../mobile/src/components/HomeFeed.tsx#L1666) |
| `SavedPersonPost` | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:1805](../../mobile/src/components/HomeFeed.tsx#L1805) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:1806](../../mobile/src/components/HomeFeed.tsx#L1806) |
| `SavedMukhtarPost` | (onPress) | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1816](../../mobile/src/components/HomeFeed.tsx#L1816) |
|  | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1816](../../mobile/src/components/HomeFeed.tsx#L1816) |
|  | افتح المادة | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:1817](../../mobile/src/components/HomeFeed.tsx#L1817) |
| `SavedMaqayisPost` | افتح المعجم | [المعجم](lexicon.md) | [components/HomeFeed.tsx:1828](../../mobile/src/components/HomeFeed.tsx#L1828) |
| `SavedReportPost` | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1840](../../mobile/src/components/HomeFeed.tsx#L1840) |
|  | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1841](../../mobile/src/components/HomeFeed.tsx#L1841) |
| `SavedMufradatPost` | افتح غريب القرآن | [غريب القرآن](words.md) | [components/HomeFeed.tsx:1857](../../mobile/src/components/HomeFeed.tsx#L1857) |
| `SavedExamplePost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1868](../../mobile/src/components/HomeFeed.tsx#L1868) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1870](../../mobile/src/components/HomeFeed.tsx#L1870) |
| `SavedTuhfaPartPost` | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1886](../../mobile/src/components/HomeFeed.tsx#L1886) |
|  | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1888](../../mobile/src/components/HomeFeed.tsx#L1888) |
| `SavedParagraphPost` | (onPress) | [الكتاب](book.md) | [components/HomeFeed.tsx:1904](../../mobile/src/components/HomeFeed.tsx#L1904) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1904](../../mobile/src/components/HomeFeed.tsx#L1904) |
|  | افتح الفقرة في ‹› | [الكتاب](book.md) | [components/HomeFeed.tsx:1905](../../mobile/src/components/HomeFeed.tsx#L1905) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:20](../../mobile/src/components/LifeColumns.tsx#L20) |
| `LifeColumns` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LifeColumns.tsx:40](../../mobile/src/components/LifeColumns.tsx#L40) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:60](../../mobile/src/components/NasabTree.tsx#L60) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:51](../../mobile/src/components/SahihSaying.tsx#L51) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:90](../../mobile/src/components/TiesChain.tsx#L90) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `NameChips` | ‹›، نصه في الكتاب | [ألقابه](person-titles.md) | [components/tarajim/NameChips.tsx:44](../../mobile/src/components/tarajim/NameChips.tsx#L44) |
| `LibraryScreen` | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف عند آية](mushaf.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [متشابهات القرآن](branches.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [مقارنة السور](compare.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [صفحة الآية](ayah.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف](read.md) | [screens/library.tsx:97](../../mobile/src/screens/library.tsx#L97) |
|  | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [screens/library.tsx:145](../../mobile/src/screens/library.tsx#L145) |
|  | افتح المصحف | [المصحف](read.md) | [screens/library.tsx:160](../../mobile/src/screens/library.tsx#L160) |
|  | تصفّح الرئيسية | [الرئيسية](home.md) | [screens/library.tsx:160](../../mobile/src/screens/library.tsx#L160) |
|  | (back) | [الرئيسية](home.md) | [screens/library.tsx:164](../../mobile/src/screens/library.tsx#L164) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `NoteSheet`
- `TieSheet`
- `VideoSheet`
