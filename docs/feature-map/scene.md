# المشهد

`mobile/src/app/scene.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المشهد"]
  style me stroke-width:3px
  in0(["مشاهد"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["مدونتي"]) --> me
  in3(["البحث"]) --> me
  in4(["القرآن"]) --> me
  in5(["قصة النبي"]) --> me
  me -- "رجوع" --> out0["مشاهد"]
  me -- "إغلاق" --> out1["قصة النبي"]
  me -- "افتح الحديث كاملًا: ‹›" --> out2["حديث الصحيح"]
  me -.-> sheet0{{"AyahSheet"}}
  me -.-> sheet1{{"SceneSheet"}}
```

## Ways in

- [مشاهد](scenes.md)
- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [قصة النبي](prophets-slug.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `CaliphScene` | رجوع | [مشاهد](scenes.md) | [components/CaliphScene.tsx:111](../../mobile/src/components/CaliphScene.tsx#L111) |
| `DarkSea` | رجوع | [مشاهد](scenes.md) | [components/DarkSea.tsx:219](../../mobile/src/components/DarkSea.tsx#L219) |
| `DrawnScene` | رجوع | [مشاهد](scenes.md) | [components/DrawnScene.tsx:160](../../mobile/src/components/DrawnScene.tsx#L160) |
| `RahmanScene` | رجوع | [مشاهد](scenes.md) | [components/RahmanScene.tsx:186](../../mobile/src/components/RahmanScene.tsx#L186) |
| `UmarScene` | رجوع | [مشاهد](scenes.md) | [components/UmarScene.tsx:302](../../mobile/src/components/UmarScene.tsx#L302) |
| `ProphetScenes` | إغلاق | [قصة النبي](prophets-slug.md) | [components/prophets/ProphetScenes.tsx:45](../../mobile/src/components/prophets/ProphetScenes.tsx#L45) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |

## Sheets

- `AyahSheet`
- `SceneSheet`
