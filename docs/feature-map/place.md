# صفحة الموضع

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/place.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الموضع"]
  style me stroke-width:3px
  me -- "كل قصص ‹›" --> out0["القصة"]
  me -- "كل قصص ‹›" --> out1["باب من قصص السيرة"]
  me -- "كل من استشهد في ‹›" --> out2["الغزوة"]
  me -- "…" --> out3["صفحة الآية"]
  me -- "…" --> out4["الترجمة"]
  me -- "…" --> out5["الغزوات والمعارك"]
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
- [البحث](search.md)
- [القرآن](quran.md)
- [الغزوات والمعارك](atlas.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [قسم من الآية](ayah-part.md)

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
| `PersonRow` | (way) | [الترجمة](person.md) | [components/tarajim/PersonRows.tsx:44](../../mobile/src/components/tarajim/PersonRows.tsx#L44) |
| `PlaceScreen` | ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [screens/place.tsx:31](../../mobile/src/screens/place.tsx#L31) |

## Sheets

None of its own.
