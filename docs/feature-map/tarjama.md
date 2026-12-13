# نص الترجمة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/tarjama.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["نص الترجمة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الترجمة"]) --> me
  in2(["عادت إليك"]) --> me
  in3(["غرفة الاختبار الجماعي"]) --> me
  in4(["الاختبار"]) --> me
  in5(["العلم"]) --> me
  me -- "…" --> out0["التراجم"]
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
| `TarjamaScreen` | (back) | [التراجم](tarajim.md) | [screens/tarjama.tsx:22](../../mobile/src/screens/tarjama.tsx#L22) |

## Sheets

None of its own.
