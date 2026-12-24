# الترجمة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الترجمة"]
  style me stroke-width:3px
  me -- "…" --> out0["الغزوة"]
  me -- "…" --> out1["القصة"]
  me -- "افتح المادة كاملة في ‹›" --> out2["مادة المعجم"]
  me -- "شجرة نسبه، وقارنه بغيره" --> out3["النسب"]
  me -- "افتح ترجمته" --> out4["الكتاب"]
  me -- "افتح مناقبه" --> out5["المناقب"]
  me -- "…" --> out6["آيات في الشخص"]
  me -- "افتح حياته" --> out7["حياتهم جنبًا إلى جنب"]
  me -- "افتح صلاته" --> out8["الصلات"]
  me -- "افتح ‹›" --> out9["حديث الصحيح"]
  me -- "…" --> out10["كل التراجم"]
  me -- "…" --> out11["التراجم"]
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"NameSheet"}}
  me -.-> sheet2{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [حياتهم جنبًا إلى جنب](life.md)
- [النسب](nasab.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [شبكة الصلات](between.md)
- [الصلات](ties.md)
- [صفحة الآية](ayah.md)
- [حديث الصحيح](hadith-sahih.md)
- [مادة المعجم](lexicon-entry.md)
- [القصة](story.md)
- [الغزوة](battle.md)
- [كل التراجم](people.md)
- [صفحة الموضع](place.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [التراجم](tarajim.md)
- [الكتاب](book.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:167](../../mobile/src/components/PersonView.tsx#L167) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:279](../../mobile/src/components/PersonView.tsx#L279) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:309](../../mobile/src/components/PersonView.tsx#L309) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:346](../../mobile/src/components/PersonView.tsx#L346) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:347](../../mobile/src/components/PersonView.tsx#L347) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:348](../../mobile/src/components/PersonView.tsx#L348) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:388](../../mobile/src/components/PersonView.tsx#L388) |
|  | (onPin) | [الغزوة](battle.md) | [components/PersonView.tsx:396](../../mobile/src/components/PersonView.tsx#L396) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:398](../../mobile/src/components/PersonView.tsx#L398) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:406](../../mobile/src/components/PersonView.tsx#L406) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:23](../../mobile/src/screens/person.tsx#L23) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:29](../../mobile/src/screens/person.tsx#L29) |

## Sheets

- `LifeSheet`
- `NameSheet`
- `TieSheet`
