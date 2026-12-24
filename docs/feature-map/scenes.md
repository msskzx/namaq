# مشاهد

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/scenes.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مشاهد"]
  style me stroke-width:3px
  in0(["المشهد"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["مدونتي"]) --> me
  me -- "افتح مشهد ‹›" --> out0["المشهد"]
  me -- "افتح الحديث كاملًا: ‹›" --> out1["حديث الصحيح"]
```

## Ways in

- [المشهد](scene.md)
- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `CaliphCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/CaliphScene.tsx:146](../../mobile/src/components/CaliphScene.tsx#L146) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `ScenesScreen` | (onPress) | [المشهد](scene.md) | [screens/scenes.tsx:33](../../mobile/src/screens/scenes.tsx#L33) |
|  | (onPress) | [المشهد](scene.md) | [screens/scenes.tsx:36](../../mobile/src/screens/scenes.tsx#L36) |
|  | (onPress) | [المشهد](scene.md) | [screens/scenes.tsx:37](../../mobile/src/screens/scenes.tsx#L37) |
|  | (onPress) | [المشهد](scene.md) | [screens/scenes.tsx:39](../../mobile/src/screens/scenes.tsx#L39) |

## Sheets

None of its own.
