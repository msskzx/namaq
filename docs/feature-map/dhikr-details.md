# تفاصيل الذكر

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/dhikr-details.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["تفاصيل الذكر"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الذكر"]) --> me
  in2(["جواب السؤال"]) --> me
  in3(["سؤال من البحث"]) --> me
  in4(["عادت إليك"]) --> me
  in5(["غرفة الاختبار الجماعي"]) --> me
  in6(["الاختبار"]) --> me
  in7(["العلم"]) --> me
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["القبلة والأذكار"]
```

## Ways in

- [الرئيسية](home.md)
- [الذكر](dhikr.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SahihReport` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:259](../../mobile/src/components/Adhkar.tsx#L259) |
| `OtherNarrations` | ‹›، ‹›، يفتح الحديث | [حديث الصحيح](hadith-sahih.md) | [components/Adhkar.tsx:291](../../mobile/src/components/Adhkar.tsx#L291) |
| `DhikrDetailsScreen` | (back) | [القبلة والأذكار](utilities.md) | [screens/dhikrDetails.tsx:19](../../mobile/src/screens/dhikrDetails.tsx#L19) |

## Sheets

None of its own.
