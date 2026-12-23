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
  me -- "رجوع" --> out0["مشاهد"]
  me -- "افتح الحديث كاملًا: ‹›" --> out1["حديث الصحيح"]
```

## Ways in

- [مشاهد](scenes.md)
- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `CaliphScene` | رجوع | [مشاهد](scenes.md) | [components/CaliphScene.tsx:110](../../mobile/src/components/CaliphScene.tsx#L110) |
| `DarkSea` | رجوع | [مشاهد](scenes.md) | [components/DarkSea.tsx:238](../../mobile/src/components/DarkSea.tsx#L238) |
| `RahmanScene` | رجوع | [مشاهد](scenes.md) | [components/RahmanScene.tsx:187](../../mobile/src/components/RahmanScene.tsx#L187) |
| `UmarScene` | رجوع | [مشاهد](scenes.md) | [components/UmarScene.tsx:308](../../mobile/src/components/UmarScene.tsx#L308) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:114](../../mobile/src/components/scenes/RahmanPage.tsx#L114) |

## Sheets

None of its own.
