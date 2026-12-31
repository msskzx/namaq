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
- [قسم من الغزوة](battle-part.md)
- [رواية من الغزوة](battle-report.md)
- [الغزوة](battle.md)
- [باب من قصص السيرة](story-chapter.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [المشهد](scene.md)
- [كل التراجم](people.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [التراجم](tarajim.md)
- [الكتاب](book.md)
- [قسم من الترجمة](person-part.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:168](../../mobile/src/components/PersonView.tsx#L168) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:309](../../mobile/src/components/PersonView.tsx#L309) |
| `PersonBattles` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:341](../../mobile/src/components/PersonView.tsx#L341) |
| `usePersonParts` | افتح خريطة أماكنه | [خريطة أماكنه](person-map.md) | [components/PersonView.tsx:385](../../mobile/src/components/PersonView.tsx#L385) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:387](../../mobile/src/components/PersonView.tsx#L387) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:388](../../mobile/src/components/PersonView.tsx#L388) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:389](../../mobile/src/components/PersonView.tsx#L389) |
|  | (openPart) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:393](../../mobile/src/components/PersonView.tsx#L393) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:409](../../mobile/src/components/PersonView.tsx#L409) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:423](../../mobile/src/components/PersonView.tsx#L423) |
| `PersonPage` | ({ parts, sheet }) | [خريطة أماكنه](person-map.md) | [components/PersonView.tsx:469](../../mobile/src/components/PersonView.tsx#L469) |
|  | ({ parts, sheet }) | [الكتاب](book.md) | [components/PersonView.tsx:469](../../mobile/src/components/PersonView.tsx#L469) |
|  | ({ parts, sheet }) | [المناقب](virtues.md) | [components/PersonView.tsx:469](../../mobile/src/components/PersonView.tsx#L469) |
|  | ({ parts, sheet }) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:469](../../mobile/src/components/PersonView.tsx#L469) |
|  | ({ parts, sheet }) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:469](../../mobile/src/components/PersonView.tsx#L469) |
|  | ({ parts, sheet }) | [حياتهم معًا](life.md) | [components/PersonView.tsx:469](../../mobile/src/components/PersonView.tsx#L469) |
|  | ({ parts, sheet }) | [الصلات](ties.md) | [components/PersonView.tsx:469](../../mobile/src/components/PersonView.tsx#L469) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:77](../../mobile/src/components/tarajim/PersonPlaces.tsx#L77) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:79](../../mobile/src/components/tarajim/PersonPlaces.tsx#L79) |
| `PersonPlaces` | (onPin) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:96](../../mobile/src/components/tarajim/PersonPlaces.tsx#L96) |
|  | (onPin) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:96](../../mobile/src/components/tarajim/PersonPlaces.tsx#L96) |
| `PersonScreen` | (back) | [التراجم](tarajim.md) | [screens/person.tsx:22](../../mobile/src/screens/person.tsx#L22) |
|  | (onPress) | [الترجمة](person.md) | [screens/person.tsx:27](../../mobile/src/screens/person.tsx#L27) |
|  | (onPerson) | [الترجمة](person.md) | [screens/person.tsx:34](../../mobile/src/screens/person.tsx#L34) |

## Sheets

- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `TieSheet`
