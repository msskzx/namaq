# قصة النبي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophets/[slug].tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصة النبي"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["قصص السيرة"]
  me -- "شاهد القصة" --> out2["المشهد"]
  me -- "اقرأ القصة" --> out3["نص قصة النبي"]
  me -- "…" --> out4["المصحف عند آية"]
  me -- "…" --> out5["قصص الأنبياء"]
  me -.-> sheet0{{"MoreMenu"}}
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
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
| `Hadith` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/prophets/ProphetPage.tsx:33](../../mobile/src/components/prophets/ProphetPage.tsx#L33) |
|  | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `ProphetPage` | (onPress) | [قصص السيرة](stories.md) | [components/prophets/ProphetPage.tsx:59](../../mobile/src/components/prophets/ProphetPage.tsx#L59) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/prophets/ProphetPage.tsx:59](../../mobile/src/components/prophets/ProphetPage.tsx#L59) |
|  | شاهد القصة | [المشهد](scene.md) | [components/prophets/ProphetPage.tsx:68](../../mobile/src/components/prophets/ProphetPage.tsx#L68) |
|  | اقرأ القصة | [نص قصة النبي](prophet-text.md) | [components/prophets/ProphetPage.tsx:69](../../mobile/src/components/prophets/ProphetPage.tsx#L69) |
| `SceneCards` | (onPress) | [المشهد](scene.md) | [components/prophets/SceneCards.tsx:15](../../mobile/src/components/prophets/SceneCards.tsx#L15) |
| `Part` | (onPress) | [المشهد](scene.md) | [components/prophets/SurahParts.tsx:35](../../mobile/src/components/prophets/SurahParts.tsx#L35) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/prophets/SurahParts.tsx:42](../../mobile/src/components/prophets/SurahParts.tsx#L42) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:14](../../mobile/src/components/scenes/SceneLinkCard.tsx#L14) |
| `ProphetScreen` | (back) | [قصص الأنبياء](prophets.md) | [screens/prophets/slug.tsx:17](../../mobile/src/screens/prophets/slug.tsx#L17) |

## Sheets

- `MoreMenu`
