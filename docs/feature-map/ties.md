# الصلات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/ties.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الصلات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["الترجمة"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["غرفة الاختبار الجماعي"]) --> me
  in5(["الاختبار"]) --> me
  in6(["العلم"]) --> me
  me -- "…" --> out0["التراجم"]
  me -- "ترجمته" --> out1["الترجمة"]
  me -- "النسب" --> out2["النسب"]
  me -- "صلته بشخص آخر" --> out3["بين عدة أشخاص"]
  me -- "…" --> out4["الغزوة"]
  me -- "…" --> out5["كل التراجم"]
  me -.-> sheet0{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TiesScreen` | (back) | [التراجم](tarajim.md) | [screens/ties.tsx:37](../../mobile/src/screens/ties.tsx#L37) |
|  | ترجمته | [الترجمة](person.md) | [screens/ties.tsx:57](../../mobile/src/screens/ties.tsx#L57) |
|  | النسب | [النسب](nasab.md) | [screens/ties.tsx:58](../../mobile/src/screens/ties.tsx#L58) |
|  | صلته بشخص آخر | [بين عدة أشخاص](between.md) | [screens/ties.tsx:59](../../mobile/src/screens/ties.tsx#L59) |
|  | (onPress) | [الغزوة](battle.md) | [screens/ties.tsx:71](../../mobile/src/screens/ties.tsx#L71) |
|  | (onPress) | [كل التراجم](people.md) | [screens/ties.tsx:80](../../mobile/src/screens/ties.tsx#L80) |

## Sheets

- `TieSheet`
