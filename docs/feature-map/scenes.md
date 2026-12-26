# المشاهد

`mobile/src/app/(tabs)/(scenes)/scenes.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["المشاهد"]
  style me stroke-width:3px
  in0(["المشهد"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["مدونتي"]) --> me
  me -- "شاهد قصة ‹›" --> out0["المشهد"]
  me -- "افتح الحديث كاملًا: ‹›" --> out1["حديث الصحيح"]
```

## Ways in

- The tab bar's «المشاهد».
- [المشهد](scene.md)
- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `StoryCard` | شاهد قصة ‹› | [المشهد](scene.md) | [components/prophets/StoryCard.tsx:49](../../mobile/src/components/prophets/StoryCard.tsx#L49) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneCard` | (onPress) | [المشهد](scene.md) | [components/scenes/SceneCard.tsx:38](../../mobile/src/components/scenes/SceneCard.tsx#L38) |

## Sheets

None of its own.
