# المشهد

`mobile/src/app/scene.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المشهد"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["القرآن"]) --> me
  in4(["مشاهد"]) --> me
  in5(["صفحة الآية"]) --> me
  in6(["حديث الأربعين"]) --> me
  in7(["حديث الصحيح"]) --> me
  me -- "رجوع" --> out0["مشاهد"]
  me -- "افتح الحديث كاملًا: ‹›" --> out1["حديث الصحيح"]
  me -- "…" --> out2["حديث الأربعين"]
  me -- "افتح صفحة ‹› ‹›" --> out3["صفحة الآية"]
  me -.-> sheet0{{"AyahSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [مشاهد](scenes.md)
- [صفحة الآية](ayah.md)
- [حديث الأربعين](hadith-forty.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `CaliphScene` | رجوع | [مشاهد](scenes.md) | [components/CaliphScene.tsx:108](../../mobile/src/components/CaliphScene.tsx#L108) |
| `DarkSea` | رجوع | [مشاهد](scenes.md) | [components/DarkSea.tsx:221](../../mobile/src/components/DarkSea.tsx#L221) |
| `DrawnScene` | رجوع | [مشاهد](scenes.md) | [components/DrawnScene.tsx:155](../../mobile/src/components/DrawnScene.tsx#L155) |
| `RahmanScene` | رجوع | [مشاهد](scenes.md) | [components/RahmanScene.tsx:189](../../mobile/src/components/RahmanScene.tsx#L189) |
| `UmarScene` | رجوع | [مشاهد](scenes.md) | [components/UmarScene.tsx:300](../../mobile/src/components/UmarScene.tsx#L300) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `SceneWay` | (hadith) | [حديث الصحيح](hadith-sahih.md) | [components/scenes/SceneWay.tsx:19](../../mobile/src/components/scenes/SceneWay.tsx#L19) |
|  | (hadith) | [حديث الأربعين](hadith-forty.md) | [components/scenes/SceneWay.tsx:19](../../mobile/src/components/scenes/SceneWay.tsx#L19) |
|  | افتح صفحة ‹› ‹› | [صفحة الآية](ayah.md) | [components/scenes/SceneWay.tsx:22](../../mobile/src/components/scenes/SceneWay.tsx#L22) |

## Sheets

- `AyahSheet`
