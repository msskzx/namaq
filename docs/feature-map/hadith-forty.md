# حديث الأربعين

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-forty.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["حديث الأربعين"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["المشهد"]
  me -- "…" --> out2["رواية الصحيح"]
  me -- "…" --> out3["الحديث"]
  me -.-> sheet0{{"MoreMenu"}}
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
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
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:63](../../mobile/src/components/FortyHadith.tsx#L63) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:67](../../mobile/src/components/FortyHadith.tsx#L67) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `FortyPage` | (unit) | [رواية الصحيح](hadith-unit.md) | [screens/hadithForty.tsx:27](../../mobile/src/screens/hadithForty.tsx#L27) |
| `HadithFortyScreen` | (back) | [الحديث](hadith.md) | [screens/hadithForty.tsx:54](../../mobile/src/screens/hadithForty.tsx#L54) |

## Sheets

- `MoreMenu`
