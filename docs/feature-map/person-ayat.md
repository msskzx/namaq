# آيات في الشخص

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person-ayat.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["آيات في الشخص"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الترجمة"]) --> me
  in2(["سؤال من البحث"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["غرفة الاختبار الجماعي"]) --> me
  in5(["الاختبار"]) --> me
  in6(["العلم"]) --> me
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["القصة"]
  me -- "…" --> out2["صفحة الآية"]
  me -- "…" --> out3["التراجم"]
```

## Ways in

- [الرئيسية](home.md)
- [الترجمة](person.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `AyahCard` | (onPress) | [صفحة الآية](ayah.md) | [components/tarajim/PersonAyat.tsx:85](../../mobile/src/components/tarajim/PersonAyat.tsx#L85) |
| `PersonAyatScreen` | (back) | [التراجم](tarajim.md) | [screens/personAyat.tsx:20](../../mobile/src/screens/personAyat.tsx#L20) |

## Sheets

None of its own.
