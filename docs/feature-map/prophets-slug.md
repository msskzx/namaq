# قصة النبي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/prophets/[slug].tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصة النبي"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["عادت إليك"]) --> me
  in2(["العلم"]) --> me
  in3(["مدونتي"]) --> me
  in4(["البحث"]) --> me
  in5(["القرآن"]) --> me
  in6(["صفحة الآية"]) --> me
  me -- "…" --> out0["المصحف عند آية"]
  me -- "قارن ‹›" --> out1["مقارنة السور"]
  me -- "…" --> out2["قصص الأنبياء"]
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"HelpSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:93](../../mobile/src/components/EventPlaces.tsx#L93) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:107](../../mobile/src/components/EventPlaces.tsx#L107) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:117](../../mobile/src/components/EventPlaces.tsx#L117) |
| `ProphetScreen` | (back) | [قصص الأنبياء](prophets.md) | [screens/prophets/slug.tsx:8](../../mobile/src/screens/prophets/slug.tsx#L8) |

## Sheets

- `CompareTargetsSheet`
- `HelpSheet`
