# حديث الأربعين

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/hadith-forty.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حديث الأربعين"]
  style me stroke-width:3px
  me -- "…" --> out0["حديث الصحيح"]
  me -- "…" --> out1["الحديث"]
  me -- "…" --> out2["رواية الصحيح"]
```

## Ways in

- [الرئيسية](home.md)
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
| `FortyHadith` | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:116](../../mobile/src/components/FortyHadith.tsx#L116) |
| `HadithFortyScreen` | (back) | [الحديث](hadith.md) | [screens/hadithForty.tsx:20](../../mobile/src/screens/hadithForty.tsx#L20) |
|  | (unit) | [رواية الصحيح](hadith-unit.md) | [screens/hadithForty.tsx:22](../../mobile/src/screens/hadithForty.tsx#L22) |

## Sheets

None of its own.
