# مدونتي

`mobile/src/app/(tabs)/(home)/library.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مدونتي"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الاختبارات"]) --> me
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"DoubtedSheet"}}
  me -.-> sheet2{{"LifeSheet"}}
  me -.-> sheet3{{"NoteSheet"}}
  me -.-> sheet4{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DarkSeaActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/DarkSea.tsx:229](../../mobile/src/components/DarkSea.tsx#L229) |
|  | افتح ‹› في المصحف | [المصحف](read.md) | [components/DarkSea.tsx:230](../../mobile/src/components/DarkSea.tsx#L230) |
| `EventPlaces` | ‹›:‹› | [المصحف](read.md) | [components/EventPlaces.tsx:92](../../mobile/src/components/EventPlaces.tsx#L92) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:106](../../mobile/src/components/EventPlaces.tsx#L106) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:116](../../mobile/src/components/EventPlaces.tsx#L116) |
| `useHomeCards` | (onPress) | [المصحف](read.md) | [components/HomeCards.tsx:80](../../mobile/src/components/HomeCards.tsx#L80) |
|  | (onPress) | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:80](../../mobile/src/components/HomeCards.tsx#L80) |
|  | (onPress) | [مقارنة السور](compare.md) | [components/HomeCards.tsx:80](../../mobile/src/components/HomeCards.tsx#L80) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeCards.tsx:99](../../mobile/src/components/HomeCards.tsx#L99) |
|  | افتح المقارنة | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:102](../../mobile/src/components/HomeCards.tsx#L102) |
|  | افتح المقارنة | [مقارنة السور](compare.md) | [components/HomeCards.tsx:102](../../mobile/src/components/HomeCards.tsx#L102) |
|  | افتح المقارنة | [المصحف](read.md) | [components/HomeCards.tsx:102](../../mobile/src/components/HomeCards.tsx#L102) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeCards.tsx:106](../../mobile/src/components/HomeCards.tsx#L106) |
|  | (onPick) | [المصحف](read.md) | [components/HomeCards.tsx:109](../../mobile/src/components/HomeCards.tsx#L109) |
|  | (onPick) | [متشابهات القرآن](branches.md) | [components/HomeCards.tsx:109](../../mobile/src/components/HomeCards.tsx#L109) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/HomeCards.tsx:109](../../mobile/src/components/HomeCards.tsx#L109) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:337](../../mobile/src/components/HomeFeed.tsx#L337) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:338](../../mobile/src/components/HomeFeed.tsx#L338) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:338](../../mobile/src/components/HomeFeed.tsx#L338) |
| `TarajimPost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:495](../../mobile/src/components/HomeFeed.tsx#L495) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:497](../../mobile/src/components/HomeFeed.tsx#L497) |
| `TiePost` | ارسم الصلة بين ‹› و‹› | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:514](../../mobile/src/components/HomeFeed.tsx#L514) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:516](../../mobile/src/components/HomeFeed.tsx#L516) |
| `NamePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:534](../../mobile/src/components/HomeFeed.tsx#L534) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:537](../../mobile/src/components/HomeFeed.tsx#L537) |
| `LifePost` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/HomeFeed.tsx:554](../../mobile/src/components/HomeFeed.tsx#L554) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:556](../../mobile/src/components/HomeFeed.tsx#L556) |
| `NasabPost` | افتح نسب ‹› | [النسب](nasab.md) | [components/HomeFeed.tsx:571](../../mobile/src/components/HomeFeed.tsx#L571) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:573](../../mobile/src/components/HomeFeed.tsx#L573) |
| `TiesPost` | افتح ‹›: ‹› | [الصلات](ties.md) | [components/HomeFeed.tsx:587](../../mobile/src/components/HomeFeed.tsx#L587) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:589](../../mobile/src/components/HomeFeed.tsx#L589) |
|  | (onPick) | [الترجمة](person.md) | [components/HomeFeed.tsx:593](../../mobile/src/components/HomeFeed.tsx#L593) |
| `GroupPost` | ارسم الصلة بينهم | [بين عدة أشخاص](between.md) | [components/HomeFeed.tsx:612](../../mobile/src/components/HomeFeed.tsx#L612) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:614](../../mobile/src/components/HomeFeed.tsx#L614) |
| `LivesPost` | قارن حياة ‹› و‹› | [حياتهم جنبًا إلى جنب](life.md) | [components/HomeFeed.tsx:632](../../mobile/src/components/HomeFeed.tsx#L632) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:634](../../mobile/src/components/HomeFeed.tsx#L634) |
| `MeetPost` | افتح النسب | [النسب](nasab.md) | [components/HomeFeed.tsx:650](../../mobile/src/components/HomeFeed.tsx#L650) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:653](../../mobile/src/components/HomeFeed.tsx#L653) |
| `RingPost` | (go) | [الترجمة](person.md) | [components/HomeFeed.tsx:674](../../mobile/src/components/HomeFeed.tsx#L674) |
|  | (open) | [الترجمة](person.md) | [components/HomeFeed.tsx:688](../../mobile/src/components/HomeFeed.tsx#L688) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:689](../../mobile/src/components/HomeFeed.tsx#L689) |
|  | افتح التراجم | [التراجم](tarajim.md) | [components/HomeFeed.tsx:689](../../mobile/src/components/HomeFeed.tsx#L689) |
|  | (open) | [الصلات](ties.md) | [components/HomeFeed.tsx:690](../../mobile/src/components/HomeFeed.tsx#L690) |
|  | (open) | [كل التراجم](people.md) | [components/HomeFeed.tsx:691](../../mobile/src/components/HomeFeed.tsx#L691) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:692](../../mobile/src/components/HomeFeed.tsx#L692) |
| `BattlePost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:715](../../mobile/src/components/HomeFeed.tsx#L715) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](battles.md) | [components/HomeFeed.tsx:717](../../mobile/src/components/HomeFeed.tsx#L717) |
| `BattleYearPost` | (toYear) | [الأطلس](atlas.md) | [components/HomeFeed.tsx:734](../../mobile/src/components/HomeFeed.tsx#L734) |
|  | افتح الأطلس | [الأطلس](atlas.md) | [components/HomeFeed.tsx:738](../../mobile/src/components/HomeFeed.tsx#L738) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:748](../../mobile/src/components/HomeFeed.tsx#L748) |
| `ArmiesPost` | افتح الغزوات والمعارك | [الغزوات والمعارك](battles.md) | [components/HomeFeed.tsx:767](../../mobile/src/components/HomeFeed.tsx#L767) |
|  | افتح الغزوات والمعارك | [الغزوات والمعارك](battles.md) | [components/HomeFeed.tsx:768](../../mobile/src/components/HomeFeed.tsx#L768) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:777](../../mobile/src/components/HomeFeed.tsx#L777) |
| `HadithScenePost` | افتح الحديث في ‹› | [رواية الصحيح](hadith-unit.md) | [components/HomeFeed.tsx:795](../../mobile/src/components/HomeFeed.tsx#L795) |
|  | افتح الحديث | [الحديث](hadith.md) | [components/HomeFeed.tsx:797](../../mobile/src/components/HomeFeed.tsx#L797) |
| `OpeningCardPost` | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:815](../../mobile/src/components/HomeFeed.tsx#L815) |
|  | افتح فواتح السور | [فواتح السور](openings.md) | [components/HomeFeed.tsx:817](../../mobile/src/components/HomeFeed.tsx#L817) |
| `OathPost` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:830](../../mobile/src/components/HomeFeed.tsx#L830) |
|  | افتح الأقسام | [الأقسام](oaths.md) | [components/HomeFeed.tsx:832](../../mobile/src/components/HomeFeed.tsx#L832) |
|  | افتح ‹› في المصحف | [المصحف](read.md) | [components/HomeFeed.tsx:834](../../mobile/src/components/HomeFeed.tsx#L834) |
| `SurahAimPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:848](../../mobile/src/components/HomeFeed.tsx#L848) |
|  | افتح سورة ‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:849](../../mobile/src/components/HomeFeed.tsx#L849) |
| `SurahLinkPost` | افتح ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:861](../../mobile/src/components/HomeFeed.tsx#L861) |
|  | افتح ‹› و‹› في ترتيب السور | [ترتيب السور](order.md) | [components/HomeFeed.tsx:862](../../mobile/src/components/HomeFeed.tsx#L862) |
| `EventPost` | افتح ‹› في القصة | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:878](../../mobile/src/components/HomeFeed.tsx#L878) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:880](../../mobile/src/components/HomeFeed.tsx#L880) |
| `StoryPost` | (open) | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:960](../../mobile/src/components/HomeFeed.tsx#L960) |
|  | افتح قصص الأنبياء | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:962](../../mobile/src/components/HomeFeed.tsx#L962) |
| `ScenePost` | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1085](../../mobile/src/components/HomeFeed.tsx#L1085) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1087](../../mobile/src/components/HomeFeed.tsx#L1087) |
|  | افتح المشاهد | [مشاهد](scenes.md) | [components/HomeFeed.tsx:1092](../../mobile/src/components/HomeFeed.tsx#L1092) |
|  | (onPress) | [المشهد](scene.md) | [components/HomeFeed.tsx:1095](../../mobile/src/components/HomeFeed.tsx#L1095) |
| `SiraPost` | افتح ‹› | [القصة](story.md) | [components/HomeFeed.tsx:1105](../../mobile/src/components/HomeFeed.tsx#L1105) |
|  | افتح قصص السيرة | [قصص السيرة](stories.md) | [components/HomeFeed.tsx:1107](../../mobile/src/components/HomeFeed.tsx#L1107) |
| `RajabPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1141](../../mobile/src/components/HomeFeed.tsx#L1141) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1143](../../mobile/src/components/HomeFeed.tsx#L1143) |
| `HadithPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1156](../../mobile/src/components/HomeFeed.tsx#L1156) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1158](../../mobile/src/components/HomeFeed.tsx#L1158) |
| `SahihPost` | افتح ‹› ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1176](../../mobile/src/components/HomeFeed.tsx#L1176) |
|  | افتح ‹› | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1179](../../mobile/src/components/HomeFeed.tsx#L1179) |
| `RecordedPost` | افتح ‹› | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:1192](../../mobile/src/components/HomeFeed.tsx#L1192) |
|  | (open) | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:1194](../../mobile/src/components/HomeFeed.tsx#L1194) |
| `TermPost` | ‹›: تعريفه وأمثلته | [المصطلح](term.md) | [components/HomeFeed.tsx:1214](../../mobile/src/components/HomeFeed.tsx#L1214) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1216](../../mobile/src/components/HomeFeed.tsx#L1216) |
|  | مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1218](../../mobile/src/components/HomeFeed.tsx#L1218) |
| `GharibPost` | افتح صفحة الآية | [الكلمة](word.md) | [components/HomeFeed.tsx:1250](../../mobile/src/components/HomeFeed.tsx#L1250) |
|  | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1250](../../mobile/src/components/HomeFeed.tsx#L1250) |
|  | افتح ألفاظ القرآن | [ألفاظ القرآن](words.md) | [components/HomeFeed.tsx:1252](../../mobile/src/components/HomeFeed.tsx#L1252) |
| `TuhfaPost` | افتح تحفة الأطفال | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1269](../../mobile/src/components/HomeFeed.tsx#L1269) |
|  | افتح المنظومة | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:1270](../../mobile/src/components/HomeFeed.tsx#L1270) |
| `MomentPost` | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1289](../../mobile/src/components/HomeFeed.tsx#L1289) |
|  | افتح ‹› | [الغزوة](battle.md) | [components/HomeFeed.tsx:1291](../../mobile/src/components/HomeFeed.tsx#L1291) |
| `NOTE_TOPICS` | افتح تفسير السعدي | [الكتاب](book.md) | [components/HomeFeed.tsx:1326](../../mobile/src/components/HomeFeed.tsx#L1326) |
|  | افتح مصطلحات البلاغة | [مصطلحات البلاغة](terms.md) | [components/HomeFeed.tsx:1327](../../mobile/src/components/HomeFeed.tsx#L1327) |
|  | افتح المكتبة | [المكتبة](books.md) | [components/HomeFeed.tsx:1328](../../mobile/src/components/HomeFeed.tsx#L1328) |
|  | افتح القراءات | [القراءات](qiraat.md) | [components/HomeFeed.tsx:1329](../../mobile/src/components/HomeFeed.tsx#L1329) |
| `AyahNotePost` | افتح صفحة الآية، ‹› | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:1341](../../mobile/src/components/HomeFeed.tsx#L1341) |
| `DhikrPost` | افتح الأذكار | [الأدوات والأذكار](utilities.md) | [components/HomeFeed.tsx:1373](../../mobile/src/components/HomeFeed.tsx#L1373) |
|  | افتح الذكر في الأذكار | [الذكر](dhikr.md) | [components/HomeFeed.tsx:1374](../../mobile/src/components/HomeFeed.tsx#L1374) |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:106](../../mobile/src/components/LifeTimeline.tsx#L106) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:106](../../mobile/src/components/LifeTimeline.tsx#L106) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:145](../../mobile/src/components/LifeTimeline.tsx#L145) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:145](../../mobile/src/components/LifeTimeline.tsx#L145) |
| `OpeningRows` | ‹›:1 | [المصحف](read.md) | [components/OpeningRows.tsx:58](../../mobile/src/components/OpeningRows.tsx#L58) |
| `RahmanActions` | افتح مشهد ‹› | [المشهد](scene.md) | [components/RahmanScene.tsx:182](../../mobile/src/components/RahmanScene.tsx#L182) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `TiesChain` | (open) | [الصلات](ties.md) | [components/TiesChain.tsx:135](../../mobile/src/components/TiesChain.tsx#L135) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:113](../../mobile/src/components/battles/BattleParts.tsx#L113) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:119](../../mobile/src/components/scenes/RahmanPage.tsx#L119) |
| `LibraryScreen` | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [المصحف](read.md) | [screens/library.tsx:81](../../mobile/src/screens/library.tsx#L81) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [متشابهات القرآن](branches.md) | [screens/library.tsx:81](../../mobile/src/screens/library.tsx#L81) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [مقارنة السور](compare.md) | [screens/library.tsx:81](../../mobile/src/screens/library.tsx#L81) |
|  | ({ cards, noteCards, savedItems, noteItems, openOf, openAyah, menus }) | [صفحة الآية](ayah.md) | [screens/library.tsx:81](../../mobile/src/screens/library.tsx#L81) |
|  | افتح الآية في المصحف | [المصحف](read.md) | [screens/library.tsx:124](../../mobile/src/screens/library.tsx#L124) |
|  | (back) | [الرئيسية](home.md) | [screens/library.tsx:136](../../mobile/src/screens/library.tsx#L136) |
| `Box` | (onPress) | [الترجمة](person.md) | [screens/nasab.tsx:33](../../mobile/src/screens/nasab.tsx#L33) |

## Sheets

- `CompareTargetsSheet`
- `DoubtedSheet`
- `LifeSheet`
- `NoteSheet`
- `TieSheet`
