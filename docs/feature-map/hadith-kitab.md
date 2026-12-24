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
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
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
| `SahihHadithCard` | (way) | [حديث الصحيح](hadith-sahih.md) | [components/Sahih.tsx:97](../../mobile/src/components/Sahih.tsx#L97) |
| `BabRow` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:37](../../mobile/src/screens/hadithKitab.tsx#L37) |
| `KitabIndex` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:60](../../mobile/src/screens/hadithKitab.tsx#L60) |
| `BabPage` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:95](../../mobile/src/screens/hadithKitab.tsx#L95) |
|  | (go) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:96](../../mobile/src/screens/hadithKitab.tsx#L96) |
|  | ‹›‹› | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithKitab.tsx:106](../../mobile/src/screens/hadithKitab.tsx#L106) |
| `HadithKitabScreen` | (back) | [الحديث](hadith.md) | [screens/hadithKitab.tsx:134](../../mobile/src/screens/hadithKitab.tsx#L134) |

## Sheets

None of its own.
