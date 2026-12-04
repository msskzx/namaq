# مشاهد

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/scenes.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مشاهد"]
  style me stroke-width:3px
  in0(["المشهد"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["مدونتي"]) --> me
  me -- "افتح الحديث كاملًا: ‹›" --> out0["حديث الصحيح"]
  me -- "…" --> out1["المشهد"]
```

## Ways in

- [المشهد](scene.md)
- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:119](../../mobile/src/components/scenes/RahmanPage.tsx#L119) |
| `ScenesScreen` | (onPress) | [المشهد](scene.md) | [screens/scenes.tsx:26](../../mobile/src/screens/scenes.tsx#L26) |
|  | (onPress) | [المشهد](scene.md) | [screens/scenes.tsx:29](../../mobile/src/screens/scenes.tsx#L29) |

## Sheets

None of its own.
