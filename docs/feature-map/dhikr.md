# الذكر

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/dhikr.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الذكر"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "افتح تفاصيل الذكر" --> out1["تفاصيل الذكر"]
  me -- "…" --> out2["القبلة والأذكار"]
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
| `SahihReport` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:259](../../mobile/src/components/Adhkar.tsx#L259) |
| `OtherNarrations` | ‹›، ‹›، يفتح الحديث | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:291](../../mobile/src/components/Adhkar.tsx#L291) |
| `DhikrCard` | افتح تفاصيل الذكر | [تفاصيل الذكر](dhikr-details.md) | [components/Adhkar.tsx:336](../../mobile/src/components/Adhkar.tsx#L336) |
| `DhikrScreen` | (back) | [القبلة والأذكار](utilities.md) | [screens/dhikr.tsx:46](../../mobile/src/screens/dhikr.tsx#L46) |

## Sheets

None of its own.
