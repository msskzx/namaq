# الكتاب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/book.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الكتاب"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["المكتبة"]) --> me
  in2(["مدونتي"]) --> me
  in3(["صفحة الآية"]) --> me
  me -- "…" --> out0["المصحف عند آية"]
  me -.-> sheet0{{"BookSheet"}}
  me -.-> sheet1{{"FloatingMenu"}}
```

## Ways in

- [الرئيسية](home.md)
- [المكتبة](books.md)
- [مدونتي](library.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BookReader` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/book.tsx:123](../../mobile/src/screens/book.tsx#L123) |

## Sheets

- `BookSheet`
- `FloatingMenu`
