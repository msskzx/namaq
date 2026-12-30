# مادة المعجم

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/lexicon-entry.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مادة المعجم"]
  style me stroke-width:3px
  me -- "…" --> out0["الترجمة"]
  me -- "…" --> out1["الكلمة"]
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [المعجم](lexicon.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:177](../../mobile/src/components/battles/BattleParts.tsx#L177) |
| `LexiconEntryScreen` | ‹›، ‹› | [الكلمة](word.md) | [screens/lexiconEntry.tsx:72](../../mobile/src/screens/lexiconEntry.tsx#L72) |

## Sheets

None of its own.
