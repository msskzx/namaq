# الاختبارات

`mobile/src/app/(tabs)/(quizzes)/quizzes.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الاختبارات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["عادت إليك"]) --> me
  in3(["العلم"]) --> me
  me -- "…" --> out0["العلم"]
  me -- "اختبار فردي" --> out1["اختبار فردي"]
  me -- "اختبار جماعي" --> out2["اختبار جماعي"]
  me -- "عادت إليك" --> out3["عادت إليك"]
```

## Ways in

- The tab bar's «الاختبارات».
- [الرئيسية](home.md)
- [مدونتي](library.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `QuizzesScreen` | (onPick) | [العلم](quiz-science.md) | [screens/quizzes.tsx:47](../../mobile/src/screens/quizzes.tsx#L47) |
|  | اختبار فردي | [اختبار فردي](quiz-solo.md) | [screens/quizzes.tsx:52](../../mobile/src/screens/quizzes.tsx#L52) |
|  | اختبار جماعي | [اختبار جماعي](quiz-party.md) | [screens/quizzes.tsx:53](../../mobile/src/screens/quizzes.tsx#L53) |
|  | عادت إليك | [عادت إليك](quiz-missed.md) | [screens/quizzes.tsx:56](../../mobile/src/screens/quizzes.tsx#L56) |
|  | (onPress) | [العلم](quiz-science.md) | [screens/quizzes.tsx:63](../../mobile/src/screens/quizzes.tsx#L63) |

## Sheets

None of its own.
