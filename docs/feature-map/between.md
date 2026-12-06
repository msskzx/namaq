# بين عدة أشخاص

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/between.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["بين عدة أشخاص"]
  style me stroke-width:3px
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
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [التراجم](tarajim.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TiesChain` | (open) | [الصلات](ties.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `BetweenScreen` | (back) | [التراجم](tarajim.md) | [screens/between.tsx:73](../../mobile/src/screens/between.tsx#L73) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [screens/between.tsx:102](../../mobile/src/screens/between.tsx#L102) |

## Sheets

- `PersonPickerSheet`
- `TieSheet`
