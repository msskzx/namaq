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
  me -- "…" --> out3["المعجم"]
  me -- "…" --> out4["الكتاب"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `LibraryScreen` | (back) | [الرئيسية](home.md) | [screens/books.tsx:42](../../mobile/src/screens/books.tsx#L42) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [screens/books.tsx:51](../../mobile/src/screens/books.tsx#L51) |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [screens/books.tsx:60](../../mobile/src/screens/books.tsx#L60) |
|  | (open) | [المعجم](lexicon.md) | [screens/books.tsx:61](../../mobile/src/screens/books.tsx#L61) |
|  | (open) | [الكتاب](book.md) | [screens/books.tsx:62](../../mobile/src/screens/books.tsx#L62) |

## Sheets

None of its own.
