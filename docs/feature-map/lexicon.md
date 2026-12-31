# المعجم

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/lexicon.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المعجم"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["المكتبة"]) --> me
  in2(["مدونتي"]) --> me
  in3(["البحث"]) --> me
  in4(["القرآن"]) --> me
  me -- "…" --> out0["مادة المعجم"]
```

## Ways in

- [الرئيسية](home.md)
- [المكتبة](books.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `EntryRow` | (onPress) | [مادة المعجم](lexicon-entry.md) | [screens/lexicon.tsx:24](../../mobile/src/screens/lexicon.tsx#L24) |
| `LexiconScreen` | (onPress) | [المعجم](lexicon.md) | [screens/lexicon.tsx:49](../../mobile/src/screens/lexicon.tsx#L49) |
|  | (wayOf) | [المعجم](lexicon.md) | [screens/lexicon.tsx:60](../../mobile/src/screens/lexicon.tsx#L60) |

## Sheets

None of its own.
