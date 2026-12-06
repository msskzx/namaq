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
| `ContinueCard` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:37](../../mobile/src/screens/hadith.tsx#L37) |
| `FortyShape` | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:55](../../mobile/src/screens/hadith.tsx#L55) |
| `BayquniyyaShape` | المنظومة كاملة | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:68](../../mobile/src/screens/hadith.tsx#L68) |
|  | المصطلحات | [مصطلحات الحديث](hadith-terms.md) | [screens/hadith.tsx:69](../../mobile/src/screens/hadith.tsx#L69) |
| `Hit` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:86](../../mobile/src/screens/hadith.tsx#L86) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:86](../../mobile/src/screens/hadith.tsx#L86) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:86](../../mobile/src/screens/hadith.tsx#L86) |
| `HadithScreen` | (onPress) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:135](../../mobile/src/screens/hadith.tsx#L135) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:149](../../mobile/src/screens/hadith.tsx#L149) |
|  | (onOpenKitab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:149](../../mobile/src/screens/hadith.tsx#L149) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:153](../../mobile/src/screens/hadith.tsx#L153) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:155](../../mobile/src/screens/hadith.tsx#L155) |

## Sheets

None of its own.
