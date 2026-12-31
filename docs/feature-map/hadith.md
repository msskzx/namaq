# الحديث

`mobile/src/app/(tabs)/(hadith)/hadith.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الحديث"]
  style me stroke-width:3px
  me -- "…" --> out0["أبواب الكتاب"]
  me -- "…" --> out1["حديث الصحيح"]
  me -- "…" --> out2["كتاب الحديث"]
  me -- "…" --> out3["القبلة والأذكار"]
  me -- "…" --> out4["منظومة البيقوني"]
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
| `ContinueHadithPost` | (way) | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:1383](../../mobile/src/components/HomeFeed.tsx#L1383) |
|  | (way) | [حديث الصحيح](hadith-sahih.md) | [components/HomeFeed.tsx:1383](../../mobile/src/components/HomeFeed.tsx#L1383) |
| `ReportCard` | (open) | [أبواب الكتاب](hadith-kitab.md) | [components/ReportCard.tsx:26](../../mobile/src/components/ReportCard.tsx#L26) |
|  | (open) | [حديث الصحيح](hadith-sahih.md) | [components/ReportCard.tsx:27](../../mobile/src/components/ReportCard.tsx#L27) |
| `Books` | (onPress) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:34](../../mobile/src/screens/hadith.tsx#L34) |
|  | (onPress) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:35](../../mobile/src/screens/hadith.tsx#L35) |
|  | (onPress) | [القبلة والأذكار](utilities.md) | [screens/hadith.tsx:36](../../mobile/src/screens/hadith.tsx#L36) |
|  | (onPress) | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:37](../../mobile/src/screens/hadith.tsx#L37) |
| `HadithScreen` | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:84](../../mobile/src/screens/hadith.tsx#L84) |

## Sheets

None of its own.
