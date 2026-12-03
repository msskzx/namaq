# المصحف عند آية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/mushaf.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المصحف عند آية"]
  style me stroke-width:3px
  me -- "…" --> out0["صفحة الآية"]
  me -.-> sheet0{{"AyahSheet"}}
  me -.-> sheet1{{"FloatingMenu"}}
  me -.-> sheet2{{"IndexSheet"}}
  me -.-> sheet3{{"ListenSheet"}}
  me -.-> sheet4{{"NoteSheet"}}
  me -.-> sheet5{{"TopicSheet"}}
```

## Ways in

- [المصطلح](term.md)
- [الرئيسية](home.md)
- [مقارنة السور](compare.md)
- [مدونتي](library.md)
- [قصص الأنبياء](prophets.md)
- [قصة النبي](prophets-slug.md)
- [الاختبارات](quizzes.md)
- [صفحة الآية](ayah.md)
- [فواتح السور](openings.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الكتاب](book.md)
- [الأقسام](oaths.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Reader` | (page) | [صفحة الآية](ayah.md) | [components/Reader.tsx:466](../../mobile/src/components/Reader.tsx#L466) |

## Sheets

- `AyahSheet`
- `FloatingMenu`
- `IndexSheet`
- `ListenSheet`
- `NoteSheet`
- `TopicSheet`
