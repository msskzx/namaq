# النسب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/nasab.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["النسب"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الاختبارات"]) --> me
  in2(["مدونتي"]) --> me
  in3(["الترجمة"]) --> me
  in4(["غرفة الاختبار الجماعي"]) --> me
  in5(["الاختبار"]) --> me
  in6(["التراجم"]) --> me
  in7(["الصلات"]) --> me
  me -- "…" --> out0["الترجمة"]
  me -- "…" --> out1["التراجم"]
  me -.-> sheet0{{"PersonPickerSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [التراجم](tarajim.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:24](../../mobile/src/components/NasabTree.tsx#L24) |
| `NasabScreen` | (back) | [التراجم](tarajim.md) | [screens/nasab.tsx:29](../../mobile/src/screens/nasab.tsx#L29) |

## Sheets

- `PersonPickerSheet`
