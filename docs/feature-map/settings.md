# الإعدادات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/settings.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الإعدادات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -- "اعرض الترحيب من جديد" --> out0["الرئيسية"]
  me -- "عن نمق" --> out1["عن نمق"]
  me -- "المصادر والتراخيص" --> out2["المصادر والتراخيص"]
  me -- "سياسة الخصوصية" --> out3["سياسة الخصوصية"]
  me -- "زمن الفتح" --> out4["زمن الفتح"]
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SettingsList` | اعرض الترحيب من جديد | [الرئيسية](home.md) | [components/Settings.tsx:69](../../mobile/src/components/Settings.tsx#L69) |
| `LINKS` | عن نمق | [عن نمق](about.md) | [components/Settings.tsx:62](../../mobile/src/components/Settings.tsx#L62) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/Settings.tsx:63](../../mobile/src/components/Settings.tsx#L63) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/Settings.tsx:64](../../mobile/src/components/Settings.tsx#L64) |
|  | زمن الفتح | [زمن الفتح](startup.md) | [components/Settings.tsx:65](../../mobile/src/components/Settings.tsx#L65) |
| `SettingsScreen` | (back) | [الرئيسية](home.md) | [screens/settings.tsx:18](../../mobile/src/screens/settings.tsx#L18) |

## Sheets

None of its own.
