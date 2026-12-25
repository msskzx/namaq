# المعجم

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/lexicon.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المعجم"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["المكتبة"]) --> me
  in2(["مدونتي"]) --> me
  me -- "…" --> out0["مادة المعجم"]
```

## Ways in

- [الرئيسية](home.md)
- [المكتبة](books.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `EntryRow` | (onPress) | [مادة المعجم](lexicon-entry.md) | [screens/lexicon.tsx:21](../../mobile/src/screens/lexicon.tsx#L21) |

## Sheets

None of its own.
