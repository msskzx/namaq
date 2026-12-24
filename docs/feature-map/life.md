# حياتهم جنبًا إلى جنب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/life.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حياتهم جنبًا إلى جنب"]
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
- [الترجمة](person.md)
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
| `LifePeople` | افتح ترجمة ‹› | [الترجمة](person.md) | [components/LivesTogether.tsx:45](../../mobile/src/components/LivesTogether.tsx#L45) |
| `ItemRow` | (onPress) | [الغزوة](battle.md) | [components/LivesTogether.tsx:69](../../mobile/src/components/LivesTogether.tsx#L69) |
|  | (onPress) | [القصة](story.md) | [components/LivesTogether.tsx:69](../../mobile/src/components/LivesTogether.tsx#L69) |
| `ChapterGroup` | (way) | [الغزوة](battle.md) | [components/LivesTogether.tsx:87](../../mobile/src/components/LivesTogether.tsx#L87) |
|  | (way) | [القصة](story.md) | [components/LivesTogether.tsx:87](../../mobile/src/components/LivesTogether.tsx#L87) |
|  | (way) | [الغزوة](battle.md) | [components/LivesTogether.tsx:87](../../mobile/src/components/LivesTogether.tsx#L87) |
|  | (way) | [القصة](story.md) | [components/LivesTogether.tsx:87](../../mobile/src/components/LivesTogether.tsx#L87) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/LivesTogether.tsx:87](../../mobile/src/components/LivesTogether.tsx#L87) |
| `OwnItems` | ‹›: ‹› | [الغزوة](battle.md) | [components/LivesTogether.tsx:121](../../mobile/src/components/LivesTogether.tsx#L121) |
|  | ‹›: ‹› | [القصة](story.md) | [components/LivesTogether.tsx:121](../../mobile/src/components/LivesTogether.tsx#L121) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:302](../../mobile/src/components/PersonView.tsx#L302) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `LifeScreen` | (back) | [التراجم](tarajim.md) | [screens/life.tsx:39](../../mobile/src/screens/life.tsx#L39) |
|  | (onPerson) | [الترجمة](person.md) | [screens/life.tsx:57](../../mobile/src/screens/life.tsx#L57) |

## Sheets

- `LifeSheet`
- `PersonPickerSheet`
- `TieSheet`
