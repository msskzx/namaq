# باب من قصص السيرة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/story-chapter.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["باب من قصص السيرة"]
  style me stroke-width:3px
  in0(["البحث"]) --> me
  in1(["القرآن"]) --> me
  in2(["قصص السيرة"]) --> me
  in3(["صفحة الموضع"]) --> me
  me -- "صفحة الغزوة" --> out0["الغزوة"]
  me -- "…" --> out1["القصة"]
```

## Ways in

- [البحث](search.md)
- [القرآن](quran.md)
- [قصص السيرة](stories.md)
- [صفحة الموضع](place.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `StoryChapterScreen` | صفحة الغزوة | [الغزوة](battle.md) | [screens/storyChapter.tsx:42](../../mobile/src/screens/storyChapter.tsx#L42) |
|  | (onPress) | [القصة](story.md) | [screens/storyChapter.tsx:48](../../mobile/src/screens/storyChapter.tsx#L48) |

## Sheets

None of its own.
