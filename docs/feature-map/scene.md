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
  me -- "افتح صفحة ‹›" --> out4["الترجمة"]
  me -.-> sheet0{{"AyahSheet"}}
  me -.-> sheet1{{"MoreMenu"}}
  me -.-> sheet2{{"SceneSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [قصة النبي](prophets-slug.md)
- [المشاهد](scenes.md)
- [قسم من قصة النبي](prophet-part.md)
- [صفحة الآية](ayah.md)
- [حديث الأربعين](hadith-forty.md)
- [حديث الصحيح](hadith-sahih.md)
- [الترجمة](person.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `CaliphScene` | (leave) | [المشاهد](scenes.md) | [components/CaliphScene.tsx:104](../../mobile/src/components/CaliphScene.tsx#L104) |
| `DarkSea` | (leave) | [المشاهد](scenes.md) | [components/DarkSea.tsx:219](../../mobile/src/components/DarkSea.tsx#L219) |
| `DrawnScene` | (leave) | [المشاهد](scenes.md) | [components/DrawnScene.tsx:126](../../mobile/src/components/DrawnScene.tsx#L126) |
| `RahmanScene` | (leave) | [المشاهد](scenes.md) | [components/RahmanScene.tsx:159](../../mobile/src/components/RahmanScene.tsx#L159) |
| `UmarScene` | (leave) | [المشاهد](scenes.md) | [components/UmarScene.tsx:296](../../mobile/src/components/UmarScene.tsx#L296) |
| `ProphetScenes` | إغلاق | [قصة النبي](prophets-slug.md) | [components/prophets/ProphetScenes.tsx:88](../../mobile/src/components/prophets/ProphetScenes.tsx#L88) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneWay` | (hadith) | [حديث الصحيح](hadith-sahih.md) | [components/scenes/SceneWay.tsx:18](../../mobile/src/components/scenes/SceneWay.tsx#L18) |
|  | (hadith) | [حديث الأربعين](hadith-forty.md) | [components/scenes/SceneWay.tsx:18](../../mobile/src/components/scenes/SceneWay.tsx#L18) |
|  | افتح صفحة ‹› | [الترجمة](person.md) | [components/scenes/SceneWay.tsx:22](../../mobile/src/components/scenes/SceneWay.tsx#L22) |
| `useSceneLeave` | (leave) | [المشاهد](scenes.md) | [lib/hooks/useSceneLeave.ts:11](../../mobile/src/lib/hooks/useSceneLeave.ts#L11) |

## Sheets

- `AyahSheet`
- `MoreMenu`
- `SceneSheet`
