# المصحف

`mobile/src/app/(tabs)/(read)/read.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المصحف"]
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
- [قصة النبي](prophets-slug.md)
- [قصص الأنبياء](prophets.md)
- [الاختبارات](quizzes.md)
- [صفحة الآية](ayah.md)
- [فواتح السور](openings.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الأدوات والأذكار](utilities.md)
- [الكتاب](book.md)
- [الأقسام](oaths.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Reader` | (page) | [صفحة الآية](ayah.md) | [components/Reader.tsx:464](../../mobile/src/components/Reader.tsx#L464) |

## Sheets

- `AyahSheet`
- `FloatingMenu`
- `IndexSheet`
- `ListenSheet`
- `NoteSheet`
- `TopicSheet`
