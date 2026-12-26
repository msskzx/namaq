# المناقب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/virtues.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المناقب"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الترجمة"]) --> me
  in2(["جواب السؤال"]) --> me
  in3(["سؤال من البحث"]) --> me
  in4(["عادت إليك"]) --> me
  in5(["غرفة الاختبار الجماعي"]) --> me
  in6(["الاختبار"]) --> me
  in7(["العلم"]) --> me
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["الكتاب"]
  me -- "…" --> out2["التراجم"]
```

## Ways in

- [الرئيسية](home.md)
- [الترجمة](person.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihCard` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/tarajim/VirtueCards.tsx:29](../../mobile/src/components/tarajim/VirtueCards.tsx#L29) |
| `BookCard` | (open) | [الكتاب](book.md) | [components/tarajim/VirtueCards.tsx:49](../../mobile/src/components/tarajim/VirtueCards.tsx#L49) |
| `VirtuesScreen` | (back) | [التراجم](tarajim.md) | [screens/virtues.tsx:16](../../mobile/src/screens/virtues.tsx#L16) |

## Sheets

None of its own.
