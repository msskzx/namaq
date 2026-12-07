# قصص السيرة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/stories.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصص السيرة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["القرآن"]) --> me
  in4(["التراجم"]) --> me
  me -- "…" --> out0["القصة"]
  me -- "صفحة الغزوة" --> out1["الغزوة"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `StoryRow` | (onPress) | [القصة](story.md) | [screens/stories.tsx:33](../../mobile/src/screens/stories.tsx#L33) |
| `BattleLink` | صفحة الغزوة | [الغزوة](battle.md) | [screens/stories.tsx:42](../../mobile/src/screens/stories.tsx#L42) |
| `ChapterCard` | (onPress) | [الغزوة](battle.md) | [screens/stories.tsx:61](../../mobile/src/screens/stories.tsx#L61) |

## Sheets

None of its own.
