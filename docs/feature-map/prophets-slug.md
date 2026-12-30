# قصة النبي

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/prophets/[slug].tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["قصة النبي"]
  style me stroke-width:3px
  me -- "…" --> out0["قصص السيرة"]
  me -- "شاهد القصة" --> out1["المشهد"]
  me -- "اقرأ القصة" --> out2["نص قصة النبي"]
  me -- "…" --> out3["قسم من قصة النبي"]
  me -- "افتح الحديث كاملًا: ‹›" --> out4["حديث الصحيح"]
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
| `ProphetPage` | (onPress) | [قصص السيرة](stories.md) | [components/prophets/ProphetPage.tsx:84](../../mobile/src/components/prophets/ProphetPage.tsx#L84) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/prophets/ProphetPage.tsx:84](../../mobile/src/components/prophets/ProphetPage.tsx#L84) |
|  | شاهد القصة | [المشهد](scene.md) | [components/prophets/ProphetPage.tsx:96](../../mobile/src/components/prophets/ProphetPage.tsx#L96) |
|  | اقرأ القصة | [نص قصة النبي](prophet-text.md) | [components/prophets/ProphetPage.tsx:97](../../mobile/src/components/prophets/ProphetPage.tsx#L97) |
|  | (open) | [قسم من قصة النبي](prophet-part.md) | [components/prophets/ProphetPage.tsx:102](../../mobile/src/components/prophets/ProphetPage.tsx#L102) |
| `SceneCards` | (onPress) | [المشهد](scene.md) | [components/prophets/SceneCards.tsx:15](../../mobile/src/components/prophets/SceneCards.tsx#L15) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:14](../../mobile/src/components/scenes/SceneLinkCard.tsx#L14) |
| `ProphetScreen` | (back) | [قصص الأنبياء](prophets.md) | [screens/prophets/slug.tsx:17](../../mobile/src/screens/prophets/slug.tsx#L17) |

## Sheets

- `MoreMenu`
