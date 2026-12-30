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
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `LifePeople` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LivesTogether.tsx:46](../../mobile/src/components/LivesTogether.tsx#L46) |
| `ItemRow` | (onPress) | [الغزوة](battle.md) | [components/LivesTogether.tsx:70](../../mobile/src/components/LivesTogether.tsx#L70) |
|  | (onPress) | [القصة](story.md) | [components/LivesTogether.tsx:70](../../mobile/src/components/LivesTogether.tsx#L70) |
| `ChapterGroup` | (way) | [الغزوة](battle.md) | [components/LivesTogether.tsx:88](../../mobile/src/components/LivesTogether.tsx#L88) |
|  | (way) | [القصة](story.md) | [components/LivesTogether.tsx:88](../../mobile/src/components/LivesTogether.tsx#L88) |
|  | (way) | [الغزوة](battle.md) | [components/LivesTogether.tsx:88](../../mobile/src/components/LivesTogether.tsx#L88) |
|  | (way) | [القصة](story.md) | [components/LivesTogether.tsx:88](../../mobile/src/components/LivesTogether.tsx#L88) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/LivesTogether.tsx:88](../../mobile/src/components/LivesTogether.tsx#L88) |
| `OwnItems` | ‹›: ‹› | [الغزوة](battle.md) | [components/LivesTogether.tsx:123](../../mobile/src/components/LivesTogether.tsx#L123) |
|  | ‹›: ‹› | [القصة](story.md) | [components/LivesTogether.tsx:123](../../mobile/src/components/LivesTogether.tsx#L123) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:334](../../mobile/src/components/PersonView.tsx#L334) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `LifeScreen` | (back) | [التراجم](tarajim.md) | [screens/life.tsx:36](../../mobile/src/screens/life.tsx#L36) |
|  | (onPerson) | [الترجمة](person.md) | [screens/life.tsx:54](../../mobile/src/screens/life.tsx#L54) |

## Sheets

- `LifeSheet`
- `PersonPickerSheet`
- `TieSheet`
