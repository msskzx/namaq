# الحديث

`mobile/src/app/(tabs)/(hadith)/hadith.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الحديث"]
  style me stroke-width:3px
  me -- "…" --> out0["حديث الصحيح"]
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
| `ContinueCard` | (way) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:42](../../mobile/src/screens/hadith.tsx#L42) |
| `Books` | (onPress) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:56](../../mobile/src/screens/hadith.tsx#L56) |
|  | (onPress) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:57](../../mobile/src/screens/hadith.tsx#L57) |
|  | (onPress) | [القبلة والأذكار](utilities.md) | [screens/hadith.tsx:58](../../mobile/src/screens/hadith.tsx#L58) |
|  | (onPress) | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:59](../../mobile/src/screens/hadith.tsx#L59) |
| `Hit` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:79](../../mobile/src/screens/hadith.tsx#L79) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:79](../../mobile/src/screens/hadith.tsx#L79) |
| `HadithScreen` | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:125](../../mobile/src/screens/hadith.tsx#L125) |

## Sheets

None of its own.
