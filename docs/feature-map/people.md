# كل التراجم

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/people.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["كل التراجم"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["الترجمة"]) --> me
  in3(["غرفة الاختبار الجماعي"]) --> me
  in4(["الاختبار"]) --> me
  in5(["الاختبارات"]) --> me
  in6(["التراجم"]) --> me
  in7(["الصلات"]) --> me
  me -- "…" --> out0["الترجمة"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الاختبارات](quizzes.md)
- [التراجم](tarajim.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `PersonRows` | (onPress) | [الترجمة](person.md) | [components/tarajim/PersonRows.tsx:16](../../mobile/src/components/tarajim/PersonRows.tsx#L16) |

## Sheets

None of its own.
