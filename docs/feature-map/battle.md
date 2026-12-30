# الغزوة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/battle.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الغزوة"]
  style me stroke-width:3px
  me -- "قصصها" --> out0["باب من قصص السيرة"]
  me -- "صفحة الموضع" --> out1["صفحة الموضع"]
  me -- "افتح السنة ‹› على الخريطة" --> out2["الغزوات والمعارك"]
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
- [حياتهم معًا](life.md)
- [قسم من الترجمة](person-part.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [خريطة أماكنه](person-map.md)
- [قصص السيرة](stories.md)
- [باب من قصص السيرة](story-chapter.md)
- [شبكة الصلات](between.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:180](../../mobile/src/components/BattleView.tsx#L180) |
| `MapWays` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:195](../../mobile/src/components/BattleView.tsx#L195) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:196](../../mobile/src/components/BattleView.tsx#L196) |
| `BattleDoors` | (openPart) | [قسم من الغزوة](battle-part.md) | [components/BattleView.tsx:269](../../mobile/src/components/BattleView.tsx#L269) |
|  | قصصها | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:278](../../mobile/src/components/BattleView.tsx#L278) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:193](../../mobile/src/components/battles/BattleParts.tsx#L193) |

## Sheets

- `MoreMenu`
- `PassageMenu`
