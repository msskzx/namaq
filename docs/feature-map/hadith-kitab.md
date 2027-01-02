# أبواب الكتاب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-kitab.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["أبواب الكتاب"]
  style me stroke-width:3px
  me -- "افتح تفاصيل ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["الحديث"]
```

## Ways in

- [المناقب](virtues.md)
- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [الحديث](hadith.md)
- [كتاب الحديث](hadith-book.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [حديث الصحيح](hadith-sahih.md)
- [القصة](story.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BabRow` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/BabRow.tsx:26](../../mobile/src/components/BabRow.tsx#L26) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/BabRow.tsx:26](../../mobile/src/components/BabRow.tsx#L26) |
| `KitabIndex` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:43](../../mobile/src/screens/hadithKitab.tsx#L43) |
| `BabHead` | ‹›‹› | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:95](../../mobile/src/screens/hadithKitab.tsx#L95) |
| `HadithStep` | افتح تفاصيل ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/hadithKitab.tsx:112](../../mobile/src/screens/hadithKitab.tsx#L112) |
| `BabPages` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:143](../../mobile/src/screens/hadithKitab.tsx#L143) |
| `HadithKitabScreen` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:164](../../mobile/src/screens/hadithKitab.tsx#L164) |

## Sheets

None of its own.
