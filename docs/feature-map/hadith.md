# الحديث

`mobile/src/app/(tabs)/(hadith)/hadith.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الحديث"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["حديث الأربعين"]
  me -- "المنظومة كاملة" --> out2["منظومة البيقوني"]
  me -- "المصطلحات" --> out3["مصطلحات الحديث"]
  me -- "…" --> out4["أبواب الكتاب"]
  me -- "…" --> out5["كتاب الحديث"]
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
| `ContinueCard` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:42](../../mobile/src/screens/hadith.tsx#L42) |
| `FortyShape` | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:62](../../mobile/src/screens/hadith.tsx#L62) |
| `BayquniyyaShape` | (onPress) | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:70](../../mobile/src/screens/hadith.tsx#L70) |
|  | المنظومة كاملة | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:77](../../mobile/src/screens/hadith.tsx#L77) |
|  | المصطلحات | [مصطلحات الحديث](hadith-terms.md) | [screens/hadith.tsx:78](../../mobile/src/screens/hadith.tsx#L78) |
| `Hit` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:94](../../mobile/src/screens/hadith.tsx#L94) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:94](../../mobile/src/screens/hadith.tsx#L94) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:94](../../mobile/src/screens/hadith.tsx#L94) |
| `HadithScreen` | (onPress) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:143](../../mobile/src/screens/hadith.tsx#L143) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:157](../../mobile/src/screens/hadith.tsx#L157) |
|  | (onOpenKitab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:157](../../mobile/src/screens/hadith.tsx#L157) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:161](../../mobile/src/screens/hadith.tsx#L161) |

## Sheets

None of its own.
