# حياتهم جنبًا إلى جنب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/life.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حياتهم جنبًا إلى جنب"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["الترجمة"]) --> me
  in3(["غرفة الاختبار الجماعي"]) --> me
  in4(["الاختبار"]) --> me
  in5(["الاختبارات"]) --> me
  in6(["التراجم"]) --> me
  me -- "…" --> out0["الغزوة"]
  me -- "…" --> out1["القصة"]
  me -- "…" --> out2["التراجم"]
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"PersonPickerSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [الاختبارات](quizzes.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Cell` | (onPress) | [الغزوة](battle.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
|  | (onPress) | [القصة](story.md) | [components/LifeColumns.tsx:17](../../mobile/src/components/LifeColumns.tsx#L17) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `LifeScreen` | (back) | [التراجم](tarajim.md) | [screens/life.tsx:32](../../mobile/src/screens/life.tsx#L32) |

## Sheets

- `LifeSheet`
- `PersonPickerSheet`
