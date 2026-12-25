# باب من قصص السيرة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/story-chapter.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["باب من قصص السيرة"]
  style me stroke-width:3px
  me -- "صفحة الغزوة" --> out0["الغزوة"]
  me -- "…" --> out1["القصة"]
```

## Ways in

- [الرئيسية](home.md)
- [الغزوة](battle.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [حياتهم جنبًا إلى جنب](life.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [البحث](search.md)
- [قصص السيرة](stories.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `StoryChapterScreen` | صفحة الغزوة | [الغزوة](battle.md) | [screens/storyChapter.tsx:40](../../mobile/src/screens/storyChapter.tsx#L40) |
|  | (onPress) | [القصة](story.md) | [screens/storyChapter.tsx:46](../../mobile/src/screens/storyChapter.tsx#L46) |

## Sheets

None of its own.
