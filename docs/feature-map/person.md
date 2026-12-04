# الترجمة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/person.tsx` · [the whole map](../feature-map.md)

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
  me -- "…" --> out8["التراجم"]
  me -- "…" --> out9["صفحة الآية"]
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
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:107](../../mobile/src/components/LifeTimeline.tsx#L107) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:107](../../mobile/src/components/LifeTimeline.tsx#L107) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:146](../../mobile/src/components/LifeTimeline.tsx#L146) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:146](../../mobile/src/components/LifeTimeline.tsx#L146) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:98](../../mobile/src/components/stories/StoryParts.tsx#L98) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:244](../../mobile/src/screens/person.tsx#L244) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:269](../../mobile/src/screens/person.tsx#L269) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:288](../../mobile/src/screens/person.tsx#L288) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:321](../../mobile/src/screens/person.tsx#L321) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:332](../../mobile/src/screens/person.tsx#L332) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:334](../../mobile/src/screens/person.tsx#L334) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:343](../../mobile/src/screens/person.tsx#L343) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:344](../../mobile/src/screens/person.tsx#L344) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:393](../../mobile/src/screens/person.tsx#L393) |
|  | شجرة النسب | [النسب](nasab.md) | [screens/person.tsx:395](../../mobile/src/screens/person.tsx#L395) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:402](../../mobile/src/screens/person.tsx#L402) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:410](../../mobile/src/screens/person.tsx#L410) |

## Sheets

- `LifeSheet`
- `TieSheet`
