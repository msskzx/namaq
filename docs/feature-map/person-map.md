# خريطة أماكنه

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person-map.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["خريطة أماكنه"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الترجمة"]) --> me
  in2(["جواب السؤال"]) --> me
  in3(["سؤال من البحث"]) --> me
  in4(["عادت إليك"]) --> me
  in5(["غرفة الاختبار الجماعي"]) --> me
  in6(["الاختبار"]) --> me
  in7(["العلم"]) --> me
  me -- "…" --> out0["صفحة الموضع"]
  me -- "…" --> out1["الغزوة"]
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
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:77](../../mobile/src/components/tarajim/PersonPlaces.tsx#L77) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:79](../../mobile/src/components/tarajim/PersonPlaces.tsx#L79) |
| `PersonMapScreen` | (onPin) | [الغزوة](battle.md) | [screens/personMap.tsx:54](../../mobile/src/screens/personMap.tsx#L54) |
|  | (onPin) | [صفحة الموضع](place.md) | [screens/personMap.tsx:54](../../mobile/src/screens/personMap.tsx#L54) |
|  | (back) | [التراجم](tarajim.md) | [screens/personMap.tsx:63](../../mobile/src/screens/personMap.tsx#L63) |

## Sheets

None of its own.
