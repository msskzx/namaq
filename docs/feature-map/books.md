# المكتبة

`mobile/src/app/(tabs)/(library)/books.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المكتبة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  me -- "…" --> out0["كتاب الحديث"]
  me -- "…" --> out1["المعجم"]
  me -- "…" --> out2["الكتاب"]
  me -- "…" --> out3["الرئيسية"]
  me -- "…" --> out4["تحفة الأطفال"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:22](../../mobile/src/components/BookShelf.tsx#L22) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:23](../../mobile/src/components/BookShelf.tsx#L23) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:24](../../mobile/src/components/BookShelf.tsx#L24) |
| `LibraryScreen` | (back) | [الرئيسية](home.md) | [screens/books.tsx:34](../../mobile/src/screens/books.tsx#L34) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [screens/books.tsx:43](../../mobile/src/screens/books.tsx#L43) |

## Sheets

None of its own.
