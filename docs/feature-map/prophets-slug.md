# قصة النبي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophets/[slug].tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصة النبي"]
  style me stroke-width:3px
  me -- "…" --> out0["المصحف عند آية"]
  me -- "قارن ‹›" --> out1["مقارنة السور"]
  me -- "افتح ‹›" --> out2["حديث الصحيح"]
  me -- "شاهد القصة" --> out3["المشهد"]
  me -- "اقرأ القصة" --> out4["نص قصة النبي"]
  me -- "…" --> out5["قصص الأنبياء"]
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"HelpSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [المشهد](scene.md)
- [صفحة الآية](ayah.md)
- [حديث الصحيح](hadith-sahih.md)
- [قصص الأنبياء](prophets.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `EventPlaces` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/EventPlaces.tsx:102](../../mobile/src/components/EventPlaces.tsx#L102) |
|  | (onPick) | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:115](../../mobile/src/components/EventPlaces.tsx#L115) |
| `CompareButton` | قارن ‹› | [مقارنة السور](compare.md) | [components/EventPlaces.tsx:125](../../mobile/src/components/EventPlaces.tsx#L125) |
| `Hadith` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/prophets/ProphetPage.tsx:31](../../mobile/src/components/prophets/ProphetPage.tsx#L31) |
|  | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `ProphetPage` | شاهد القصة | [المشهد](scene.md) | [components/prophets/ProphetPage.tsx:60](../../mobile/src/components/prophets/ProphetPage.tsx#L60) |
|  | اقرأ القصة | [نص قصة النبي](prophet-text.md) | [components/prophets/ProphetPage.tsx:61](../../mobile/src/components/prophets/ProphetPage.tsx#L61) |
| `SceneCards` | (onPress) | [المشهد](scene.md) | [components/prophets/SceneCards.tsx:15](../../mobile/src/components/prophets/SceneCards.tsx#L15) |
| `Part` | (onPress) | [المشهد](scene.md) | [components/prophets/SurahParts.tsx:35](../../mobile/src/components/prophets/SurahParts.tsx#L35) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/prophets/SurahParts.tsx:42](../../mobile/src/components/prophets/SurahParts.tsx#L42) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:15](../../mobile/src/components/scenes/SceneLinkCard.tsx#L15) |
| `ProphetScreen` | (back) | [قصص الأنبياء](prophets.md) | [screens/prophets/slug.tsx:13](../../mobile/src/screens/prophets/slug.tsx#L13) |

## Sheets

- `CompareTargetsSheet`
- `HelpSheet`
