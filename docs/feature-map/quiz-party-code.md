# غرفة الاختبار الجماعي

`mobile/src/app/quiz/party/[code].tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["غرفة الاختبار الجماعي"]
  style me stroke-width:3px
  in0(["اختبار جماعي"]) --> me
  me -.-> sheet0{{"LeaveSheet"}}
  me -.-> sheet1{{"LifeSheet"}}
  me -.-> sheet2{{"SurahSheet"}}
  me -.-> sheet3{{"TieSheet"}}
```

## Ways in

- [اختبار جماعي](quiz-party.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:106](../../mobile/src/components/LifeTimeline.tsx#L106) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:106](../../mobile/src/components/LifeTimeline.tsx#L106) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:145](../../mobile/src/components/LifeTimeline.tsx#L145) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:145](../../mobile/src/components/LifeTimeline.tsx#L145) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:120](../../mobile/src/components/QuizCompare.tsx#L120) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:182](../../mobile/src/components/QuizLook.tsx#L182) |
| `TreeActions` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:183](../../mobile/src/components/QuizTree.tsx#L183) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:43](../../mobile/src/components/SahihSaying.tsx#L43) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:113](../../mobile/src/components/battles/BattleParts.tsx#L113) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:131](../../mobile/src/components/stories/StoryParts.tsx#L131) |
| `Box` | (onPress) | [الترجمة](person.md) | [screens/nasab.tsx:31](../../mobile/src/screens/nasab.tsx#L31) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:239](../../mobile/src/screens/person.tsx#L239) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:264](../../mobile/src/screens/person.tsx#L264) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:281](../../mobile/src/screens/person.tsx#L281) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:314](../../mobile/src/screens/person.tsx#L314) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:325](../../mobile/src/screens/person.tsx#L325) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:327](../../mobile/src/screens/person.tsx#L327) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:336](../../mobile/src/screens/person.tsx#L336) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:337](../../mobile/src/screens/person.tsx#L337) |
|  | ‹›‹› | [صفحة الآية](ayah.md) | [screens/person.tsx:359](../../mobile/src/screens/person.tsx#L359) |
|  | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:368](../../mobile/src/screens/person.tsx#L368) |
| `QuestionStage` | (onOpen) | [المصحف](read.md) | [screens/quiz/party/code.tsx:363](../../mobile/src/screens/quiz/party/code.tsx#L363) |
|  | (onOpen) | [المصحف](read.md) | [screens/quiz/party/code.tsx:403](../../mobile/src/screens/quiz/party/code.tsx#L403) |
| `FinalResults` | (onOpen) | [المصحف](read.md) | [screens/quiz/party/code.tsx:437](../../mobile/src/screens/quiz/party/code.tsx#L437) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/story.tsx:67](../../mobile/src/screens/story.tsx#L67) |

## Sheets

- `LeaveSheet`
- `LifeSheet`
- `SurahSheet`
- `TieSheet`
