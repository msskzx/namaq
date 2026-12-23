# الغزوة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/battle.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الغزوة"]
  style me stroke-width:3px
  me -- "صفحة الموضع" --> out0["صفحة الموضع"]
  me -- "…" --> out1["الترجمة"]
```

## Ways in

- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [حياتهم جنبًا إلى جنب](life.md)
- [الترجمة](person.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [قصص السيرة](stories.md)
- [باب من قصص السيرة](story-chapter.md)
- [بين عدة أشخاص](between.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HeadBody` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:33](../../mobile/src/components/BattleView.tsx#L33) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:121](../../mobile/src/components/battles/BattleParts.tsx#L121) |

## Sheets

None of its own.
