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
- [قسم من الآية](ayah-part.md)
- [حديث الصحيح](hadith-sahih.md)
- [قصص الأنبياء](prophets.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ProphetPage` | (onPress) | [قصص السيرة](stories.md) | [components/prophets/ProphetPage.tsx:86](../../mobile/src/components/prophets/ProphetPage.tsx#L86) |
|  | (onPress) | [قصة النبي](prophets-slug.md) | [components/prophets/ProphetPage.tsx:86](../../mobile/src/components/prophets/ProphetPage.tsx#L86) |
|  | شاهد القصة | [المشهد](scene.md) | [components/prophets/ProphetPage.tsx:98](../../mobile/src/components/prophets/ProphetPage.tsx#L98) |
|  | اقرأ القصة | [نص قصة النبي](prophet-text.md) | [components/prophets/ProphetPage.tsx:99](../../mobile/src/components/prophets/ProphetPage.tsx#L99) |
|  | (open) | [قسم من قصة النبي](prophet-part.md) | [components/prophets/ProphetPage.tsx:104](../../mobile/src/components/prophets/ProphetPage.tsx#L104) |
| `SceneCards` | (onPress) | [المشهد](scene.md) | [components/prophets/SceneCards.tsx:15](../../mobile/src/components/prophets/SceneCards.tsx#L15) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:52](../../mobile/src/components/scenes/SceneCard.tsx#L52) |
| `ProphetScreen` | (back) | [قصص الأنبياء](prophets.md) | [screens/prophets/slug.tsx:17](../../mobile/src/screens/prophets/slug.tsx#L17) |

## Sheets

- `MoreMenu`
