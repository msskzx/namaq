# بين عدة أشخاص

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/between.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["بين عدة أشخاص"]
  style me stroke-width:3px
  me -- "افتح ترجمة ‹›" --> out0["الترجمة"]
  me -- "…" --> out1["التراجم"]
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
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `BetweenScreen` | (back) | [التراجم](tarajim.md) | [screens/between.tsx:74](../../mobile/src/screens/between.tsx#L74) |
|  | افتح ترجمة ‹› | [الترجمة](person.md) | [screens/between.tsx:103](../../mobile/src/screens/between.tsx#L103) |

## Sheets

- `PersonPickerSheet`
- `TieSheet`
