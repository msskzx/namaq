# الاختبارات

`mobile/src/app/(tabs)/(quizzes)/quizzes.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الاختبارات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["سؤال من البحث"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["العلم"]) --> me
  me -- "…" --> out0["سؤال من البحث"]
  me -- "…" --> out1["العلم"]
  me -- "اختبار فردي" --> out2["اختبار فردي"]
  me -- "اختبار جماعي" --> out3["اختبار جماعي"]
  me -- "عادت إليك" --> out4["عادت إليك"]
```

## Ways in

- The tab bar's «الاختبارات».
- [الرئيسية](home.md)
- [مدونتي](library.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `QuestionCard` | (onPress) | [سؤال من البحث](quiz-found.md) | [components/QuestionResults.tsx:28](../../mobile/src/components/QuestionResults.tsx#L28) |
| `QuizzesScreen` | (onPick) | [العلم](quiz-science.md) | [screens/quizzes.tsx:72](../../mobile/src/screens/quizzes.tsx#L72) |
|  | اختبار فردي | [اختبار فردي](quiz-solo.md) | [screens/quizzes.tsx:79](../../mobile/src/screens/quizzes.tsx#L79) |
|  | اختبار جماعي | [اختبار جماعي](quiz-party.md) | [screens/quizzes.tsx:80](../../mobile/src/screens/quizzes.tsx#L80) |
|  | عادت إليك | [عادت إليك](quiz-missed.md) | [screens/quizzes.tsx:83](../../mobile/src/screens/quizzes.tsx#L83) |

## Sheets

None of its own.
