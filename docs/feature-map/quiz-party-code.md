# غرفة الاختبار الجماعي

`mobile/src/app/quiz/party/[code].tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["غرفة الاختبار الجماعي"]
  style me stroke-width:3px
  in0(["اختبار جماعي"]) --> me
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"SurahSheet"}}
  me -.-> sheet2{{"TieSheet"}}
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
| `SurahCard` | ‹›:1 | [المصحف](read.md) | [components/OrderSurah.tsx:95](../../mobile/src/components/OrderSurah.tsx#L95) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:120](../../mobile/src/components/QuizCompare.tsx#L120) |
| `TreeActions` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:183](../../mobile/src/components/QuizTree.tsx#L183) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:43](../../mobile/src/components/SahihSaying.tsx#L43) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:113](../../mobile/src/components/battles/BattleParts.tsx#L113) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:131](../../mobile/src/components/stories/StoryParts.tsx#L131) |
| `Box` | (onPress) | [الترجمة](person.md) | [screens/nasab.tsx:31](../../mobile/src/screens/nasab.tsx#L31) |
| `Names` | (onPress) | [الترجمة](person.md) | [screens/person.tsx:210](../../mobile/src/screens/person.tsx#L210) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:240](../../mobile/src/screens/person.tsx#L240) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:265](../../mobile/src/screens/person.tsx#L265) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:281](../../mobile/src/screens/person.tsx#L281) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:314](../../mobile/src/screens/person.tsx#L314) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:325](../../mobile/src/screens/person.tsx#L325) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:327](../../mobile/src/screens/person.tsx#L327) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:336](../../mobile/src/screens/person.tsx#L336) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:337](../../mobile/src/screens/person.tsx#L337) |
|  | ‹›‹› | [صفحة الآية](ayah.md) | [screens/person.tsx:359](../../mobile/src/screens/person.tsx#L359) |
|  | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:368](../../mobile/src/screens/person.tsx#L368) |
| `QuestionStage` | (onOpen) | [المصحف](read.md) | [screens/quiz/party/code.tsx:361](../../mobile/src/screens/quiz/party/code.tsx#L361) |
|  | (onOpen) | [المصحف](read.md) | [screens/quiz/party/code.tsx:401](../../mobile/src/screens/quiz/party/code.tsx#L401) |
| `FinalResults` | (onOpen) | [المصحف](read.md) | [screens/quiz/party/code.tsx:435](../../mobile/src/screens/quiz/party/code.tsx#L435) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/story.tsx:67](../../mobile/src/screens/story.tsx#L67) |

## Sheets

- `LifeSheet`
- `SurahSheet`
- `TieSheet`
