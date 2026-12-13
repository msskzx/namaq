# الحديث

`mobile/src/app/(tabs)/(hadith)/hadith.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الحديث"]
  style me stroke-width:3px
  me -- "الأذكار" --> out0["الأدوات والأذكار"]
  me -- "افتح ‹›" --> out1["حديث الصحيح"]
  me -- "…" --> out2["حديث الأربعين"]
  me -- "المنظومة كاملة" --> out3["منظومة البيقوني"]
  me -- "المصطلحات" --> out4["مصطلحات الحديث"]
  me -- "…" --> out5["أبواب الكتاب"]
  me -- "…" --> out6["كتاب الحديث"]
```

## Ways in

- The tab bar's «الحديث».
- [الرئيسية](home.md)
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
| `AdhkarBook` | الأذكار | [الأدوات والأذكار](utilities.md) | [components/Adhkar.tsx:91](../../mobile/src/components/Adhkar.tsx#L91) |
|  | أذكار ‹› | [الأدوات والأذكار](utilities.md) | [components/Adhkar.tsx:98](../../mobile/src/components/Adhkar.tsx#L98) |
|  | الأذكار كلها | [الأدوات والأذكار](utilities.md) | [components/Adhkar.tsx:99](../../mobile/src/components/Adhkar.tsx#L99) |
| `ContinueCard` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:44](../../mobile/src/screens/hadith.tsx#L44) |
| `FortyShape` | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:64](../../mobile/src/screens/hadith.tsx#L64) |
| `BayquniyyaShape` | (onPress) | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:72](../../mobile/src/screens/hadith.tsx#L72) |
|  | المنظومة كاملة | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:79](../../mobile/src/screens/hadith.tsx#L79) |
|  | المصطلحات | [مصطلحات الحديث](hadith-terms.md) | [screens/hadith.tsx:80](../../mobile/src/screens/hadith.tsx#L80) |
| `Hit` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:96](../../mobile/src/screens/hadith.tsx#L96) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:96](../../mobile/src/screens/hadith.tsx#L96) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:96](../../mobile/src/screens/hadith.tsx#L96) |
| `HadithScreen` | (onPress) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:145](../../mobile/src/screens/hadith.tsx#L145) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:159](../../mobile/src/screens/hadith.tsx#L159) |
|  | (onOpenKitab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:159](../../mobile/src/screens/hadith.tsx#L159) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:163](../../mobile/src/screens/hadith.tsx#L163) |

## Sheets

None of its own.
