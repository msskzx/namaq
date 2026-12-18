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
  me -- "افتح ترجمة ‹›" --> out0["الترجمة"]
  me -- "…" --> out1["التراجم"]
  me -- "النسب" --> out2["النسب"]
  me -- "…" --> out3["الغزوة"]
  me -- "…" --> out4["كل التراجم"]
  me -.-> sheet0{{"PersonPickerSheet"}}
  me -.-> sheet1{{"TieSheet"}}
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
| `TiesBetween` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/TiesBetween.tsx:79](../../mobile/src/components/TiesBetween.tsx#L79) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:181](../../mobile/src/components/TiesChain.tsx#L181) |
| `TiesScreen` | (back) | [التراجم](tarajim.md) | [screens/ties.tsx:43](../../mobile/src/screens/ties.tsx#L43) |
|  | ترجمته | [الترجمة](person.md) | [screens/ties.tsx:68](../../mobile/src/screens/ties.tsx#L68) |
|  | النسب | [النسب](nasab.md) | [screens/ties.tsx:69](../../mobile/src/screens/ties.tsx#L69) |
|  | (onPress) | [الغزوة](battle.md) | [screens/ties.tsx:81](../../mobile/src/screens/ties.tsx#L81) |
|  | (onPress) | [كل التراجم](people.md) | [screens/ties.tsx:90](../../mobile/src/screens/ties.tsx#L90) |

## Sheets

- `PersonPickerSheet`
- `TieSheet`
