# كتاب الحديث

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-book.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["كتاب الحديث"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["المكتبة"]) --> me
  in2(["جواب السؤال"]) --> me
  in3(["سؤال من البحث"]) --> me
  in4(["عادت إليك"]) --> me
  in5(["العلم"]) --> me
  in6(["مدونتي"]) --> me
  in7(["الحديث"]) --> me
  me -- "…" --> out0["الحديث"]
  me -- "…" --> out1["أبواب الكتاب"]
  me -- "…" --> out2["حديث الأربعين"]
```

## Ways in

- [الرئيسية](home.md)
- [المكتبة](books.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [الحديث](hadith.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HadithBookScreen` | (back) | [الحديث](hadith.md) | [screens/hadithBook.tsx:27](../../mobile/src/screens/hadithBook.tsx#L27) |
|  | (onOpenKitab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithBook.tsx:45](../../mobile/src/screens/hadithBook.tsx#L45) |
|  | (onOpen) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithBook.tsx:49](../../mobile/src/screens/hadithBook.tsx#L49) |
|  | (onOpenBab) | [أبواب الكتاب](hadith-kitab.md) | [screens/hadithBook.tsx:49](../../mobile/src/screens/hadithBook.tsx#L49) |
|  | (onOpen) | [حديث الأربعين](hadith-forty.md) | [screens/hadithBook.tsx:51](../../mobile/src/screens/hadithBook.tsx#L51) |

## Sheets

None of its own.
