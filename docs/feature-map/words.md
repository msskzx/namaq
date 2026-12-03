# ألفاظ القرآن

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/words.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["ألفاظ القرآن"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["القرآن"]) --> me
  me -- "…" --> out0["الكلمة"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `WordsScreen` | ‹›، ‹› مرة | [الكلمة](word.md) | [screens/words.tsx:47](../../mobile/src/screens/words.tsx#L47) |

## Sheets

None of its own.
