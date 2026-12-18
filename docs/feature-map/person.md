# الترجمة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/person.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الترجمة"]
  style me stroke-width:3px
  me -- "…" --> out0["الغزوة"]
  me -- "…" --> out1["القصة"]
  me -- "افتح المادة كاملة في ‹›" --> out2["مادة المعجم"]
  me -- "شجرة نسبه، وقارنه بغيره" --> out3["النسب"]
  me -- "…" --> out4["كل التراجم"]
  me -- "افتح مناقبه" --> out5["المناقب"]
  me -- "افتح حياته" --> out6["حياتهم جنبًا إلى جنب"]
  me -- "افتح صلاته" --> out7["الصلات"]
  me -- "افتح ترجمته" --> out8["نص الترجمة"]
  me -- "…" --> out9["صفحة الآية"]
  me -- "افتح ‹›" --> out10["حديث الصحيح"]
  me -- "…" --> out11["التراجم"]
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [حياتهم جنبًا إلى جنب](life.md)
- [النسب](nasab.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [بين عدة أشخاص](between.md)
- [الصلات](ties.md)
- [صفحة الآية](ayah.md)
- [الغزوة](battle.md)
- [حديث الصحيح](hadith-sahih.md)
- [القصة](story.md)
- [كل التراجم](people.md)
- [التراجم](tarajim.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:89](../../mobile/src/components/LifeTimeline.tsx#L89) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:128](../../mobile/src/components/LifeTimeline.tsx#L128) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:154](../../mobile/src/components/PersonView.tsx#L154) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:261](../../mobile/src/components/PersonView.tsx#L261) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:284](../../mobile/src/components/PersonView.tsx#L284) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:301](../../mobile/src/components/PersonView.tsx#L301) |
| `PersonPage` | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:365](../../mobile/src/components/PersonView.tsx#L365) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:379](../../mobile/src/components/PersonView.tsx#L379) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:387](../../mobile/src/components/PersonView.tsx#L387) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:389](../../mobile/src/components/PersonView.tsx#L389) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:398](../../mobile/src/components/PersonView.tsx#L398) |
|  | (onPress) | [نص الترجمة](tarjama.md) | [components/PersonView.tsx:431](../../mobile/src/components/PersonView.tsx#L431) |
|  | افتح ترجمته | [نص الترجمة](tarjama.md) | [components/PersonView.tsx:432](../../mobile/src/components/PersonView.tsx#L432) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:442](../../mobile/src/components/PersonView.tsx#L442) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:38](../../mobile/src/components/SahihSaying.tsx#L38) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:91](../../mobile/src/components/stories/StoryParts.tsx#L91) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:23](../../mobile/src/screens/person.tsx#L23) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:29](../../mobile/src/screens/person.tsx#L29) |

## Sheets

- `LifeSheet`
- `TieSheet`
