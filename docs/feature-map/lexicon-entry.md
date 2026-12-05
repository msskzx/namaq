# مادة المعجم

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/lexicon-entry.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مادة المعجم"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["الترجمة"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["غرفة الاختبار الجماعي"]) --> me
  in5(["الاختبار"]) --> me
  in6(["العلم"]) --> me
  in7(["المعجم"]) --> me
  me -- "…" --> out0["الكلمة"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [المعجم](lexicon.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `LexiconEntryScreen` | ‹›، ‹› مرة | [الكلمة](word.md) | [screens/lexiconEntry.tsx:55](../../mobile/src/screens/lexiconEntry.tsx#L55) |

## Sheets

None of its own.
