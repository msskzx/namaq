# الترجمة

`mobile/src/app/(tabs)/(tarajim)/person.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الترجمة"]
  style me stroke-width:3px
  me -- "…" --> out0["الغزوة"]
  me -- "…" --> out1["القصة"]
  me -- "افتح ‹›" --> out2["حديث الصحيح"]
  me -- "قارن نسبه بغيره" --> out3["النسب"]
  me -- "…" --> out4["كل التراجم"]
  me -- "قارن حياته بغيره" --> out5["حياتهم جنبًا إلى جنب"]
  me -- "تنقّل في صلاته" --> out6["الصلات"]
  me -- "بينه وبين…" --> out7["بين عدة أشخاص"]
  me -- "…" --> out8["صفحة الآية"]
  me -- "…" --> out9["التراجم"]
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [حديث الصحيح](hadith-sahih.md)
- [الغزوة](battle.md)
- [القصة](story.md)
- [صفحة الآية](ayah.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [كل التراجم](people.md)
- [التراجم](tarajim.md)
- [النسب](nasab.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:106](../../mobile/src/components/LifeTimeline.tsx#L106) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:106](../../mobile/src/components/LifeTimeline.tsx#L106) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:145](../../mobile/src/components/LifeTimeline.tsx#L145) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:145](../../mobile/src/components/LifeTimeline.tsx#L145) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:43](../../mobile/src/components/SahihSaying.tsx#L43) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:131](../../mobile/src/components/stories/StoryParts.tsx#L131) |
| `Names` | (onPress) | [الترجمة](person.md) | [screens/person.tsx:210](../../mobile/src/screens/person.tsx#L210) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:240](../../mobile/src/screens/person.tsx#L240) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:265](../../mobile/src/screens/person.tsx#L265) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:281](../../mobile/src/screens/person.tsx#L281) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:314](../../mobile/src/screens/person.tsx#L314) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:325](../../mobile/src/screens/person.tsx#L325) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:327](../../mobile/src/screens/person.tsx#L327) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:336](../../mobile/src/screens/person.tsx#L336) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:337](../../mobile/src/screens/person.tsx#L337) |
|  | ‹›‹› | [صفحة الآية](ayah.md) | [screens/person.tsx:359](../../mobile/src/screens/person.tsx#L359) |
|  | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:368](../../mobile/src/screens/person.tsx#L368) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:385](../../mobile/src/screens/person.tsx#L385) |
|  | شجرة النسب | [النسب](nasab.md) | [screens/person.tsx:387](../../mobile/src/screens/person.tsx#L387) |

## Sheets

- `LifeSheet`
- `TieSheet`
