# قصة النبي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophets/[slug].tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصة النبي"]
  style me stroke-width:3px
  me -- "…" --> out0["المصحف عند آية"]
  me -- "قارن ‹›" --> out1["مقارنة السور"]
  me -- "…" --> out2["المشهد"]
  me -- "افتح ‹›" --> out3["حديث الصحيح"]
  me -- "…" --> out4["قصص الأنبياء"]
  me -.-> sheet0{{"CompareTargetsSheet"}}
  me -.-> sheet1{{"HelpSheet"}}
  me -.-> sheet2{{"SceneSheet"}}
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
| `SceneRow` | (onPress) | [المشهد](scene.md) | [components/prophets/ProphetPage.tsx:31](../../mobile/src/components/prophets/ProphetPage.tsx#L31) |
| `Hadith` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/prophets/ProphetPage.tsx:44](../../mobile/src/components/prophets/ProphetPage.tsx#L44) |
| `ProphetPage` | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/prophets/ProphetPage.tsx:85](../../mobile/src/components/prophets/ProphetPage.tsx#L85) |
| `ProphetScreen` | (back) | [قصص الأنبياء](prophets.md) | [screens/prophets/slug.tsx:14](../../mobile/src/screens/prophets/slug.tsx#L14) |

## Sheets

- `CompareTargetsSheet`
- `HelpSheet`
- `SceneSheet`
