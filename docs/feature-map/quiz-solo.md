# اختبار فردي

`mobile/src/app/(tabs)/(quizzes)/quiz/solo.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["اختبار فردي"]
  style me stroke-width:3px
  in0(["الاختبارات"]) --> me
  me -- "أكمله" --> out0["الاختبار"]
  me -.-> sheet0{{"AskSheet"}}
```

## Ways in

- [الاختبارات](quizzes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SoloSetup` | (start) | [الاختبار](quiz-play.md) | [screens/quiz/solo.tsx:92](../../mobile/src/screens/quiz/solo.tsx#L92) |
|  | أكمله | [الاختبار](quiz-play.md) | [screens/quiz/solo.tsx:109](../../mobile/src/screens/quiz/solo.tsx#L109) |

## Sheets

- `AskSheet`
