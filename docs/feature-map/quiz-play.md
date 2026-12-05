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
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:122](../../mobile/src/components/QuizCompare.tsx#L122) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:189](../../mobile/src/components/QuizLook.tsx#L189) |
| `TreeActions` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:181](../../mobile/src/components/QuizTree.tsx#L181) |
| `SahihHead` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:57](../../mobile/src/components/Sahih.tsx#L57) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:57](../../mobile/src/components/Sahih.tsx#L57) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:116](../../mobile/src/components/battles/BattleParts.tsx#L116) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:89](../../mobile/src/components/stories/StoryParts.tsx#L89) |
| `Box` | (onPress) | [الترجمة](person.md) | [screens/nasab.tsx:35](../../mobile/src/screens/nasab.tsx#L35) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [screens/person.tsx:164](../../mobile/src/screens/person.tsx#L164) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:258](../../mobile/src/screens/person.tsx#L258) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:283](../../mobile/src/screens/person.tsx#L283) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:302](../../mobile/src/screens/person.tsx#L302) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:335](../../mobile/src/screens/person.tsx#L335) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:346](../../mobile/src/screens/person.tsx#L346) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:348](../../mobile/src/screens/person.tsx#L348) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:357](../../mobile/src/screens/person.tsx#L357) |
|  | النسب | [النسب](nasab.md) | [screens/person.tsx:358](../../mobile/src/screens/person.tsx#L358) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:359](../../mobile/src/screens/person.tsx#L359) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:425](../../mobile/src/screens/person.tsx#L425) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/story.tsx:76](../../mobile/src/screens/story.tsx#L76) |

## Sheets

- `LifeSheet`
- `PageSheet`
- `SurahSheet`
- `TieSheet`
