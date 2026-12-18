# العلم

`mobile/src/app/(tabs)/(quizzes)/quiz/science.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["العلم"]
  style me stroke-width:3px
  in0(["الاختبارات"]) --> me
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"SurahSheet"}}
  me -.-> sheet2{{"TieSheet"}}
```

## Ways in

- [الاختبارات](quizzes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:121](../../mobile/src/components/FortyHadith.tsx#L121) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:359](../../mobile/src/components/HomeFeed.tsx#L359) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:360](../../mobile/src/components/HomeFeed.tsx#L360) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:360](../../mobile/src/components/HomeFeed.tsx#L360) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:477](../../mobile/src/components/HomeFeed.tsx#L477) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:482](../../mobile/src/components/HomeFeed.tsx#L482) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
|  | افتح ما يشرح الجواب | [قصص الأنبياء](prophets.md) | [components/HomeFeed.tsx:483](../../mobile/src/components/HomeFeed.tsx#L483) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:28](../../mobile/src/components/NasabTree.tsx#L28) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:155](../../mobile/src/components/PersonView.tsx#L155) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:262](../../mobile/src/components/PersonView.tsx#L262) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:285](../../mobile/src/components/PersonView.tsx#L285) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:302](../../mobile/src/components/PersonView.tsx#L302) |
| `PersonPage` | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:366](../../mobile/src/components/PersonView.tsx#L366) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:380](../../mobile/src/components/PersonView.tsx#L380) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:388](../../mobile/src/components/PersonView.tsx#L388) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:390](../../mobile/src/components/PersonView.tsx#L390) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:399](../../mobile/src/components/PersonView.tsx#L399) |
|  | (onPress) | [الكتاب](book.md) | [components/PersonView.tsx:432](../../mobile/src/components/PersonView.tsx#L432) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:433](../../mobile/src/components/PersonView.tsx#L433) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:443](../../mobile/src/components/PersonView.tsx#L443) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:142](../../mobile/src/components/QuizCompare.tsx#L142) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:197](../../mobile/src/components/QuizLook.tsx#L197) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:224](../../mobile/src/components/QuizTree.tsx#L224) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:68](../../mobile/src/components/Sahih.tsx#L68) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:38](../../mobile/src/components/SahihSaying.tsx#L38) |
| `StoryView` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:68](../../mobile/src/components/StoryView.tsx#L68) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:79](../../mobile/src/components/StoryView.tsx#L79) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:91](../../mobile/src/components/stories/StoryParts.tsx#L91) |
| `ScienceScreen` | (five) | [الاختبار](quiz-play.md) | [screens/quiz/science.tsx:47](../../mobile/src/screens/quiz/science.tsx#L47) |
|  | (back) | [الاختبارات](quizzes.md) | [screens/quiz/science.tsx:50](../../mobile/src/screens/quiz/science.tsx#L50) |

## Sheets

- `LifeSheet`
- `SurahSheet`
- `TieSheet`
