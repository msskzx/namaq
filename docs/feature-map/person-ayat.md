# آيات في الشخص

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person-ayat.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["آيات في الشخص"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["القصة"]
  me -- "…" --> out2["صفحة الآية"]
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
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:52](../../mobile/src/components/SahihSaying.tsx#L52) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `Referred` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/tarajim/PersonAyat.tsx:52](../../mobile/src/components/tarajim/PersonAyat.tsx#L52) |
| `AyahCard` | (onPress) | [صفحة الآية](ayah.md) | [components/tarajim/PersonAyat.tsx:67](../../mobile/src/components/tarajim/PersonAyat.tsx#L67) |
| `PersonAyatScreen` | (back) | [التراجم](tarajim.md) | [screens/personAyat.tsx:21](../../mobile/src/screens/personAyat.tsx#L21) |

## Sheets

None of its own.
