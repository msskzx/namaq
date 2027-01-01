# الذكر

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/dhikr.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الذكر"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "افتح تفاصيل الذكر" --> out1["تفاصيل الذكر"]
  me -- "…" --> out2["المشهد"]
  me -- "…" --> out3["القبلة والأذكار"]
  me -.-> sheet0{{"MoreMenu"}}
```

## Ways in

- [القبلة والأذكار](utilities.md)
- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihReport` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:292](../../mobile/src/components/Adhkar.tsx#L292) |
| `OtherNarrations` | ‹›، ‹›، يفتح الحديث | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:324](../../mobile/src/components/Adhkar.tsx#L324) |
| `DhikrCard` | افتح تفاصيل الذكر | [تفاصيل الذكر](dhikr-details.md) | [components/Adhkar.tsx:369](../../mobile/src/components/Adhkar.tsx#L369) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `DhikrScreen` | (back) | [القبلة والأذكار](utilities.md) | [screens/dhikr.tsx:48](../../mobile/src/screens/dhikr.tsx#L48) |

## Sheets

- `MoreMenu`
