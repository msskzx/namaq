# الصلات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ties.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الصلات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["الترجمة"]) --> me
  in3(["سؤال من البحث"]) --> me
  in4(["عادت إليك"]) --> me
  in5(["غرفة الاختبار الجماعي"]) --> me
  in6(["الاختبار"]) --> me
  in7(["العلم"]) --> me
  me -- "افتح ترجمة ‹›" --> out0["الترجمة"]
  me -- "…" --> out1["كل التراجم"]
  me -- "…" --> out2["التراجم"]
  me -- "النسب" --> out3["النسب"]
  me -- "…" --> out4["الغزوة"]
  me -.-> sheet0{{"NameSheet"}}
  me -.-> sheet1{{"PersonPickerSheet"}}
  me -.-> sheet2{{"TieSheet"}}
  me -.-> sheet3{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [الترجمة](person.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TiesBetween` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/TiesBetween.tsx:84](../../mobile/src/components/TiesBetween.tsx#L84) |
| `TiesChain` | (open) | [الترجمة](person.md) | [components/TiesChain.tsx:91](../../mobile/src/components/TiesChain.tsx#L91) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `TiesScreen` | (back) | [التراجم](tarajim.md) | [screens/ties.tsx:43](../../mobile/src/screens/ties.tsx#L43) |
|  | ترجمته | [الترجمة](person.md) | [screens/ties.tsx:68](../../mobile/src/screens/ties.tsx#L68) |
|  | النسب | [النسب](nasab.md) | [screens/ties.tsx:69](../../mobile/src/screens/ties.tsx#L69) |
|  | (onPress) | [الغزوة](battle.md) | [screens/ties.tsx:81](../../mobile/src/screens/ties.tsx#L81) |

## Sheets

- `NameSheet`
- `PersonPickerSheet`
- `TieSheet`
- `VideoSheet`
