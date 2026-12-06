# المصطلح

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/term.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المصطلح"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["عادت إليك"]) --> me
  in2(["العلم"]) --> me
  in3(["مدونتي"]) --> me
  in4(["غرفة الاختبار الجماعي"]) --> me
  in5(["الاختبار"]) --> me
  in6(["مصطلحات البلاغة"]) --> me
  me -- "افتح ‹› في المصحف" --> out0["المصحف عند آية"]
```

## Ways in

- [الرئيسية](home.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [مصطلحات البلاغة](terms.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TermExampleCard` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/BalaghaTerm.tsx:60](../../mobile/src/components/BalaghaTerm.tsx#L60) |

## Sheets

None of its own.
