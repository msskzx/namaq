# قصص السيرة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/stories.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصص السيرة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["القرآن"]) --> me
  in4(["قصة النبي"]) --> me
  in5(["قصص الأنبياء"]) --> me
  in6(["التراجم"]) --> me
  me -- "…" --> out0["القصة"]
  me -- "…" --> out1["باب من قصص السيرة"]
  me -- "صفحة الغزوة" --> out2["الغزوة"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [قصة النبي](prophets-slug.md)
- [قصص الأنبياء](prophets.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ChapterTile` | (way) | [القصة](story.md) | [components/stories/ChapterTile.tsx:10](../../mobile/src/components/stories/ChapterTile.tsx#L10) |
|  | (way) | [باب من قصص السيرة](story-chapter.md) | [components/stories/ChapterTile.tsx:10](../../mobile/src/components/stories/ChapterTile.tsx#L10) |
| `StoryRow` | (onPress) | [القصة](story.md) | [screens/stories.tsx:33](../../mobile/src/screens/stories.tsx#L33) |
| `BattleLink` | صفحة الغزوة | [الغزوة](battle.md) | [screens/stories.tsx:42](../../mobile/src/screens/stories.tsx#L42) |

## Sheets

None of its own.
