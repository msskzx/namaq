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
  in7(["صفحة الآية"]) --> me
  me -- "…" --> out0["الترجمة"]
  me -- "كل قصص ‹›" --> out1["القصة"]
  me -- "كل قصص ‹›" --> out2["باب من قصص السيرة"]
  me -- "كل من استشهد في ‹›" --> out3["الغزوة"]
  me -- "…" --> out4["صفحة الآية"]
```

## Ways in

- [الرئيسية](home.md)
- [الغزوة](battle.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:34](../../mobile/src/components/tarajim/PersonCards.tsx#L34) |
| `BattleParts` | (onPress) | [القصة](story.md) | [screens/place.tsx:58](../../mobile/src/screens/place.tsx#L58) |
|  | كل قصص ‹› | [القصة](story.md) | [screens/place.tsx:63](../../mobile/src/screens/place.tsx#L63) |
|  | كل قصص ‹› | [باب من قصص السيرة](story-chapter.md) | [screens/place.tsx:63](../../mobile/src/screens/place.tsx#L63) |
|  | كل من استشهد في ‹› | [الغزوة](battle.md) | [screens/place.tsx:69](../../mobile/src/screens/place.tsx#L69) |
| `AyatHereCard` | (onPress) | [صفحة الآية](ayah.md) | [screens/place.tsx:79](../../mobile/src/screens/place.tsx#L79) |
| `PlaceScreen` | (onPress) | [الترجمة](person.md) | [screens/place.tsx:129](../../mobile/src/screens/place.tsx#L129) |
|  | (way) | [الغزوة](battle.md) | [screens/place.tsx:145](../../mobile/src/screens/place.tsx#L145) |
|  | (onPress) | [الغزوة](battle.md) | [screens/place.tsx:151](../../mobile/src/screens/place.tsx#L151) |

## Sheets

None of its own.
