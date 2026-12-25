# حديث الأربعين

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-forty.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حديث الأربعين"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "افتح مشهد ‹›" --> out1["المشهد"]
  me -- "…" --> out2["رواية الصحيح"]
  me -- "…" --> out3["الحديث"]
```

## Ways in

- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [المشهد](scene.md)
- [الحديث](hadith.md)
- [كتاب الحديث](hadith-book.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:62](../../mobile/src/components/FortyHadith.tsx#L62) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:66](../../mobile/src/components/FortyHadith.tsx#L66) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:15](../../mobile/src/components/scenes/SceneLinkCard.tsx#L15) |
| `FortyPage` | (unit) | [رواية الصحيح](hadith-unit.md) | [screens/hadithForty.tsx:25](../../mobile/src/screens/hadithForty.tsx#L25) |
| `HadithFortyScreen` | (back) | [الحديث](hadith.md) | [screens/hadithForty.tsx:49](../../mobile/src/screens/hadithForty.tsx#L49) |

## Sheets

None of its own.
