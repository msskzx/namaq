# سياسة الخصوصية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/privacy.tsx` · [the whole map](../feature-map.md)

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
| `About` | (onPress) | [المصادر والتراخيص](attributions.md) | [screens/info.tsx:35](../../mobile/src/screens/info.tsx#L35) |
| `InfoScreen` | (back) | [الرئيسية](home.md) | [screens/info.tsx:118](../../mobile/src/screens/info.tsx#L118) |

## Sheets

None of its own.
