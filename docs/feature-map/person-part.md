# قسم من الترجمة

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/person-part.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قسم من الترجمة"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الترجمة"]) --> me
  in2(["جواب السؤال"]) --> me
  in3(["سؤال من البحث"]) --> me
  in4(["عادت إليك"]) --> me
  in5(["غرفة الاختبار الجماعي"]) --> me
  in6(["الاختبار"]) --> me
  in7(["العلم"]) --> me
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"TieSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [الترجمة](person.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [العلم](quiz-science.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:169](../../mobile/src/components/PersonView.tsx#L169) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:334](../../mobile/src/components/PersonView.tsx#L334) |
| `usePersonParts` | افتح خريطة أماكنه | [خريطة أماكنه](person-map.md) | [components/PersonView.tsx:374](../../mobile/src/components/PersonView.tsx#L374) |
|  | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:376](../../mobile/src/components/PersonView.tsx#L376) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:377](../../mobile/src/components/PersonView.tsx#L377) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:378](../../mobile/src/components/PersonView.tsx#L378) |
|  | (openPart) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:382](../../mobile/src/components/PersonView.tsx#L382) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:398](../../mobile/src/components/PersonView.tsx#L398) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:412](../../mobile/src/components/PersonView.tsx#L412) |
| `PersonPartView` | ({ parts, sheet }) | [خريطة أماكنه](person-map.md) | [components/PersonView.tsx:459](../../mobile/src/components/PersonView.tsx#L459) |
|  | ({ parts, sheet }) | [الكتاب](book.md) | [components/PersonView.tsx:459](../../mobile/src/components/PersonView.tsx#L459) |
|  | ({ parts, sheet }) | [المناقب](virtues.md) | [components/PersonView.tsx:459](../../mobile/src/components/PersonView.tsx#L459) |
|  | ({ parts, sheet }) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:459](../../mobile/src/components/PersonView.tsx#L459) |
|  | ({ parts, sheet }) | [قسم من الترجمة](person-part.md) | [components/PersonView.tsx:459](../../mobile/src/components/PersonView.tsx#L459) |
|  | ({ parts, sheet }) | [حياتهم معًا](life.md) | [components/PersonView.tsx:459](../../mobile/src/components/PersonView.tsx#L459) |
|  | ({ parts, sheet }) | [الصلات](ties.md) | [components/PersonView.tsx:459](../../mobile/src/components/PersonView.tsx#L459) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `PlaceNames` | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:77](../../mobile/src/components/tarajim/PersonPlaces.tsx#L77) |
|  | (onPress) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:79](../../mobile/src/components/tarajim/PersonPlaces.tsx#L79) |
| `PersonPlaces` | (onPin) | [الغزوة](battle.md) | [components/tarajim/PersonPlaces.tsx:96](../../mobile/src/components/tarajim/PersonPlaces.tsx#L96) |
|  | (onPin) | [صفحة الموضع](place.md) | [components/tarajim/PersonPlaces.tsx:96](../../mobile/src/components/tarajim/PersonPlaces.tsx#L96) |
| `PersonPartScreen` | (back) | [التراجم](tarajim.md) | [screens/personPart.tsx:17](../../mobile/src/screens/personPart.tsx#L17) |
|  | (onPerson) | [الترجمة](person.md) | [screens/personPart.tsx:23](../../mobile/src/screens/personPart.tsx#L23) |

## Sheets

- `LifeSheet`
- `TieSheet`
