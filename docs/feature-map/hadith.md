# الحديث

`mobile/src/app/(tabs)/(hadith)/hadith.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الحديث"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["كتاب الحديث"]
  me -- "…" --> out2["القبلة والأذكار"]
  me -- "…" --> out3["منظومة البيقوني"]
  me -- "…" --> out4["أبواب الكتاب"]
  me -- "…" --> out5["حديث الأربعين"]
```

## Ways in

- The tab bar's «الحديث».
- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [كتاب الحديث](hadith-book.md)
- [حديث الأربعين](hadith-forty.md)
- [أبواب الكتاب](hadith-kitab.md)
- [حديث الصحيح](hadith-sahih.md)
- [رواية الصحيح](hadith-unit.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ContinueHadithPost` | (open) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1379](../../mobile/src/components/HomeFeed.tsx#L1379) |
|  | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1385](../../mobile/src/components/HomeFeed.tsx#L1385) |
| `Books` | (onPress) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:39](../../mobile/src/screens/hadith.tsx#L39) |
|  | (onPress) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:40](../../mobile/src/screens/hadith.tsx#L40) |
|  | (onPress) | [القبلة والأذكار](utilities.md) | [screens/hadith.tsx:41](../../mobile/src/screens/hadith.tsx#L41) |
|  | (onPress) | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:42](../../mobile/src/screens/hadith.tsx#L42) |
| `Hit` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:62](../../mobile/src/screens/hadith.tsx#L62) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:62](../../mobile/src/screens/hadith.tsx#L62) |
| `HadithScreen` | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:108](../../mobile/src/screens/hadith.tsx#L108) |

## Sheets

None of its own.
