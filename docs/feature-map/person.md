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
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [حديث الصحيح](hadith-sahih.md)
- [صفحة الآية](ayah.md)
- [الغزوة](battle.md)
- [القصة](story.md)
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
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:107](../../mobile/src/components/stories/StoryParts.tsx#L107) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:242](../../mobile/src/screens/person.tsx#L242) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:267](../../mobile/src/screens/person.tsx#L267) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:284](../../mobile/src/screens/person.tsx#L284) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:317](../../mobile/src/screens/person.tsx#L317) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:328](../../mobile/src/screens/person.tsx#L328) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:330](../../mobile/src/screens/person.tsx#L330) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:339](../../mobile/src/screens/person.tsx#L339) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:340](../../mobile/src/screens/person.tsx#L340) |
|  | ‹›‹› | [صفحة الآية](ayah.md) | [screens/person.tsx:362](../../mobile/src/screens/person.tsx#L362) |
|  | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:371](../../mobile/src/screens/person.tsx#L371) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:388](../../mobile/src/screens/person.tsx#L388) |
|  | شجرة النسب | [النسب](nasab.md) | [screens/person.tsx:390](../../mobile/src/screens/person.tsx#L390) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:397](../../mobile/src/screens/person.tsx#L397) |

## Sheets

- `LifeSheet`
- `TieSheet`
