# الحديث

`mobile/src/app/(tabs)/(hadith)/hadith.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الحديث"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الاختبارات"]) --> me
  in2(["مدونتي"]) --> me
  in3(["كتاب الحديث"]) --> me
  in4(["حديث الأربعين"]) --> me
  in5(["أبواب الكتاب"]) --> me
  in6(["حديث الصحيح"]) --> me
  in7(["رواية الصحيح"]) --> me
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
- [الاختبارات](quizzes.md)
- [مدونتي](library.md)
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
| `BayquniyyaShape` | (onPress) | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:63](../../mobile/src/screens/hadith.tsx#L63) |
|  | المنظومة كاملة | [منظومة البيقوني](bayquniyya.md) | [screens/hadith.tsx:70](../../mobile/src/screens/hadith.tsx#L70) |
|  | المصطلحات | [مصطلحات الحديث](hadith-terms.md) | [screens/hadith.tsx:71](../../mobile/src/screens/hadith.tsx#L71) |
| `Hit` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/hadith.tsx:87](../../mobile/src/screens/hadith.tsx#L87) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:87](../../mobile/src/screens/hadith.tsx#L87) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:87](../../mobile/src/screens/hadith.tsx#L87) |
| `HadithScreen` | (onPress) | [حديث الأربعين](hadith-forty.md) | [screens/hadith.tsx:136](../../mobile/src/screens/hadith.tsx#L136) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:150](../../mobile/src/screens/hadith.tsx#L150) |
|  | (onOpenKitab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadith.tsx:150](../../mobile/src/screens/hadith.tsx#L150) |
|  | (onOpenBook) | [كتاب الحديث](hadith-book.md) | [screens/hadith.tsx:154](../../mobile/src/screens/hadith.tsx#L154) |

## Sheets

None of its own.
