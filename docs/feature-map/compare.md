# مقارنة السور

`mobile/src/app/(tabs)/(quran)/compare.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مقارنة السور"]
  style me stroke-width:3px
  me -- "اقرأ ‹› في المصحف" --> out0["المصحف"]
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

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SideHead` | (onPress) | [المصحف](read.md) | [components/CompareCard.tsx:100](../../mobile/src/components/CompareCard.tsx#L100) |
|  | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/CompareCard.tsx:101](../../mobile/src/components/CompareCard.tsx#L101) |
| `LaneHead` | اقرأ ‹› في المصحف | [المصحف](read.md) | [components/CompareCard.tsx:112](../../mobile/src/components/CompareCard.tsx#L112) |
|  | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/CompareCard.tsx:113](../../mobile/src/components/CompareCard.tsx#L113) |
| `CompareCard` | (onPress) | [المصحف](read.md) | [components/CompareCard.tsx:344](../../mobile/src/components/CompareCard.tsx#L344) |
|  | افتح في المتشابهات | [متشابهات القرآن](branches.md) | [components/CompareCard.tsx:354](../../mobile/src/components/CompareCard.tsx#L354) |

## Sheets

- `ChoiceSheet`
- `CompareSheet`
- `HelpSheet`
- `VideoSheet`
