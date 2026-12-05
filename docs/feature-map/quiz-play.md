# الاختبار

`mobile/src/app/(tabs)/(quizzes)/quiz/play.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الاختبار"]
  style me stroke-width:3px
  in0(["اختبار مخصص"]) --> me
  in1(["الاختبارات"]) --> me
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"PageSheet"}}
  me -.-> sheet2{{"SurahSheet"}}
  me -.-> sheet3{{"TieSheet"}}
```

## Ways in

- [اختبار مخصص](quiz-solo.md)
- [الاختبارات](quizzes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:26](../../mobile/src/components/NasabTree.tsx#L26) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:161](../../mobile/src/components/PersonView.tsx#L161) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:255](../../mobile/src/components/PersonView.tsx#L255) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:280](../../mobile/src/components/PersonView.tsx#L280) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:299](../../mobile/src/components/PersonView.tsx#L299) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:332](../../mobile/src/components/PersonView.tsx#L332) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:343](../../mobile/src/components/PersonView.tsx#L343) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:345](../../mobile/src/components/PersonView.tsx#L345) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [components/PersonView.tsx:354](../../mobile/src/components/PersonView.tsx#L354) |
|  | النسب | [النسب](nasab.md) | [components/PersonView.tsx:355](../../mobile/src/components/PersonView.tsx#L355) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [components/PersonView.tsx:356](../../mobile/src/components/PersonView.tsx#L356) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:400](../../mobile/src/components/PersonView.tsx#L400) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:122](../../mobile/src/components/QuizCompare.tsx#L122) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:189](../../mobile/src/components/QuizLook.tsx#L189) |
| `TreeActions` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:181](../../mobile/src/components/QuizTree.tsx#L181) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:57](../../mobile/src/components/Sahih.tsx#L57) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:57](../../mobile/src/components/Sahih.tsx#L57) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:71](../../mobile/src/components/StoryView.tsx#L71) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:89](../../mobile/src/components/stories/StoryParts.tsx#L89) |

## Sheets

- `LifeSheet`
- `PageSheet`
- `SurahSheet`
- `TieSheet`
