# قصص السيرة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/stories.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصص السيرة"]
  style me stroke-width:3px
  in0(["البحث"]) --> me
  in1(["القرآن"]) --> me
  in2(["قصة النبي"]) --> me
  in3(["قصص الأنبياء"]) --> me
  in4(["التراجم"]) --> me
  me -- "…" --> out0["القصة"]
  me -- "…" --> out1["باب من قصص السيرة"]
  me -- "صفحة الغزوة" --> out2["الغزوة"]
```

## Ways in

- [البحث](search.md)
- [القرآن](quran.md)
- [قصة النبي](prophets-slug.md)
- [قصص الأنبياء](prophets.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ChapterTile` | (way) | [القصة](story.md) | [components/stories/ChapterTile.tsx:15](../../mobile/src/components/stories/ChapterTile.tsx#L15) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/stories/ChapterTile.tsx:15](../../mobile/src/components/stories/ChapterTile.tsx#L15) |
| `StoryRow` | (onPress) | [القصة](story.md) | [screens/stories.tsx:34](../../mobile/src/screens/stories.tsx#L34) |
| `BattleLink` | صفحة الغزوة | [الغزوة](battle.md) | [screens/stories.tsx:43](../../mobile/src/screens/stories.tsx#L43) |

## Sheets

None of its own.
