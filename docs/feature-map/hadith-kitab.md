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
| `BabRow` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:48](../../mobile/src/screens/hadithKitab.tsx#L48) |
| `KitabIndex` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:69](../../mobile/src/screens/hadithKitab.tsx#L69) |
| `BabHead` | ‹›‹› | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:121](../../mobile/src/screens/hadithKitab.tsx#L121) |
| `HadithStep` | افتح تفاصيل ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/hadithKitab.tsx:138](../../mobile/src/screens/hadithKitab.tsx#L138) |
| `BabPages` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:169](../../mobile/src/screens/hadithKitab.tsx#L169) |
| `HadithKitabScreen` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:190](../../mobile/src/screens/hadithKitab.tsx#L190) |

## Sheets

None of its own.
