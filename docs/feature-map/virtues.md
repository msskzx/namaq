# المناقب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/virtues.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المناقب"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الترجمة"]) --> me
  in2(["عادت إليك"]) --> me
  in3(["غرفة الاختبار الجماعي"]) --> me
  in4(["الاختبار"]) --> me
  in5(["العلم"]) --> me
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["التراجم"]
```

## Ways in

- [الرئيسية](home.md)
- [الترجمة](person.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:38](../../mobile/src/components/SahihSaying.tsx#L38) |
| `VirtuesScreen` | (back) | [التراجم](tarajim.md) | [screens/virtues.tsx:20](../../mobile/src/screens/virtues.tsx#L20) |

## Sheets

None of its own.
