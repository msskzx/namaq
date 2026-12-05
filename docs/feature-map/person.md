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
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [screens/person.tsx:164](../../mobile/src/screens/person.tsx#L164) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:258](../../mobile/src/screens/person.tsx#L258) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:283](../../mobile/src/screens/person.tsx#L283) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:302](../../mobile/src/screens/person.tsx#L302) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:335](../../mobile/src/screens/person.tsx#L335) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:346](../../mobile/src/screens/person.tsx#L346) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:348](../../mobile/src/screens/person.tsx#L348) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:357](../../mobile/src/screens/person.tsx#L357) |
|  | النسب | [النسب](nasab.md) | [screens/person.tsx:358](../../mobile/src/screens/person.tsx#L358) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:359](../../mobile/src/screens/person.tsx#L359) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:408](../../mobile/src/screens/person.tsx#L408) |
|  | شجرة النسب | [النسب](nasab.md) | [screens/person.tsx:410](../../mobile/src/screens/person.tsx#L410) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:417](../../mobile/src/screens/person.tsx#L417) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:425](../../mobile/src/screens/person.tsx#L425) |

## Sheets

- `LifeSheet`
- `TieSheet`
