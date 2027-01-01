# الغزوة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/battle.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الغزوة"]
  style me stroke-width:3px
  me -- "قصصها" --> out0["باب من قصص السيرة"]
  me -- "صفحة الموضع" --> out1["صفحة الموضع"]
  me -- "افتح السنة ‹› على الخريطة" --> out2["الخريطة"]
  me -- "…" --> out3["قسم من الغزوة"]
  me -- "…" --> out4["الترجمة"]
  me -.-> sheet0{{"MoreMenu"}}
  me -.-> sheet1{{"PassageMenu"}}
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
- [حياتهم معًا](life.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الخريطة](atlas.md)
- [الغزوات والمعارك](battles.md)
- [صفحة الموضع](place.md)
- [المشهد](scene.md)
- [قسم من الآية](ayah-part.md)
- [قصص السيرة](stories.md)
- [باب من قصص السيرة](story-chapter.md)
- [العلاقات](between.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:182](../../mobile/src/components/BattleView.tsx#L182) |
| `MapWays` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:197](../../mobile/src/components/BattleView.tsx#L197) |
|  | افتح السنة ‹› على الخريطة | [الخريطة](atlas.md) | [components/BattleView.tsx:198](../../mobile/src/components/BattleView.tsx#L198) |
| `BattleDoors` | (openPart) | [قسم من الغزوة](battle-part.md) | [components/BattleView.tsx:274](../../mobile/src/components/BattleView.tsx#L274) |
|  | قصصها | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:283](../../mobile/src/components/BattleView.tsx#L283) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:193](../../mobile/src/components/battles/BattleParts.tsx#L193) |

## Sheets

- `MoreMenu`
- `PassageMenu`
