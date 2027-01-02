# حياتهم معًا

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/life.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حياتهم معًا"]
  style me stroke-width:3px
  me -- "…" --> out0["الغزوة"]
  me -- "…" --> out1["القصة"]
  me -- "افتح ترجمة ‹›" --> out2["الترجمة"]
  me -- "…" --> out3["باب من قصص السيرة"]
  me -- "…" --> out4["التراجم"]
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"PersonPickerSheet"}}
  me -.-> sheet2{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `LifePeople` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LivesTogether.tsx:60](../../mobile/src/components/LivesTogether.tsx#L60) |
| `ItemRow` | (onPress) | [الغزوة](battle.md) | [components/LivesTogether.tsx:83](../../mobile/src/components/LivesTogether.tsx#L83) |
|  | (onPress) | [القصة](story.md) | [components/LivesTogether.tsx:83](../../mobile/src/components/LivesTogether.tsx#L83) |
| `ChapterGroup` | (way) | [الغزوة](battle.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
|  | (way) | [القصة](story.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
|  | (way) | [الغزوة](battle.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
|  | (way) | [القصة](story.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/LivesTogether.tsx:102](../../mobile/src/components/LivesTogether.tsx#L102) |
| `OwnItems` | ‹›: ‹› | [الغزوة](battle.md) | [components/LivesTogether.tsx:135](../../mobile/src/components/LivesTogether.tsx#L135) |
|  | ‹›: ‹› | [القصة](story.md) | [components/LivesTogether.tsx:135](../../mobile/src/components/LivesTogether.tsx#L135) |
| `PersonBattles` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:359](../../mobile/src/components/PersonView.tsx#L359) |
| `LifeScreen` | (back) | [التراجم](tarajim.md) | [screens/life.tsx:42](../../mobile/src/screens/life.tsx#L42) |
|  | (onPerson) | [الترجمة](person.md) | [screens/life.tsx:53](../../mobile/src/screens/life.tsx#L53) |

## Sheets

- `LifeSheet`
- `PersonPickerSheet`
- `TieSheet`
