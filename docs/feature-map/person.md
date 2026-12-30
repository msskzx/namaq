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
- [قسم من الترجمة](person-part.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:169](../../mobile/src/components/PersonView.tsx#L169) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:310](../../mobile/src/components/PersonView.tsx#L310) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:334](../../mobile/src/components/PersonView.tsx#L334) |
| `usePersonParts` | افتح خريطة أماكنه | [خريطة أماكنه](person-map.md) | [components/PersonView.tsx:374](../../mobile/src/components/PersonView.tsx#L374) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:376](../../mobile/src/components/PersonView.tsx#L376) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:377](../../mobile/src/components/PersonView.tsx#L377) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:378](../../mobile/src/components/PersonView.tsx#L378) |
|  | (openPart) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:382](../../mobile/src/components/PersonView.tsx#L382) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:398](../../mobile/src/components/PersonView.tsx#L398) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:412](../../mobile/src/components/PersonView.tsx#L412) |
| `PersonPage` | ({ parts, sheet }) | [خريطة أماكنه](person-map.md) | [components/PersonView.tsx:466](../../mobile/src/components/PersonView.tsx#L466) |
|  | ({ parts, sheet }) | [الكتاب](book.md) | [components/PersonView.tsx:466](../../mobile/src/components/PersonView.tsx#L466) |
|  | ({ parts, sheet }) | [المناقب](virtues.md) | [components/PersonView.tsx:466](../../mobile/src/components/PersonView.tsx#L466) |
|  | ({ parts, sheet }) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:466](../../mobile/src/components/PersonView.tsx#L466) |
|  | ({ parts, sheet }) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:466](../../mobile/src/components/PersonView.tsx#L466) |
|  | ({ parts, sheet }) | [حياتهم معًا](life.md) | [components/PersonView.tsx:466](../../mobile/src/components/PersonView.tsx#L466) |
|  | ({ parts, sheet }) | [الصلات](ties.md) | [components/PersonView.tsx:466](../../mobile/src/components/PersonView.tsx#L466) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:14](../../mobile/src/components/scenes/SceneLinkCard.tsx#L14) |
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
