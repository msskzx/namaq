# المشاهد

`mobile/src/app/(tabs)/(scenes)/scenes.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المشاهد"]
  style me stroke-width:3px
  in0(["المشهد"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["مدونتي"]) --> me
  me -- "افتح الحديث كاملًا: ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["المشهد"]
```

## Ways in

- The tab bar's «المشاهد».
- [المشهد](scene.md)
- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:32](../../mobile/src/components/scenes/SceneCard.tsx#L32) |

## Sheets

None of its own.
