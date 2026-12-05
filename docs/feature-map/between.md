# بين عدة أشخاص

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/between.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["بين عدة أشخاص"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["الترجمة"]) --> me
  in3(["غرفة الاختبار الجماعي"]) --> me
  in4(["الاختبار"]) --> me
  in5(["الاختبارات"]) --> me
  in6(["التراجم"]) --> me
  in7(["الصلات"]) --> me
  me -- "…" --> out0["الصلات"]
  me -- "…" --> out1["التراجم"]
  me -- "افتح ترجمة ‹›" --> out2["الترجمة"]
  me -.-> sheet0{{"PersonPickerSheet"}}
  me -.-> sheet1{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الاختبارات](quizzes.md)
- [التراجم](tarajim.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TiesChain` | (open) | [الصلات](ties.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `BetweenScreen` | (back) | [التراجم](tarajim.md) | [screens/between.tsx:73](../../mobile/src/screens/between.tsx#L73) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [screens/between.tsx:101](../../mobile/src/screens/between.tsx#L101) |

## Sheets

- `PersonPickerSheet`
- `TieSheet`
