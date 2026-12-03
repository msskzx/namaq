# المكتبة

`mobile/src/app/(tabs)/(library)/books.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المكتبة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  me -- "…" --> out0["الرئيسية"]
  me -- "…" --> out1["تحفة الأطفال"]
  me -- "…" --> out2["كتاب الحديث"]
  me -- "…" --> out3["الكتاب"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `LibraryScreen` | (back) | [الرئيسية](home.md) | [screens/books.tsx:41](../../mobile/src/screens/books.tsx#L41) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [screens/books.tsx:50](../../mobile/src/screens/books.tsx#L50) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [screens/books.tsx:59](../../mobile/src/screens/books.tsx#L59) |
|  | (open) | [الكتاب](book.md) | [screens/books.tsx:60](../../mobile/src/screens/books.tsx#L60) |

## Sheets

None of its own.
