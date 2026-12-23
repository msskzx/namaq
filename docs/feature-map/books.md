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
  me -- "…" --> out2["غريب القرآن"]
  me -- "…" --> out3["الكتاب"]
  me -- "…" --> out4["الرئيسية"]
  me -- "…" --> out5["تحفة الأطفال"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:41](../../mobile/src/components/BookShelf.tsx#L41) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:42](../../mobile/src/components/BookShelf.tsx#L42) |
|  | (open) | [غريب القرآن](words.md) | [components/BookShelf.tsx:43](../../mobile/src/components/BookShelf.tsx#L43) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:44](../../mobile/src/components/BookShelf.tsx#L44) |
| `LibraryScreen` | (back) | [الرئيسية](home.md) | [screens/books.tsx:35](../../mobile/src/screens/books.tsx#L35) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [screens/books.tsx:44](../../mobile/src/screens/books.tsx#L44) |

## Sheets

None of its own.
