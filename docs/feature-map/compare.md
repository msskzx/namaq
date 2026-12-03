# مقارنة السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/compare.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مقارنة السور"]
  style me stroke-width:3px
  me -- "اقرأ ‹› في المصحف" --> out0["المصحف عند آية"]
  me -- "افتح في متشابهات القرآن" --> out1["متشابهات القرآن"]
  me -.-> sheet0{{"ChoiceSheet"}}
  me -.-> sheet1{{"CompareSheet"}}
  me -.-> sheet2{{"HelpSheet"}}
  me -.-> sheet3{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [قصص الأنبياء](prophets.md)
- [قصة النبي](prophets-slug.md)
- [الاختبارات](quizzes.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SideHead` | (onPress) | [المصحف عند آية](mushaf.md) | [components/CompareCard.tsx:96](../../mobile/src/components/CompareCard.tsx#L96) |
|  | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/CompareCard.tsx:97](../../mobile/src/components/CompareCard.tsx#L97) |
| `LaneHead` | اقرأ ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/CompareCard.tsx:108](../../mobile/src/components/CompareCard.tsx#L108) |
|  | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/CompareCard.tsx:109](../../mobile/src/components/CompareCard.tsx#L109) |
| `CompareCard` | اقرأ | [المصحف عند آية](mushaf.md) | [components/CompareCard.tsx:340](../../mobile/src/components/CompareCard.tsx#L340) |
|  | افتح في المتشابهات | [متشابهات القرآن](branches.md) | [components/CompareCard.tsx:350](../../mobile/src/components/CompareCard.tsx#L350) |

## Sheets

- `ChoiceSheet`
- `CompareSheet`
- `HelpSheet`
- `VideoSheet`
