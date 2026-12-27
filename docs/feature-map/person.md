# الترجمة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الترجمة"]
  style me stroke-width:3px
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"MoreMenu"}}
  me -.-> sheet2{{"NameSheet"}}
  me -.-> sheet3{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [حياتهم معًا](life.md)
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
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [المشهد](scene.md)
- [كل التراجم](people.md)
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
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:174](../../mobile/src/components/PersonView.tsx#L174) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:315](../../mobile/src/components/PersonView.tsx#L315) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:340](../../mobile/src/components/PersonView.tsx#L340) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:379](../../mobile/src/components/PersonView.tsx#L379) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:380](../../mobile/src/components/PersonView.tsx#L380) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:381](../../mobile/src/components/PersonView.tsx#L381) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:420](../../mobile/src/components/PersonView.tsx#L420) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:435](../../mobile/src/components/PersonView.tsx#L435) |
| `Places` | (open) | [الغزوة](battle.md) | [components/PersonView.tsx:490](../../mobile/src/components/PersonView.tsx#L490) |
|  | (open) | [صفحة الموضع](place.md) | [components/PersonView.tsx:490](../../mobile/src/components/PersonView.tsx#L490) |
|  | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/PersonView.tsx:496](../../mobile/src/components/PersonView.tsx#L496) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:498](../../mobile/src/components/PersonView.tsx#L498) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:14](../../mobile/src/components/scenes/SceneLinkCard.tsx#L14) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:28](../../mobile/src/screens/person.tsx#L28) |
|  | (onPress) | [الترجمة](person.md) | [screens/person.tsx:33](../../mobile/src/screens/person.tsx#L33) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:41](../../mobile/src/screens/person.tsx#L41) |

## Sheets

- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `TieSheet`
