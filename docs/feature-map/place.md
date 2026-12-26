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
- [الغزوة](battle.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [الترجمة](person.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BattleParts` | (onPress) | [القصة](story.md) | [components/battles/PlaceBody.tsx:53](../../mobile/src/components/battles/PlaceBody.tsx#L53) |
|  | كل قصص ‹› | [القصة](story.md) | [components/battles/PlaceBody.tsx:58](../../mobile/src/components/battles/PlaceBody.tsx#L58) |
|  | كل قصص ‹› | [باب من قصص السيرة](story-chapter.md) | [components/battles/PlaceBody.tsx:58](../../mobile/src/components/battles/PlaceBody.tsx#L58) |
|  | كل من استشهد في ‹› | [الغزوة](battle.md) | [components/battles/PlaceBody.tsx:64](../../mobile/src/components/battles/PlaceBody.tsx#L64) |
| `AyatHereCard` | (onPress) | [صفحة الآية](ayah.md) | [components/battles/PlaceBody.tsx:74](../../mobile/src/components/battles/PlaceBody.tsx#L74) |
| `PlaceBody` | (onPress) | [الترجمة](person.md) | [components/battles/PlaceBody.tsx:115](../../mobile/src/components/battles/PlaceBody.tsx#L115) |
|  | (way) | [الغزوة](battle.md) | [components/battles/PlaceBody.tsx:131](../../mobile/src/components/battles/PlaceBody.tsx#L131) |
|  | (onPress) | [الغزوة](battle.md) | [components/battles/PlaceBody.tsx:137](../../mobile/src/components/battles/PlaceBody.tsx#L137) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:36](../../mobile/src/components/tarajim/PersonCards.tsx#L36) |
| `PlaceScreen` | ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [screens/place.tsx:30](../../mobile/src/screens/place.tsx#L30) |

## Sheets

None of its own.
