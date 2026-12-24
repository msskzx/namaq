# الغزوات والمعارك

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/atlas.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الغزوات والمعارك"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["سؤال من البحث"]) --> me
  in2(["عادت إليك"]) --> me
  in3(["العلم"]) --> me
  in4(["مدونتي"]) --> me
  in5(["البحث"]) --> me
  in6(["التراجم"]) --> me
  me -- "افتح ‹›" --> out0["الغزوة"]
```

## Ways in

- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BattleRow` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:67](../../mobile/src/screens/atlas.tsx#L67) |
| `AtlasBattle` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:84](../../mobile/src/screens/atlas.tsx#L84) |
| `BattleCard` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:107](../../mobile/src/screens/atlas.tsx#L107) |

## Sheets

None of its own.
