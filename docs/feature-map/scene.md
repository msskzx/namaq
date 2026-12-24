# المشهد

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/scene.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المشهد"]
  style me stroke-width:3px
  me -- "رجوع" --> out0["المشاهد"]
  me -- "إغلاق" --> out1["قصة النبي"]
  me -- "افتح الحديث كاملًا: ‹›" --> out2["حديث الصحيح"]
  me -- "…" --> out3["حديث الأربعين"]
  me -- "افتح صفحة ‹› ‹›" --> out4["صفحة الآية"]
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

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `CaliphScene` | رجوع | [المشاهد](scenes.md) | [components/CaliphScene.tsx:111](../../mobile/src/components/CaliphScene.tsx#L111) |
| `DarkSea` | رجوع | [المشاهد](scenes.md) | [components/DarkSea.tsx:221](../../mobile/src/components/DarkSea.tsx#L221) |
| `DrawnScene` | رجوع | [المشاهد](scenes.md) | [components/DrawnScene.tsx:193](../../mobile/src/components/DrawnScene.tsx#L193) |
| `RahmanScene` | رجوع | [المشاهد](scenes.md) | [components/RahmanScene.tsx:189](../../mobile/src/components/RahmanScene.tsx#L189) |
| `UmarScene` | رجوع | [المشاهد](scenes.md) | [components/UmarScene.tsx:304](../../mobile/src/components/UmarScene.tsx#L304) |
| `ProphetScenes` | إغلاق | [قصة النبي](prophets-slug.md) | [components/prophets/ProphetScenes.tsx:63](../../mobile/src/components/prophets/ProphetScenes.tsx#L63) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `SceneWay` | (hadith) | [حديث الصحيح](hadith-sahih.md) | [components/scenes/SceneWay.tsx:19](../../mobile/src/components/scenes/SceneWay.tsx#L19) |
|  | (hadith) | [حديث الأربعين](hadith-forty.md) | [components/scenes/SceneWay.tsx:19](../../mobile/src/components/scenes/SceneWay.tsx#L19) |
|  | افتح صفحة ‹› ‹› | [صفحة الآية](ayah.md) | [components/scenes/SceneWay.tsx:22](../../mobile/src/components/scenes/SceneWay.tsx#L22) |

## Sheets

- `AyahSheet`
- `SceneSheet`
