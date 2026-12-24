# الغزوات والمعارك

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/atlas.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الغزوات والمعارك"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["الغزوة"]
```

## Ways in

- [الرئيسية](home.md)
- [الغزوة](battle.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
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
