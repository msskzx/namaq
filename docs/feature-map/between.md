# بين عدة أشخاص

`mobile/src/app/(tabs)/(tarajim)/between.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["بين عدة أشخاص"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["غرفة الاختبار الجماعي"]) --> me
  in3(["الاختبار"]) --> me
  in4(["الاختبارات"]) --> me
  in5(["الترجمة"]) --> me
  in6(["التراجم"]) --> me
  in7(["الصلات"]) --> me
  me -- "…" --> out0["الصلات"]
  me -- "…" --> out1["التراجم"]
  me -.-> sheet0{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الاختبارات](quizzes.md)
- [الترجمة](person.md)
- [التراجم](tarajim.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TiesChain` | (open) | [الصلات](ties.md) | [components/TiesChain.tsx:135](../../mobile/src/components/TiesChain.tsx#L135) |
| `BetweenScreen` | (back) | [التراجم](tarajim.md) | [screens/between.tsx:37](../../mobile/src/screens/between.tsx#L37) |

## Sheets

- `TieSheet`
