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
  me -- "قارن حياته بغيره" --> out5["حياتهم جنبًا إلى جنب"]
  me -- "تنقّل في صلاته" --> out6["الصلات"]
  me -- "بينه وبين…" --> out7["بين عدة أشخاص"]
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
- [صفحة الآية](ayah.md)
- [الغزوة](battle.md)
- [حديث الصحيح](hadith-sahih.md)
- [القصة](story.md)
- [كل التراجم](people.md)
- [التراجم](tarajim.md)
- [الصلات](ties.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:88](../../mobile/src/components/LifeTimeline.tsx#L88) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:88](../../mobile/src/components/LifeTimeline.tsx#L88) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:127](../../mobile/src/components/LifeTimeline.tsx#L127) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:127](../../mobile/src/components/LifeTimeline.tsx#L127) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:152](../../mobile/src/components/PersonView.tsx#L152) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:256](../../mobile/src/components/PersonView.tsx#L256) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:274](../../mobile/src/components/PersonView.tsx#L274) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:297](../../mobile/src/components/PersonView.tsx#L297) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:352](../../mobile/src/components/PersonView.tsx#L352) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:363](../../mobile/src/components/PersonView.tsx#L363) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:365](../../mobile/src/components/PersonView.tsx#L365) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [components/PersonView.tsx:374](../../mobile/src/components/PersonView.tsx#L374) |
|  | النسب | [النسب](nasab.md) | [components/PersonView.tsx:375](../../mobile/src/components/PersonView.tsx#L375) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [components/PersonView.tsx:376](../../mobile/src/components/PersonView.tsx#L376) |
|  | افتح ترجمته | [نص الترجمة](tarjama.md) | [components/PersonView.tsx:416](../../mobile/src/components/PersonView.tsx#L416) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [components/PersonView.tsx:426](../../mobile/src/components/PersonView.tsx#L426) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:36](../../mobile/src/components/SahihSaying.tsx#L36) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:91](../../mobile/src/components/stories/StoryParts.tsx#L91) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:23](../../mobile/src/screens/person.tsx#L23) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:29](../../mobile/src/screens/person.tsx#L29) |

## Sheets

- `LifeSheet`
- `TieSheet`
