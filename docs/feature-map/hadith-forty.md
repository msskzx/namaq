# حديث الأربعين

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/hadith-forty.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حديث الأربعين"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["رواية الصحيح"]
  me -- "…" --> out2["الحديث"]
```

## Ways in

- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الحديث](hadith.md)
- [كتاب الحديث](hadith-book.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BookRecords` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:57](../../mobile/src/components/FortyHadith.tsx#L57) |
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:138](../../mobile/src/components/FortyHadith.tsx#L138) |
| `FortyPage` | (unit) | [رواية الصحيح](hadith-unit.md) | [screens/hadithForty.tsx:23](../../mobile/src/screens/hadithForty.tsx#L23) |
| `HadithFortyScreen` | (back) | [الحديث](hadith.md) | [screens/hadithForty.tsx:46](../../mobile/src/screens/hadithForty.tsx#L46) |

## Sheets

None of its own.
