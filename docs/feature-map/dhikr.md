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
| `SahihReport` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:262](../../mobile/src/components/Adhkar.tsx#L262) |
| `OtherNarrations` | ‹›، ‹›، يفتح الحديث | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:294](../../mobile/src/components/Adhkar.tsx#L294) |
| `DhikrCard` | افتح تفاصيل الذكر | [تفاصيل الذكر](dhikr-details.md) | [components/Adhkar.tsx:323](../../mobile/src/components/Adhkar.tsx#L323) |
| `DhikrScreen` | (back) | [القبلة والأذكار](utilities.md) | [screens/dhikr.tsx:53](../../mobile/src/screens/dhikr.tsx#L53) |

## Sheets

None of its own.
