# المشهد

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/scene.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المشهد"]
  style me stroke-width:3px
  me -- "…" --> out0["المشاهد"]
  me -- "إغلاق" --> out1["قصة النبي"]
  me -- "افتح الحديث كاملًا: ‹›" --> out2["حديث الصحيح"]
  me -- "…" --> out3["حديث الأربعين"]
  me -- "افتح صفحة ‹› ‹›" --> out4["صفحة الآية"]
  me -- "افتح صفحة ‹›" --> out5["الترجمة"]
  me -.-> sheet0{{"AyahSheet"}}
  me -.-> sheet1{{"SceneSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [قصة النبي](prophets-slug.md)
- [المشاهد](scenes.md)
- [صفحة الآية](ayah.md)
- [حديث الأربعين](hadith-forty.md)
- [حديث الصحيح](hadith-sahih.md)
- [الترجمة](person.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `CaliphScene` | (leave) | [المشاهد](scenes.md) | [components/CaliphScene.tsx:100](../../mobile/src/components/CaliphScene.tsx#L100) |
| `DarkSea` | (leave) | [المشاهد](scenes.md) | [components/DarkSea.tsx:225](../../mobile/src/components/DarkSea.tsx#L225) |
| `DrawnScene` | (leave) | [المشاهد](scenes.md) | [components/DrawnScene.tsx:178](../../mobile/src/components/DrawnScene.tsx#L178) |
| `RahmanScene` | (leave) | [المشاهد](scenes.md) | [components/RahmanScene.tsx:161](../../mobile/src/components/RahmanScene.tsx#L161) |
| `UmarScene` | (leave) | [المشاهد](scenes.md) | [components/UmarScene.tsx:295](../../mobile/src/components/UmarScene.tsx#L295) |
| `ProphetScenes` | إغلاق | [قصة النبي](prophets-slug.md) | [components/prophets/ProphetScenes.tsx:78](../../mobile/src/components/prophets/ProphetScenes.tsx#L78) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneWay` | (hadith) | [حديث الصحيح](hadith-sahih.md) | [components/scenes/SceneWay.tsx:20](../../mobile/src/components/scenes/SceneWay.tsx#L20) |
|  | (hadith) | [حديث الأربعين](hadith-forty.md) | [components/scenes/SceneWay.tsx:20](../../mobile/src/components/scenes/SceneWay.tsx#L20) |
|  | افتح صفحة ‹› ‹› | [صفحة الآية](ayah.md) | [components/scenes/SceneWay.tsx:24](../../mobile/src/components/scenes/SceneWay.tsx#L24) |
|  | افتح صفحة ‹› | [الترجمة](person.md) | [components/scenes/SceneWay.tsx:26](../../mobile/src/components/scenes/SceneWay.tsx#L26) |
| `useSceneLeave` | (leave) | [المشاهد](scenes.md) | [lib/hooks/useSceneLeave.ts:11](../../mobile/src/lib/hooks/useSceneLeave.ts#L11) |

## Sheets

- `AyahSheet`
- `SceneSheet`
