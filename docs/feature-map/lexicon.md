# المعجم

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/lexicon.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المعجم"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["المكتبة"]) --> me
  in3(["القرآن"]) --> me
  me -- "…" --> out0["مادة المعجم"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [المكتبة](books.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `EntryRow` | (onPress) | [مادة المعجم](lexicon-entry.md) | [screens/lexicon.tsx:20](../../mobile/src/screens/lexicon.tsx#L20) |

## Sheets

None of its own.
