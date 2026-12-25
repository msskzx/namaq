# الغزوات والمعارك

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/atlas.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الغزوات والمعارك"]
  style me stroke-width:3px
  me -- "…" --> out0["صفحة الموضع"]
  me -- "افتح ‹›" --> out1["الغزوة"]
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
| `PlaceCard` | (onPress) | [صفحة الموضع](place.md) | [components/battles/PlaceKinds.tsx:39](../../mobile/src/components/battles/PlaceKinds.tsx#L39) |
| `PlaceRow` | (onPress) | [صفحة الموضع](place.md) | [components/battles/PlaceKinds.tsx:57](../../mobile/src/components/battles/PlaceKinds.tsx#L57) |
| `BattleRow` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:73](../../mobile/src/screens/atlas.tsx#L73) |
| `AtlasBattle` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:90](../../mobile/src/screens/atlas.tsx#L90) |
| `BattleCard` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:113](../../mobile/src/screens/atlas.tsx#L113) |

## Sheets

None of its own.
