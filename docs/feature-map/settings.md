# الإعدادات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/settings.tsx` · [the whole map](../feature-map.md)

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
  me -- "الأحكام في «تحفة الأطفال»" --> out5["تحفة الأطفال"]
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `SettingsList` | اعرض الترحيب من جديد | [الرئيسية](home.md) | [components/Settings.tsx:83](../../mobile/src/components/Settings.tsx#L83) |
| `LINKS` | عن نمق | [عن نمق](about.md) | [components/Settings.tsx:75](../../mobile/src/components/Settings.tsx#L75) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/Settings.tsx:76](../../mobile/src/components/Settings.tsx#L76) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/Settings.tsx:77](../../mobile/src/components/Settings.tsx#L77) |
|  | زمن الفتح | [زمن الفتح](startup.md) | [components/Settings.tsx:78](../../mobile/src/components/Settings.tsx#L78) |
| `TajweedSetting` | الأحكام في «تحفة الأطفال» | [تحفة الأطفال](tuhfa.md) | [components/Settings.tsx:132](../../mobile/src/components/Settings.tsx#L132) |
| `SettingsScreen` | (back) | [الرئيسية](home.md) | [screens/settings.tsx:18](../../mobile/src/screens/settings.tsx#L18) |

## Sheets

None of its own.
