# الترجمة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الترجمة"]
  style me stroke-width:3px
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
- [المشهد](scene.md)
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
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:171](../../mobile/src/components/PersonView.tsx#L171) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:285](../../mobile/src/components/PersonView.tsx#L285) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:315](../../mobile/src/components/PersonView.tsx#L315) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:354](../../mobile/src/components/PersonView.tsx#L354) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:355](../../mobile/src/components/PersonView.tsx#L355) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:356](../../mobile/src/components/PersonView.tsx#L356) |
|  | افتح حياته | [حياتهم جنبًا إلى جنب](life.md) | [components/PersonView.tsx:396](../../mobile/src/components/PersonView.tsx#L396) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:411](../../mobile/src/components/PersonView.tsx#L411) |
| `Places` | (open) | [الغزوة](battle.md) | [components/PersonView.tsx:466](../../mobile/src/components/PersonView.tsx#L466) |
|  | (open) | [صفحة الموضع](place.md) | [components/PersonView.tsx:466](../../mobile/src/components/PersonView.tsx#L466) |
|  | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/PersonView.tsx:472](../../mobile/src/components/PersonView.tsx#L472) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:474](../../mobile/src/components/PersonView.tsx#L474) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:15](../../mobile/src/components/scenes/SceneLinkCard.tsx#L15) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:104](../../mobile/src/components/stories/StoryParts.tsx#L104) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:25](../../mobile/src/screens/person.tsx#L25) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:31](../../mobile/src/screens/person.tsx#L31) |

## Sheets

- `LifeSheet`
- `NameSheet`
- `TieSheet`
