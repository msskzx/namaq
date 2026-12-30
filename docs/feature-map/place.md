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
- [الغزوات والمعارك](atlas.md)
- [خريطة أماكنه](person-map.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [صفحة الآية](ayah.md)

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
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:36](../../mobile/src/components/tarajim/PersonCards.tsx#L36) |
| `PlaceScreen` | ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [screens/place.tsx:31](../../mobile/src/screens/place.tsx#L31) |

## Sheets

None of its own.
