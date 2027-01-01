# باب من قصص السيرة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/story-chapter.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["باب من قصص السيرة"]
  style me stroke-width:3px
  me -- "…" --> out0["الترجمة"]
  me -- "…" --> out1["القصة"]
  me -- "صفحة الغزوة" --> out2["الغزوة"]
  me -.-> sheet0{{"MoreMenu"}}
  me -.-> sheet1{{"PassageMenu"}}
```

## Ways in

- [الرئيسية](home.md)
- [الغزوة](battle.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [رواية من الغزوة](battle-report.md)
- [مدونتي](library.md)
- [حياتهم معًا](life.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [قصص السيرة](stories.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:193](../../mobile/src/components/battles/BattleParts.tsx#L193) |
| `StoryChapterScreen` | (onPress) | [القصة](story.md) | [screens/storyChapter.tsx:38](../../mobile/src/screens/storyChapter.tsx#L38) |
|  | (onPress) | [باب من قصص السيرة](story-chapter.md) | [screens/storyChapter.tsx:38](../../mobile/src/screens/storyChapter.tsx#L38) |
|  | صفحة الغزوة | [الغزوة](battle.md) | [screens/storyChapter.tsx:54](../../mobile/src/screens/storyChapter.tsx#L54) |
|  | (onPress) | [القصة](story.md) | [screens/storyChapter.tsx:62](../../mobile/src/screens/storyChapter.tsx#L62) |

## Sheets

- `MoreMenu`
- `PassageMenu`
