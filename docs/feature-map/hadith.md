# الحديث

`mobile/src/app/(tabs)/(hadith)/hadith.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الحديث"]
  style me stroke-width:3px
  me -- "الأذكار" --> out0["الأدوات والأذكار"]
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
| `AdhkarBook` | الأذكار | [الأدوات والأذكار](utilities.md) | [components/Adhkar.tsx:91](../../mobile/src/components/Adhkar.tsx#L91) |
|  | أذكار ‹› | [الأدوات والأذكار](utilities.md) | [components/Adhkar.tsx:98](../../mobile/src/components/Adhkar.tsx#L98) |
|  | الأذكار كلها | [الأدوات والأذكار](utilities.md) | [components/Adhkar.tsx:99](../../mobile/src/components/Adhkar.tsx#L99) |
| `ContinueCard` | (way) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:45](../../mobile/src/screens/hadith.tsx#L45) |
| `FortyShape` | (wayOf) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:59](../../mobile/src/screens/hadith.tsx#L59) |
| `BayquniyyaShape` | (onPress) | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:78](../../mobile/src/screens/hadith.tsx#L78) |
|  | المنظومة كاملة | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:85](../../mobile/src/screens/hadith.tsx#L85) |
|  | المصطلحات | [مصطلحات الحديث](hadith-terms.md) | [screens/hadith.tsx:86](../../mobile/src/screens/hadith.tsx#L86) |
| `Hit` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:107](../../mobile/src/screens/hadith.tsx#L107) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:107](../../mobile/src/screens/hadith.tsx#L107) |
| `HadithScreen` | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:153](../../mobile/src/screens/hadith.tsx#L153) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:163](../../mobile/src/screens/hadith.tsx#L163) |
|  | (onOpenKitab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:163](../../mobile/src/screens/hadith.tsx#L163) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:166](../../mobile/src/screens/hadith.tsx#L166) |

## Sheets

None of its own.
