# الصلات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/ties.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الصلات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["بين عدة أشخاص"]) --> me
  in3(["الترجمة"]) --> me
  in4(["غرفة الاختبار الجماعي"]) --> me
  in5(["الاختبار"]) --> me
  in6(["الاختبارات"]) --> me
  me -- "…" --> out0["التراجم"]
  me -- "ترجمته" --> out1["الترجمة"]
  me -- "النسب" --> out2["النسب"]
  me -- "بينه وبين…" --> out3["بين عدة أشخاص"]
  me -- "…" --> out4["الغزوة"]
  me -- "…" --> out5["كل التراجم"]
  me -.-> sheet0{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [بين عدة أشخاص](between.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الاختبارات](quizzes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TiesScreen` | (back) | [التراجم](tarajim.md) | [screens/ties.tsx:34](../../mobile/src/screens/ties.tsx#L34) |
|  | ترجمته | [الترجمة](person.md) | [screens/ties.tsx:54](../../mobile/src/screens/ties.tsx#L54) |
|  | النسب | [النسب](nasab.md) | [screens/ties.tsx:55](../../mobile/src/screens/ties.tsx#L55) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/ties.tsx:56](../../mobile/src/screens/ties.tsx#L56) |
|  | (onPress) | [الغزوة](battle.md) | [screens/ties.tsx:64](../../mobile/src/screens/ties.tsx#L64) |
|  | (onPress) | [كل التراجم](people.md) | [screens/ties.tsx:73](../../mobile/src/screens/ties.tsx#L73) |

## Sheets

- `TieSheet`
