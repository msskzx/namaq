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
| `BabRow` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:49](../../mobile/src/screens/hadithKitab.tsx#L49) |
| `KitabIndex` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:70](../../mobile/src/screens/hadithKitab.tsx#L70) |
| `BabHead` | ‹›‹› | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:119](../../mobile/src/screens/hadithKitab.tsx#L119) |
| `HadithStep` | افتح تفاصيل ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/hadithKitab.tsx:136](../../mobile/src/screens/hadithKitab.tsx#L136) |
| `BabPages` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:191](../../mobile/src/screens/hadithKitab.tsx#L191) |
| `HadithKitabScreen` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:213](../../mobile/src/screens/hadithKitab.tsx#L213) |

## Sheets

None of its own.
