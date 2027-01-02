# الآيات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayat.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الآيات"]
  style me stroke-width:3px
  in0(["البحث"]) --> me
  in1(["القرآن"]) --> me
  me -- "…" --> out0["صفحة الآية"]
  me -- "…" --> out1["آيات السورة"]
```

## Ways in

- [البحث](search.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `AyahListRow` | ‹›: ‹› | [صفحة الآية](ayah.md) | [components/AyahListRow.tsx:40](../../mobile/src/components/AyahListRow.tsx#L40) |
| `AyatScreen` | (onOpen) | [آيات السورة](ayat-surah.md) | [screens/ayat.tsx:42](../../mobile/src/screens/ayat.tsx#L42) |

## Sheets

None of its own.
