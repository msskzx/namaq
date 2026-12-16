# سياسة الخصوصية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/privacy.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["سياسة الخصوصية"]
  style me stroke-width:3px
  in0(["الإعدادات"]) --> me
  me -- "…" --> out0["المصادر والتراخيص"]
  me -- "…" --> out1["الرئيسية"]
```

## Ways in

- [الإعدادات](settings.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `About` | (onPress) | [المصادر والتراخيص](attributions.md) | [screens/info.tsx:33](../../mobile/src/screens/info.tsx#L33) |
| `InfoScreen` | (back) | [الرئيسية](home.md) | [screens/info.tsx:108](../../mobile/src/screens/info.tsx#L108) |

## Sheets

None of its own.
