# المشهد

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/scene.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المشهد"]
  style me stroke-width:3px
  me -- "رجوع" --> out0["مشاهد"]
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
- [مشاهد](scenes.md)
- [صفحة الآية](ayah.md)
- [حديث الأربعين](hadith-forty.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `CaliphScene` | رجوع | [مشاهد](scenes.md) | [components/CaliphScene.tsx:110](../../mobile/src/components/CaliphScene.tsx#L110) |
| `DarkSea` | رجوع | [مشاهد](scenes.md) | [components/DarkSea.tsx:221](../../mobile/src/components/DarkSea.tsx#L221) |
| `DrawnScene` | رجوع | [مشاهد](scenes.md) | [components/DrawnScene.tsx:161](../../mobile/src/components/DrawnScene.tsx#L161) |
| `RahmanScene` | رجوع | [مشاهد](scenes.md) | [components/RahmanScene.tsx:189](../../mobile/src/components/RahmanScene.tsx#L189) |
| `UmarScene` | رجوع | [مشاهد](scenes.md) | [components/UmarScene.tsx:302](../../mobile/src/components/UmarScene.tsx#L302) |
| `ProphetScenes` | إغلاق | [قصة النبي](prophets-slug.md) | [components/prophets/ProphetScenes.tsx:59](../../mobile/src/components/prophets/ProphetScenes.tsx#L59) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `SceneWay` | (hadith) | [حديث الصحيح](hadith-sahih.md) | [components/scenes/SceneWay.tsx:19](../../mobile/src/components/scenes/SceneWay.tsx#L19) |
|  | (hadith) | [حديث الأربعين](hadith-forty.md) | [components/scenes/SceneWay.tsx:19](../../mobile/src/components/scenes/SceneWay.tsx#L19) |
|  | افتح صفحة ‹› ‹› | [صفحة الآية](ayah.md) | [components/scenes/SceneWay.tsx:22](../../mobile/src/components/scenes/SceneWay.tsx#L22) |

## Sheets

- `AyahSheet`
- `SceneSheet`
