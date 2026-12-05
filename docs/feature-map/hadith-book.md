# كتاب الحديث

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/hadith-book.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["كتاب الحديث"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["المكتبة"]) --> me
  in2(["عادت إليك"]) --> me
  in3(["العلم"]) --> me
  in4(["مدونتي"]) --> me
  in5(["الحديث"]) --> me
  me -- "…" --> out0["الحديث"]
  me -- "…" --> out1["حديث الأربعين"]
  me -- "…" --> out2["أبواب الكتاب"]
```

## Ways in

- [الرئيسية](home.md)
- [المكتبة](books.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [الحديث](hadith.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HadithBookScreen` | (back) | [الحديث](hadith.md) | [screens/hadithBook.tsx:28](../../mobile/src/screens/hadithBook.tsx#L28) |
|  | (onPress) | [حديث الأربعين](hadith-forty.md) | [screens/hadithBook.tsx:36](../../mobile/src/screens/hadithBook.tsx#L36) |
|  | (onOpenKitab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithBook.tsx:46](../../mobile/src/screens/hadithBook.tsx#L46) |
|  | (onOpen) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithBook.tsx:51](../../mobile/src/screens/hadithBook.tsx#L51) |
|  | (onOpenBab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithBook.tsx:51](../../mobile/src/screens/hadithBook.tsx#L51) |

## Sheets

None of its own.
