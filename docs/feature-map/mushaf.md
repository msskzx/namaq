# المصحف عند آية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/mushaf.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المصحف عند آية"]
  style me stroke-width:3px
  me -- "…" --> out0["المصحف"]
  me -- "…" --> out1["صفحة الآية"]
  me -- "الأحكام في «تحفة الأطفال»" --> out2["تحفة الأطفال"]
  me -.-> sheet0{{"AyahSheet"}}
  me -.-> sheet1{{"FloatingMenu"}}
  me -.-> sheet2{{"IndexSheet"}}
  me -.-> sheet3{{"ListenSheet"}}
  me -.-> sheet4{{"NoteSheet"}}
  me -.-> sheet5{{"ReciteSheet"}}
  me -.-> sheet6{{"TopicSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [قصة النبي](prophets-slug.md)
- [صفحة الآية](ayah.md)
- [الكتاب](book.md)
- [الأقسام](oaths.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `MoveList` | ‹›: ‹› | [المصحف](read.md) | [components/MoveList.tsx:25](../../mobile/src/components/MoveList.tsx#L25) |
| `Reader` | (page) | [صفحة الآية](ayah.md) | [components/Reader.tsx:554](../../mobile/src/components/Reader.tsx#L554) |
| `TajweedSetting` | الأحكام في «تحفة الأطفال» | [تحفة الأطفال](tuhfa.md) | [components/Settings.tsx:137](../../mobile/src/components/Settings.tsx#L137) |

## Sheets

- `AyahSheet`
- `FloatingMenu`
- `IndexSheet`
- `ListenSheet`
- `NoteSheet`
- `ReciteSheet`
- `TopicSheet`
