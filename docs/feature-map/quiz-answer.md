# جواب السؤال

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/quiz-answer.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["جواب السؤال"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["سؤال من البحث"]) --> me
  in2(["عادت إليك"]) --> me
  in3(["العلم"]) --> me
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"MoreMenu"}}
  me -.-> sheet2{{"NameSheet"}}
  me -.-> sheet3{{"PassageMenu"}}
  me -.-> sheet4{{"PersonSheet"}}
  me -.-> sheet5{{"SurahSheet"}}
  me -.-> sheet6{{"TieSheet"}}
  me -.-> sheet7{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihReport` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:286](../../mobile/src/components/Adhkar.tsx#L286) |
| `OtherNarrations` | ‹›، ‹›، يفتح الحديث | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:318](../../mobile/src/components/Adhkar.tsx#L318) |
| `DhikrCard` | افتح تفاصيل الذكر | [تفاصيل الذكر](dhikr-details.md) | [components/Adhkar.tsx:363](../../mobile/src/components/Adhkar.tsx#L363) |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:182](../../mobile/src/components/BattleView.tsx#L182) |
| `MapWays` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:197](../../mobile/src/components/BattleView.tsx#L197) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:198](../../mobile/src/components/BattleView.tsx#L198) |
| `BattleDoors` | (openPart) | [قسم من الغزوة](battle-part.md) | [components/BattleView.tsx:274](../../mobile/src/components/BattleView.tsx#L274) |
|  | قصصها | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:283](../../mobile/src/components/BattleView.tsx#L283) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:63](../../mobile/src/components/FortyHadith.tsx#L63) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:67](../../mobile/src/components/FortyHadith.tsx#L67) |
| `ForgottenPost` | افتح الآية في المصحف | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:437](../../mobile/src/components/HomeFeed.tsx#L437) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:438](../../mobile/src/components/HomeFeed.tsx#L438) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:562](../../mobile/src/components/HomeFeed.tsx#L562) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:590](../../mobile/src/components/HomeFeed.tsx#L590) |
|  | افتح الجواب كاملًا | [جواب السؤال](quiz-answer.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:597](../../mobile/src/components/HomeFeed.tsx#L597) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:60](../../mobile/src/components/NasabTree.tsx#L60) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:170](../../mobile/src/components/PersonView.tsx#L170) |
| `PersonBattles` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:341](../../mobile/src/components/PersonView.tsx#L341) |
| `usePersonParts` | افتح خريطة أماكنه | [الغزوات والمعارك](atlas.md) | [components/PersonView.tsx:385](../../mobile/src/components/PersonView.tsx#L385) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:387](../../mobile/src/components/PersonView.tsx#L387) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:388](../../mobile/src/components/PersonView.tsx#L388) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:389](../../mobile/src/components/PersonView.tsx#L389) |
|  | (openPart) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:394](../../mobile/src/components/PersonView.tsx#L394) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:410](../../mobile/src/components/PersonView.tsx#L410) |
|  | نسبه | [النسب](nasab.md) | [components/PersonView.tsx:421](../../mobile/src/components/PersonView.tsx#L421) |
|  | افتح نسبه | [النسب](nasab.md) | [components/PersonView.tsx:423](../../mobile/src/components/PersonView.tsx#L423) |
|  | ألقابه | [ألقابه](person-titles.md) | [components/PersonView.tsx:427](../../mobile/src/components/PersonView.tsx#L427) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:431](../../mobile/src/components/PersonView.tsx#L431) |
| `PersonPage` | ({ parts, sheet }) | [الغزوات والمعارك](atlas.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [الكتاب](book.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [المناقب](virtues.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [حياتهم معًا](life.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [النسب](nasab.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [ألقابه](person-titles.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
|  | ({ parts, sheet }) | [الصلات](ties.md) | [components/PersonView.tsx:477](../../mobile/src/components/PersonView.tsx#L477) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:118](../../mobile/src/components/QuizCompare.tsx#L118) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:179](../../mobile/src/components/QuizTree.tsx#L179) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:66](../../mobile/src/components/Sahih.tsx#L66) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (watch) | [مشاهدة الحديث](watch.md) | [components/StoryView.tsx:39](../../mobile/src/components/StoryView.tsx#L39) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:50](../../mobile/src/components/StoryView.tsx#L50) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:101](../../mobile/src/components/StoryView.tsx#L101) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:113](../../mobile/src/components/StoryView.tsx#L113) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:32](../../mobile/src/components/TermSheet.tsx#L32) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:193](../../mobile/src/components/battles/BattleParts.tsx#L193) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `NameChips` | ‹›، نصه في الكتاب | [ألقابه](person-titles.md) | [components/tarajim/NameChips.tsx:44](../../mobile/src/components/tarajim/NameChips.tsx#L44) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:36](../../mobile/src/components/tarajim/PersonCards.tsx#L36) |
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:79](../../mobile/src/components/tarajim/PersonPlaces.tsx#L79) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:81](../../mobile/src/components/tarajim/PersonPlaces.tsx#L81) |
| `PersonPlaces` | (onPin) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:98](../../mobile/src/components/tarajim/PersonPlaces.tsx#L98) |
|  | (onPin) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:98](../../mobile/src/components/tarajim/PersonPlaces.tsx#L98) |
| `QuizAnswerScreen` | (back) | [الاختبارات](quizzes.md) | [screens/quizAnswer.tsx:21](../../mobile/src/screens/quizAnswer.tsx#L21) |
|  | اختبر نفسك | [الاختبارات](quizzes.md) | [screens/quizAnswer.tsx:25](../../mobile/src/screens/quizAnswer.tsx#L25) |

## Sheets

- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `PassageMenu`
- `PersonSheet`
- `SurahSheet`
- `TieSheet`
- `VideoSheet`
