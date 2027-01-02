# الصلات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ties.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الصلات"]
  style me stroke-width:3px
  me -- "افتح ترجمة ‹›" --> out0["الترجمة"]
  me -- "…" --> out1["ألقابه"]
  me -- "…" --> out2["التراجم"]
  me -- "النسب" --> out3["النسب"]
  me -- "…" --> out4["الغزوة"]
  me -.-> sheet0{{"NameSheet"}}
  me -.-> sheet1{{"PersonPickerSheet"}}
  me -.-> sheet2{{"TieSheet"}}
  me -.-> sheet3{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TiesBetween` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/TiesBetween.tsx:86](../../mobile/src/components/TiesBetween.tsx#L86) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:90](../../mobile/src/components/TiesChain.tsx#L90) |
| `NameChips` | ‹›، نصه في الكتاب | [ألقابه](person-titles.md) | [components/tarajim/NameChips.tsx:47](../../mobile/src/components/tarajim/NameChips.tsx#L47) |
| `TiesScreen` | (back) | [التراجم](tarajim.md) | [screens/ties.tsx:50](../../mobile/src/screens/ties.tsx#L50) |
|  | ترجمته | [الترجمة](person.md) | [screens/ties.tsx:76](../../mobile/src/screens/ties.tsx#L76) |
|  | النسب | [النسب](nasab.md) | [screens/ties.tsx:77](../../mobile/src/screens/ties.tsx#L77) |
|  | (onPress) | [الغزوة](battle.md) | [screens/ties.tsx:89](../../mobile/src/screens/ties.tsx#L89) |

## Sheets

- `NameSheet`
- `PersonPickerSheet`
- `TieSheet`
- `VideoSheet`
