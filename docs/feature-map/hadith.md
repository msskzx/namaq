# الحديث

`mobile/src/app/(tabs)/(hadith)/hadith.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الحديث"]
  style me stroke-width:3px
  me -- "أذكار ‹›" --> out0["القبلة والأذكار"]
  me -- "…" --> out1["حديث الصحيح"]
  me -- "…" --> out2["حديث الأربعين"]
  me -- "المنظومة كاملة" --> out3["منظومة البيقوني"]
  me -- "المصطلحات" --> out4["مصطلحات الحديث"]
  me -- "…" --> out5["أبواب الكتاب"]
  me -- "…" --> out6["كتاب الحديث"]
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
| `AdhkarBook` | (onPress) | [القبلة والأذكار](utilities.md) | [components/Adhkar.tsx:95](../../mobile/src/components/Adhkar.tsx#L95) |
|  | أذكار ‹› | [القبلة والأذكار](utilities.md) | [components/Adhkar.tsx:97](../../mobile/src/components/Adhkar.tsx#L97) |
|  | الأذكار كلها | [القبلة والأذكار](utilities.md) | [components/Adhkar.tsx:98](../../mobile/src/components/Adhkar.tsx#L98) |
| `ContinueCard` | (way) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:46](../../mobile/src/screens/hadith.tsx#L46) |
| `FortyShape` | (wayOf) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:60](../../mobile/src/screens/hadith.tsx#L60) |
| `BayquniyyaShape` | (onPress) | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:70](../../mobile/src/screens/hadith.tsx#L70) |
|  | المنظومة كاملة | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:72](../../mobile/src/screens/hadith.tsx#L72) |
|  | المصطلحات | [مصطلحات الحديث](hadith-terms.md) | [screens/hadith.tsx:73](../../mobile/src/screens/hadith.tsx#L73) |
| `Hit` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:94](../../mobile/src/screens/hadith.tsx#L94) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:94](../../mobile/src/screens/hadith.tsx#L94) |
| `HadithScreen` | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:140](../../mobile/src/screens/hadith.tsx#L140) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:150](../../mobile/src/screens/hadith.tsx#L150) |
|  | (onOpenKitab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:150](../../mobile/src/screens/hadith.tsx#L150) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:153](../../mobile/src/screens/hadith.tsx#L153) |

## Sheets

None of its own.
