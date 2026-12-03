# الكتاب

`mobile/src/app/(tabs)/(library)/book.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الكتاب"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["صفحة الآية"]) --> me
  in3(["المكتبة"]) --> me
  me -- "…" --> out0["المصحف"]
  me -.-> sheet0{{"BookSheet"}}
  me -.-> sheet1{{"FloatingMenu"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [صفحة الآية](ayah.md)
- [المكتبة](books.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BookReader` | (openAyah) | [المصحف](read.md) | [screens/book.tsx:123](../../mobile/src/screens/book.tsx#L123) |

## Sheets

- `BookSheet`
- `FloatingMenu`
