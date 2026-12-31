# ألقابه

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person-titles.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["ألقابه"]
  style me stroke-width:3px
  me -- "قائمة من وُصف بـ«‹›»" --> out0["كل التراجم"]
  me -- "…" --> out1["الكتاب"]
  me -- "…" --> out2["التراجم"]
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
- [شبكة الصلات](between.md)
- [مدونتي](library.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SealedTitle` | قائمة من وُصف بـ«‹›» | [كل التراجم](people.md) | [components/tarajim/TitleEntryCard.tsx:31](../../mobile/src/components/tarajim/TitleEntryCard.tsx#L31) |
| `BookWords` | (read) | [الكتاب](book.md) | [components/tarajim/TitleEntryCard.tsx:41](../../mobile/src/components/tarajim/TitleEntryCard.tsx#L41) |
| `PersonTitlesScreen` | (back) | [التراجم](tarajim.md) | [screens/personTitles.tsx:23](../../mobile/src/screens/personTitles.tsx#L23) |

## Sheets

None of its own.
