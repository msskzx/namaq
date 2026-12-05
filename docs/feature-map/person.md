# الترجمة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/person.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الترجمة"]
  style me stroke-width:3px
  me -- "…" --> out0["الغزوة"]
  me -- "…" --> out1["القصة"]
  me -- "افتح ‹›" --> out2["حديث الصحيح"]
  me -- "افتح المادة كاملة في ‹›" --> out3["مادة المعجم"]
  me -- "قارن نسبه بغيره" --> out4["النسب"]
  me -- "…" --> out5["كل التراجم"]
  me -- "قارن حياته بغيره" --> out6["حياتهم جنبًا إلى جنب"]
  me -- "تنقّل في صلاته" --> out7["الصلات"]
  me -- "بينه وبين…" --> out8["بين عدة أشخاص"]
  me -- "…" --> out9["التراجم"]
  me -- "…" --> out10["صفحة الآية"]
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [مدونتي](library.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [صفحة الآية](ayah.md)
- [الغزوة](battle.md)
- [حديث الصحيح](hadith-sahih.md)
- [القصة](story.md)
- [كل التراجم](people.md)
- [التراجم](tarajim.md)
- [بين عدة أشخاص](between.md)
- [النسب](nasab.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:86](../../mobile/src/components/LifeTimeline.tsx#L86) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:125](../../mobile/src/components/LifeTimeline.tsx#L125) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:89](../../mobile/src/components/stories/StoryParts.tsx#L89) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [screens/person.tsx:163](../../mobile/src/screens/person.tsx#L163) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:254](../../mobile/src/screens/person.tsx#L254) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:279](../../mobile/src/screens/person.tsx#L279) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:298](../../mobile/src/screens/person.tsx#L298) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:331](../../mobile/src/screens/person.tsx#L331) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:342](../../mobile/src/screens/person.tsx#L342) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:344](../../mobile/src/screens/person.tsx#L344) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:353](../../mobile/src/screens/person.tsx#L353) |
|  | النسب | [النسب](nasab.md) | [screens/person.tsx:354](../../mobile/src/screens/person.tsx#L354) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:355](../../mobile/src/screens/person.tsx#L355) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:404](../../mobile/src/screens/person.tsx#L404) |
|  | شجرة النسب | [النسب](nasab.md) | [screens/person.tsx:406](../../mobile/src/screens/person.tsx#L406) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:413](../../mobile/src/screens/person.tsx#L413) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:421](../../mobile/src/screens/person.tsx#L421) |

## Sheets

- `LifeSheet`
- `TieSheet`
