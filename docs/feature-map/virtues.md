# المناقب

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/virtues.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المناقب"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "افتح كتاب الفضائل كاملًا" --> out1["أبواب الكتاب"]
  me -- "…" --> out2["الكتاب"]
  me -- "…" --> out3["التراجم"]
```

## Ways in

- [الرئيسية](home.md)
- [قسم من الترجمة](person-part.md)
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
| `BabRow` | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/BabRow.tsx:26](../../mobile/src/components/BabRow.tsx#L26) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/BabRow.tsx:26](../../mobile/src/components/BabRow.tsx#L26) |
| `ProphetVirtues` | افتح كتاب الفضائل كاملًا | [أبواب الكتاب](hadith-kitab.md) | [components/tarajim/ProphetVirtues.tsx:37](../../mobile/src/components/tarajim/ProphetVirtues.tsx#L37) |
| `SahihCard` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/tarajim/VirtueCards.tsx:29](../../mobile/src/components/tarajim/VirtueCards.tsx#L29) |
| `BookCard` | (open) | [الكتاب](book.md) | [components/tarajim/VirtueCards.tsx:49](../../mobile/src/components/tarajim/VirtueCards.tsx#L49) |
| `VirtuesScreen` | (back) | [التراجم](tarajim.md) | [screens/virtues.tsx:22](../../mobile/src/screens/virtues.tsx#L22) |

## Sheets

None of its own.
