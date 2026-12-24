# صفحة الموضع

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/place.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الموضع"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الغزوة"]) --> me
  in2(["سؤال من البحث"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["غرفة الاختبار الجماعي"]) --> me
  in5(["الاختبار"]) --> me
  in6(["العلم"]) --> me
  me -- "…" --> out0["الترجمة"]
  me -- "كل قصص ‹›" --> out1["القصة"]
  me -- "كل قصص ‹›" --> out2["باب من قصص السيرة"]
  me -- "كل من استشهد في ‹›" --> out3["الغزوة"]
```

## Ways in

- [الرئيسية](home.md)
- [الغزوة](battle.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:34](../../mobile/src/components/tarajim/PersonCards.tsx#L34) |
| `BattleParts` | (onPress) | [القصة](story.md) | [screens/place.tsx:54](../../mobile/src/screens/place.tsx#L54) |
|  | كل قصص ‹› | [القصة](story.md) | [screens/place.tsx:59](../../mobile/src/screens/place.tsx#L59) |
|  | كل قصص ‹› | [باب من قصص السيرة](story-chapter.md) | [screens/place.tsx:59](../../mobile/src/screens/place.tsx#L59) |
|  | كل من استشهد في ‹› | [الغزوة](battle.md) | [screens/place.tsx:65](../../mobile/src/screens/place.tsx#L65) |
| `PlaceScreen` | (way) | [الغزوة](battle.md) | [screens/place.tsx:104](../../mobile/src/screens/place.tsx#L104) |
|  | (onPress) | [الغزوة](battle.md) | [screens/place.tsx:110](../../mobile/src/screens/place.tsx#L110) |

## Sheets

None of its own.
