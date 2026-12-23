# قصص السيرة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/stories.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصص السيرة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["التراجم"]) --> me
  me -- "…" --> out0["القصة"]
  me -- "…" --> out1["باب من قصص السيرة"]
  me -- "صفحة الغزوة" --> out2["الغزوة"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ChapterCard` | (way) | [القصة](story.md) | [components/stories/ChapterCard.tsx:11](../../mobile/src/components/stories/ChapterCard.tsx#L11) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/stories/ChapterCard.tsx:11](../../mobile/src/components/stories/ChapterCard.tsx#L11) |
| `StoryRow` | (onPress) | [القصة](story.md) | [screens/stories.tsx:35](../../mobile/src/screens/stories.tsx#L35) |
| `BattleLink` | صفحة الغزوة | [الغزوة](battle.md) | [screens/stories.tsx:44](../../mobile/src/screens/stories.tsx#L44) |

## Sheets

None of its own.
