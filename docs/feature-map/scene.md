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
  me -- "رجوع" --> out0["مشاهد"]
  me -- "افتح الحديث كاملًا: ‹›" --> out1["حديث الصحيح"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [مشاهد](scenes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DarkSea` | رجوع | [مشاهد](scenes.md) | [components/DarkSea.tsx:238](../../mobile/src/components/DarkSea.tsx#L238) |
| `RahmanScene` | رجوع | [مشاهد](scenes.md) | [components/RahmanScene.tsx:173](../../mobile/src/components/RahmanScene.tsx#L173) |
| `UmarScene` | رجوع | [مشاهد](scenes.md) | [components/UmarScene.tsx:442](../../mobile/src/components/UmarScene.tsx#L442) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |

## Sheets

None of its own.
