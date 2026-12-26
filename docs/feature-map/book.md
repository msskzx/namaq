# الكتاب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/book.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الكتاب"]
  style me stroke-width:3px
  me -- "…" --> out0["المصحف عند آية"]
  me -- "افتح صفحة ‹›" --> out1["الترجمة"]
  me -.-> sheet0{{"BookSheet"}}
  me -.-> sheet1{{"FloatingMenu"}}
```

## Ways in

- [الرئيسية](home.md)
- [المكتبة](books.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [المناقب](virtues.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BookReader` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/book.tsx:169](../../mobile/src/screens/book.tsx#L169) |
| `BookPageView` | افتح صفحة ‹› | [الترجمة](person.md) | [screens/book.tsx:314](../../mobile/src/screens/book.tsx#L314) |

## Sheets

- `BookSheet`
- `FloatingMenu`
