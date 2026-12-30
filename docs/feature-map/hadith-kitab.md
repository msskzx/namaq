# أبواب الكتاب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-kitab.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["أبواب الكتاب"]
  style me stroke-width:3px
  me -- "…" --> out0["الحديث"]
  me -- "افتح تفاصيل ‹›" --> out1["حديث الصحيح"]
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [الحديث](hadith.md)
- [حديث الصحيح](hadith-sahih.md)
- [القصة](story.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [كتاب الحديث](hadith-book.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BabRow` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:47](../../mobile/src/screens/hadithKitab.tsx#L47) |
| `KitabIndex` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:68](../../mobile/src/screens/hadithKitab.tsx#L68) |
| `BabHead` | ‹›‹› | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:117](../../mobile/src/screens/hadithKitab.tsx#L117) |
| `HadithStep` | افتح تفاصيل ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/hadithKitab.tsx:134](../../mobile/src/screens/hadithKitab.tsx#L134) |
| `BabPages` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:167](../../mobile/src/screens/hadithKitab.tsx#L167) |
| `HadithKitabScreen` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:189](../../mobile/src/screens/hadithKitab.tsx#L189) |

## Sheets

None of its own.
