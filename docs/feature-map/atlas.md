# الغزوات والمعارك

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/atlas.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الغزوات والمعارك"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["عادت إليك"]) --> me
  in2(["العلم"]) --> me
  in3(["مدونتي"]) --> me
  in4(["البحث"]) --> me
  in5(["التراجم"]) --> me
  me -- "افتح ‹›" --> out0["الغزوة"]
```

## Ways in

- [الرئيسية](home.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BattleRow` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:64](../../mobile/src/screens/atlas.tsx#L64) |
| `AtlasBattle` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:81](../../mobile/src/screens/atlas.tsx#L81) |
| `BattleCard` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:103](../../mobile/src/screens/atlas.tsx#L103) |

## Sheets

None of its own.
