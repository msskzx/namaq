# النسب

`mobile/src/app/(tabs)/(tarajim)/nasab.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["النسب"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الاختبارات"]) --> me
  in2(["مدونتي"]) --> me
  in3(["غرفة الاختبار الجماعي"]) --> me
  in4(["الاختبار"]) --> me
  in5(["الترجمة"]) --> me
  in6(["التراجم"]) --> me
  in7(["الصلات"]) --> me
  me -- "…" --> out0["الترجمة"]
  me -- "…" --> out1["التراجم"]
```

## Ways in

- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [مدونتي](library.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الترجمة](person.md)
- [التراجم](tarajim.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Box` | (onPress) | [الترجمة](person.md) | [screens/nasab.tsx:34](../../mobile/src/screens/nasab.tsx#L34) |
| `NasabScreen` | (back) | [التراجم](tarajim.md) | [screens/nasab.tsx:168](../../mobile/src/screens/nasab.tsx#L168) |

## Sheets

None of its own.
