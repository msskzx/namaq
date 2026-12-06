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
  me -.-> sheet0{{"DrawerSheet"}}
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
| `BattleRow` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:45](../../mobile/src/screens/atlas.tsx#L45) |
| `AtlasBattle` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:62](../../mobile/src/screens/atlas.tsx#L62) |

## Sheets

- `DrawerSheet`
