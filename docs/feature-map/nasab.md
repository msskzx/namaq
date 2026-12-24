# النسب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/nasab.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["النسب"]
  style me stroke-width:3px
  me -- "…" --> out0["الترجمة"]
  me -- "…" --> out1["التراجم"]
  me -.-> sheet0{{"PersonPickerSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [التراجم](tarajim.md)
- [شبكة الصلات](between.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:39](../../mobile/src/components/NasabTree.tsx#L39) |
| `NasabScreen` | (back) | [التراجم](tarajim.md) | [screens/nasab.tsx:37](../../mobile/src/screens/nasab.tsx#L37) |

## Sheets

- `PersonPickerSheet`
