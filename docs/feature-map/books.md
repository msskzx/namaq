# المكتبة

`mobile/src/app/(tabs)/(library)/books.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المكتبة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["القرآن"]) --> me
  in4(["الأدوات"]) --> me
  me -- "…" --> out0["كتاب الحديث"]
  me -- "…" --> out1["المعجم"]
  me -- "…" --> out2["الكتاب"]
  me -- "…" --> out3["الرئيسية"]
  me -- "…" --> out4["تحفة الأطفال"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الأدوات](tools.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BookCard` | (open) | [كتاب الحديث](hadith-book.md) | [components/BookShelf.tsx:45](../../mobile/src/components/BookShelf.tsx#L45) |
|  | (open) | [المعجم](lexicon.md) | [components/BookShelf.tsx:45](../../mobile/src/components/BookShelf.tsx#L45) |
|  | (open) | [الكتاب](book.md) | [components/BookShelf.tsx:45](../../mobile/src/components/BookShelf.tsx#L45) |
| `LibraryScreen` | (back) | [الرئيسية](home.md) | [screens/books.tsx:32](../../mobile/src/screens/books.tsx#L32) |
|  | (onPress) | [تحفة الأطفال](tuhfa.md) | [screens/books.tsx:38](../../mobile/src/screens/books.tsx#L38) |

## Sheets

None of its own.
