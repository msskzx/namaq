# الغزوات والمعارك

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/atlas.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الغزوات والمعارك"]
  style me stroke-width:3px
  me -- "كل قصص ‹›" --> out0["القصة"]
  me -- "كل قصص ‹›" --> out1["باب من قصص السيرة"]
  me -- "كل من استشهد في ‹›" --> out2["الغزوة"]
  me -- "…" --> out3["صفحة الآية"]
  me -- "…" --> out4["الترجمة"]
  me -- "…" --> out5["صفحة الموضع"]
  me -.-> sheet0{{"PlaceSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [قسم من الغزوة](battle-part.md)
- [الغزوة](battle.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [صفحة الموضع](place.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BattleParts` | (onPress) | [القصة](story.md) | [components/battles/PlaceBody.tsx:54](../../mobile/src/components/battles/PlaceBody.tsx#L54) |
|  | كل قصص ‹› | [القصة](story.md) | [components/battles/PlaceBody.tsx:59](../../mobile/src/components/battles/PlaceBody.tsx#L59) |
|  | كل قصص ‹› | [باب من قصص السيرة](story-chapter.md) | [components/battles/PlaceBody.tsx:59](../../mobile/src/components/battles/PlaceBody.tsx#L59) |
|  | كل من استشهد في ‹› | [الغزوة](battle.md) | [components/battles/PlaceBody.tsx:65](../../mobile/src/components/battles/PlaceBody.tsx#L65) |
| `AyatHereCard` | (onPress) | [صفحة الآية](ayah.md) | [components/battles/PlaceBody.tsx:75](../../mobile/src/components/battles/PlaceBody.tsx#L75) |
| `PlaceBody` | (onPress) | [الترجمة](person.md) | [components/battles/PlaceBody.tsx:117](../../mobile/src/components/battles/PlaceBody.tsx#L117) |
|  | (way) | [الغزوة](battle.md) | [components/battles/PlaceBody.tsx:133](../../mobile/src/components/battles/PlaceBody.tsx#L133) |
|  | (onPress) | [الغزوة](battle.md) | [components/battles/PlaceBody.tsx:139](../../mobile/src/components/battles/PlaceBody.tsx#L139) |
| `PlaceCard` | (onPress) | [صفحة الموضع](place.md) | [components/battles/PlaceKinds.tsx:39](../../mobile/src/components/battles/PlaceKinds.tsx#L39) |
| `PlaceRow` | (onPress) | [صفحة الموضع](place.md) | [components/battles/PlaceKinds.tsx:57](../../mobile/src/components/battles/PlaceKinds.tsx#L57) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:36](../../mobile/src/components/tarajim/PersonCards.tsx#L36) |
| `BattleRow` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:94](../../mobile/src/screens/atlas.tsx#L94) |
| `AtlasBattle` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:111](../../mobile/src/screens/atlas.tsx#L111) |
| `BattleCard` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:134](../../mobile/src/screens/atlas.tsx#L134) |

## Sheets

- `PlaceSheet`
