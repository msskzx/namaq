# قصة النبي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophets/[slug].tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصة النبي"]
  style me stroke-width:3px
  me -- "افتح ‹›" --> out0["حديث الصحيح"]
  me -- "شاهد القصة" --> out1["المشهد"]
  me -- "اقرأ القصة" --> out2["نص قصة النبي"]
  me -- "…" --> out3["المصحف عند آية"]
  me -- "…" --> out4["قصص الأنبياء"]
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
| `Hadith` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/prophets/ProphetPage.tsx:31](../../mobile/src/components/prophets/ProphetPage.tsx#L31) |
|  | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `ProphetPage` | شاهد القصة | [المشهد](scene.md) | [components/prophets/ProphetPage.tsx:60](../../mobile/src/components/prophets/ProphetPage.tsx#L60) |
|  | اقرأ القصة | [نص قصة النبي](prophet-text.md) | [components/prophets/ProphetPage.tsx:61](../../mobile/src/components/prophets/ProphetPage.tsx#L61) |
| `SceneCards` | (onPress) | [المشهد](scene.md) | [components/prophets/SceneCards.tsx:15](../../mobile/src/components/prophets/SceneCards.tsx#L15) |
| `Part` | (onPress) | [المشهد](scene.md) | [components/prophets/SurahParts.tsx:35](../../mobile/src/components/prophets/SurahParts.tsx#L35) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [components/prophets/SurahParts.tsx:42](../../mobile/src/components/prophets/SurahParts.tsx#L42) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:15](../../mobile/src/components/scenes/SceneLinkCard.tsx#L15) |
| `ProphetScreen` | (back) | [قصص الأنبياء](prophets.md) | [screens/prophets/slug.tsx:17](../../mobile/src/screens/prophets/slug.tsx#L17) |

## Sheets

None of its own.
