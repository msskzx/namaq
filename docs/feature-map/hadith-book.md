# كتاب الحديث

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-book.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["كتاب الحديث"]
  style me stroke-width:3px
  me -- "…" --> out0["أبواب الكتاب"]
  me -- "…" --> out1["حديث الصحيح"]
  me -- "…" --> out2["الحديث"]
  me -- "…" --> out3["حديث الأربعين"]
```

## Ways in

- [الرئيسية](home.md)
- [المكتبة](books.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الحديث](hadith.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ReportCard` | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/ReportCard.tsx:26](../../mobile/src/components/ReportCard.tsx#L26) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/ReportCard.tsx:27](../../mobile/src/components/ReportCard.tsx#L27) |
| `HadithBookScreen` | (back) | [الحديث](hadith.md) | [screens/hadithBook.tsx:32](../../mobile/src/screens/hadithBook.tsx#L32) |
|  | (onOpenKitab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithBook.tsx:61](../../mobile/src/screens/hadithBook.tsx#L61) |
|  | (onOpen) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithBook.tsx:65](../../mobile/src/screens/hadithBook.tsx#L65) |
|  | (onOpenBab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithBook.tsx:65](../../mobile/src/screens/hadithBook.tsx#L65) |
|  | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadithBook.tsx:67](../../mobile/src/screens/hadithBook.tsx#L67) |

## Sheets

None of its own.
