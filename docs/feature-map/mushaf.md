# المصحف عند آية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/mushaf.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المصحف عند آية"]
  style me stroke-width:3px
  me -- "…" --> out0["المصحف"]
  me -.-> sheet0{{"AyahMenu"}}
  me -.-> sheet1{{"IndexSheet"}}
  me -.-> sheet2{{"ListenSheet"}}
  me -.-> sheet3{{"NoteSheet"}}
  me -.-> sheet4{{"ReciteSheet"}}
```

## Ways in

- [مدونتي](library.md)
- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [نوع من القَسَم](oath-part.md)
- [القَسَم في القرآن](oaths.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [قسم من قصة النبي](prophet-part.md)
- [صفحة الآية](ayah.md)
- [قسم من الآية](ayah-part.md)
- [الكتاب](book.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `MoveList` | ‹›: ‹› | [المصحف](read.md) | [components/MoveList.tsx:26](../../mobile/src/components/MoveList.tsx#L26) |

## Sheets

- `AyahMenu`
- `IndexSheet`
- `ListenSheet`
- `NoteSheet`
- `ReciteSheet`
