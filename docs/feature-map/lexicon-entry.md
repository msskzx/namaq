# مادة المعجم

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/lexicon-entry.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مادة المعجم"]
  style me stroke-width:3px
  in0(["المعجم"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["الترجمة"]) --> me
  in3(["غرفة الاختبار الجماعي"]) --> me
  in4(["الاختبار"]) --> me
  in5(["الاختبارات"]) --> me
  me -- "…" --> out0["الكلمة"]
```

## Ways in

- [المعجم](lexicon.md)
- [الرئيسية](home.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الاختبارات](quizzes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `LexiconEntryScreen` | ‹›، ‹› مرة | [الكلمة](word.md) | [screens/lexiconEntry.tsx:55](../../mobile/src/screens/lexiconEntry.tsx#L55) |

## Sheets

None of its own.
