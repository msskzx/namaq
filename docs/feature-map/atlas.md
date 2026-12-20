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
| `BattleRow` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:65](../../mobile/src/screens/atlas.tsx#L65) |
| `AtlasBattle` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:82](../../mobile/src/screens/atlas.tsx#L82) |
| `BattleCard` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:104](../../mobile/src/screens/atlas.tsx#L104) |

## Sheets

None of its own.
