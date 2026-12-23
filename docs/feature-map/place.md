# صفحة الموضع

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/place.tsx` · [the whole map](../feature-map.md)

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
| `BattleParts` | (onPress) | [القصة](story.md) | [screens/place.tsx:53](../../mobile/src/screens/place.tsx#L53) |
|  | كل قصص ‹› | [القصة](story.md) | [screens/place.tsx:58](../../mobile/src/screens/place.tsx#L58) |
|  | كل قصص ‹› | [باب من قصص السيرة](story-chapter.md) | [screens/place.tsx:58](../../mobile/src/screens/place.tsx#L58) |
|  | كل من استشهد في ‹› | [الغزوة](battle.md) | [screens/place.tsx:64](../../mobile/src/screens/place.tsx#L64) |
| `PlaceScreen` | (way) | [الغزوة](battle.md) | [screens/place.tsx:103](../../mobile/src/screens/place.tsx#L103) |
|  | (onPress) | [الغزوة](battle.md) | [screens/place.tsx:109](../../mobile/src/screens/place.tsx#L109) |

## Sheets

None of its own.
