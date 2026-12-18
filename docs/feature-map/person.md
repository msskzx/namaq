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
  me -- "…" --> out5["آيات في الشخص"]
  me -- "قارن حياته بغيره" --> out6["حياتهم جنبًا إلى جنب"]
  me -- "افتح صلاته" --> out7["الصلات"]
  me -- "افتح ترجمته" --> out8["نص الترجمة"]
  me -- "افتح ‹›" --> out9["حديث الصحيح"]
  me -- "…" --> out10["التراجم"]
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
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:153](../../mobile/src/components/PersonView.tsx#L153) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:260](../../mobile/src/components/PersonView.tsx#L260) |
|  | (onPress) | [كل التراجم](people.md) | [components/PersonView.tsx:283](../../mobile/src/components/PersonView.tsx#L283) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:307](../../mobile/src/components/PersonView.tsx#L307) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:317](../../mobile/src/components/PersonView.tsx#L317) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:361](../../mobile/src/components/PersonView.tsx#L361) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:372](../../mobile/src/components/PersonView.tsx#L372) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:374](../../mobile/src/components/PersonView.tsx#L374) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:383](../../mobile/src/components/PersonView.tsx#L383) |
|  | (onPress) | [نص الترجمة](tarjama.md) | [components/PersonView.tsx:407](../../mobile/src/components/PersonView.tsx#L407) |
|  | افتح ترجمته | [نص الترجمة](tarjama.md) | [components/PersonView.tsx:408](../../mobile/src/components/PersonView.tsx#L408) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:38](../../mobile/src/components/SahihSaying.tsx#L38) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:91](../../mobile/src/components/stories/StoryParts.tsx#L91) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:23](../../mobile/src/screens/person.tsx#L23) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:29](../../mobile/src/screens/person.tsx#L29) |

## Sheets

- `LifeSheet`
- `TieSheet`
