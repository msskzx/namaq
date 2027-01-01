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
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [البحث](search.md)
- [صفحة الموضع](place.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BattleParts` | (onPress) | [القصة](story.md) | [components/battles/PlaceBody.tsx:55](../../mobile/src/components/battles/PlaceBody.tsx#L55) |
|  | كل قصص ‹› | [القصة](story.md) | [components/battles/PlaceBody.tsx:60](../../mobile/src/components/battles/PlaceBody.tsx#L60) |
|  | كل قصص ‹› | [باب من قصص السيرة](story-chapter.md) | [components/battles/PlaceBody.tsx:60](../../mobile/src/components/battles/PlaceBody.tsx#L60) |
|  | كل من استشهد في ‹› | [الغزوة](battle.md) | [components/battles/PlaceBody.tsx:66](../../mobile/src/components/battles/PlaceBody.tsx#L66) |
| `AyatHereCard` | (onPress) | [صفحة الآية](ayah.md) | [components/battles/PlaceBody.tsx:76](../../mobile/src/components/battles/PlaceBody.tsx#L76) |
| `PlaceBody` | (onPress) | [الترجمة](person.md) | [components/battles/PlaceBody.tsx:119](../../mobile/src/components/battles/PlaceBody.tsx#L119) |
|  | (way) | [الغزوة](battle.md) | [components/battles/PlaceBody.tsx:135](../../mobile/src/components/battles/PlaceBody.tsx#L135) |
|  | (onPress) | [الغزوة](battle.md) | [components/battles/PlaceBody.tsx:141](../../mobile/src/components/battles/PlaceBody.tsx#L141) |
| `PlaceCard` | (onPress) | [صفحة الموضع](place.md) | [components/battles/PlaceKinds.tsx:48](../../mobile/src/components/battles/PlaceKinds.tsx#L48) |
| `PlaceRow` | (onPress) | [صفحة الموضع](place.md) | [components/battles/PlaceKinds.tsx:67](../../mobile/src/components/battles/PlaceKinds.tsx#L67) |
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:74](../../mobile/src/components/tarajim/PersonPlaces.tsx#L74) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:76](../../mobile/src/components/tarajim/PersonPlaces.tsx#L76) |
| `PersonRow` | (way) | [الترجمة](person.md) | [components/tarajim/PersonRows.tsx:44](../../mobile/src/components/tarajim/PersonRows.tsx#L44) |
| `BattleRow` | افتح ‹› | [الغزوة](battle.md) | [screens/atlas.tsx:102](../../mobile/src/screens/atlas.tsx#L102) |
| `AtlasBattle` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:119](../../mobile/src/screens/atlas.tsx#L119) |
| `BattleCard` | (onPress) | [الغزوة](battle.md) | [screens/atlas.tsx:141](../../mobile/src/screens/atlas.tsx#L141) |

## Sheets

- `PlaceSheet`
