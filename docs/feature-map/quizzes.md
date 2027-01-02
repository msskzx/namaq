# الاختبارات

`mobile/src/app/(tabs)/(quizzes)/quizzes.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الاختبارات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["جواب السؤال"]) --> me
  in3(["سؤال من البحث"]) --> me
  in4(["عادت إليك"]) --> me
  in5(["العلم"]) --> me
  me -- "…" --> out0["سؤال من البحث"]
  me -- "…" --> out1["الرئيسية"]
  me -- "…" --> out2["العلم"]
  me -- "اختبار فردي" --> out3["اختبار فردي"]
  me -- "اختبار جماعي" --> out4["اختبار جماعي"]
  me -- "عادت إليك" --> out5["عادت إليك"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `QuestionCard` | (onPress) | [سؤال من البحث](quiz-found.md) | [components/QuestionResults.tsx:28](../../mobile/src/components/QuestionResults.tsx#L28) |
| `QuizzesScreen` | (back) | [الرئيسية](home.md) | [screens/quizzes.tsx:61](../../mobile/src/screens/quizzes.tsx#L61) |
|  | (onPick) | [العلم](quiz-science.md) | [screens/quizzes.tsx:68](../../mobile/src/screens/quizzes.tsx#L68) |
|  | اختبار فردي | [اختبار فردي](quiz-solo.md) | [screens/quizzes.tsx:75](../../mobile/src/screens/quizzes.tsx#L75) |
|  | اختبار جماعي | [اختبار جماعي](quiz-party.md) | [screens/quizzes.tsx:76](../../mobile/src/screens/quizzes.tsx#L76) |
|  | عادت إليك | [عادت إليك](quiz-missed.md) | [screens/quizzes.tsx:77](../../mobile/src/screens/quizzes.tsx#L77) |

## Sheets

None of its own.
