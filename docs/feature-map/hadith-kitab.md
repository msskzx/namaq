# أبواب الكتاب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-kitab.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["أبواب الكتاب"]
  style me stroke-width:3px
  me -- "…" --> out0["حديث الصحيح"]
  me -- "…" --> out1["الحديث"]
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [حديث الصحيح](hadith-sahih.md)
- [القصة](story.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الحديث](hadith.md)
- [كتاب الحديث](hadith-book.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihHadithCard` | (way) | [حديث الصحيح](hadith-sahih.md) | [components/Sahih.tsx:91](../../mobile/src/components/Sahih.tsx#L91) |
| `BabRow` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:40](../../mobile/src/screens/hadithKitab.tsx#L40) |
| `KitabIndex` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:61](../../mobile/src/screens/hadithKitab.tsx#L61) |
| `BabPage` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:99](../../mobile/src/screens/hadithKitab.tsx#L99) |
|  | (go) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:100](../../mobile/src/screens/hadithKitab.tsx#L100) |
|  | ‹›‹› | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:111](../../mobile/src/screens/hadithKitab.tsx#L111) |
| `HadithKitabScreen` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:145](../../mobile/src/screens/hadithKitab.tsx#L145) |

## Sheets

None of its own.
