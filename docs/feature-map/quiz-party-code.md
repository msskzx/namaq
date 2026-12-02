# غرفة الاختبار الجماعي

`mobile/src/app/(tabs)/(quizzes)/quiz/party/[code].tsx` · [the whole map](../feature-map.md)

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
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:107](../../mobile/src/components/LifeTimeline.tsx#L107) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:107](../../mobile/src/components/LifeTimeline.tsx#L107) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:146](../../mobile/src/components/LifeTimeline.tsx#L146) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:146](../../mobile/src/components/LifeTimeline.tsx#L146) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:120](../../mobile/src/components/QuizCompare.tsx#L120) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:179](../../mobile/src/components/QuizLook.tsx#L179) |
| `TreeActions` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:179](../../mobile/src/components/QuizTree.tsx#L179) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:115](../../mobile/src/components/battles/BattleParts.tsx#L115) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:115](../../mobile/src/components/stories/StoryParts.tsx#L115) |
| `Box` | (onPress) | [الترجمة](person.md) | [screens/nasab.tsx:34](../../mobile/src/screens/nasab.tsx#L34) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:244](../../mobile/src/screens/person.tsx#L244) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:269](../../mobile/src/screens/person.tsx#L269) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:288](../../mobile/src/screens/person.tsx#L288) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:321](../../mobile/src/screens/person.tsx#L321) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:332](../../mobile/src/screens/person.tsx#L332) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:334](../../mobile/src/screens/person.tsx#L334) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:343](../../mobile/src/screens/person.tsx#L343) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:344](../../mobile/src/screens/person.tsx#L344) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:409](../../mobile/src/screens/person.tsx#L409) |
| `QuestionStage` | (onOpen) | [المصحف](read.md) | [screens/quiz/party/code.tsx:365](../../mobile/src/screens/quiz/party/code.tsx#L365) |
|  | (onOpen) | [المصحف](read.md) | [screens/quiz/party/code.tsx:405](../../mobile/src/screens/quiz/party/code.tsx#L405) |
| `FinalResults` | (onOpen) | [المصحف](read.md) | [screens/quiz/party/code.tsx:439](../../mobile/src/screens/quiz/party/code.tsx#L439) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/story.tsx:67](../../mobile/src/screens/story.tsx#L67) |

## Sheets

- `LeaveSheet`
- `LifeSheet`
- `SurahSheet`
- `TieSheet`
