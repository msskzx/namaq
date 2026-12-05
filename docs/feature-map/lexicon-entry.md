# مادة المعجم

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/lexicon-entry.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مادة المعجم"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["المعجم"]) --> me
  me -- "…" --> out0["الكلمة"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [المعجم](lexicon.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `LexiconEntryScreen` | ‹›، ‹› مرة | [الكلمة](word.md) | [screens/lexiconEntry.tsx:55](../../mobile/src/screens/lexiconEntry.tsx#L55) |

## Sheets

None of its own.
