# قسم من الغزوة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/battle-part.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قسم من الغزوة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الغزوة"]) --> me
  in2(["جواب السؤال"]) --> me
  in3(["سؤال من البحث"]) --> me
  in4(["عادت إليك"]) --> me
  in5(["غرفة الاختبار الجماعي"]) --> me
  in6(["الاختبار"]) --> me
  in7(["العلم"]) --> me
  me -- "صفحة الموضع" --> out0["صفحة الموضع"]
  me -- "افتح السنة ‹› على الخريطة" --> out1["الغزوات والمعارك"]
  me -- "…" --> out2["الترجمة"]
  me -- "افتح الحديث كاملًا: ‹›" --> out3["حديث الصحيح"]
  me -- "افتح مشهد ‹›" --> out4["المشهد"]
  me -.-> sheet0{{"MoreMenu"}}
```

## Ways in

- [الرئيسية](home.md)
- [الغزوة](battle.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `MapWays` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:197](../../mobile/src/components/BattleView.tsx#L197) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:198](../../mobile/src/components/BattleView.tsx#L198) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:183](../../mobile/src/components/battles/BattleParts.tsx#L183) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:14](../../mobile/src/components/scenes/SceneLinkCard.tsx#L14) |

## Sheets

- `MoreMenu`
