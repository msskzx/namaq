# الإعدادات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/settings.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الإعدادات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -- "…" --> out0["المصحف"]
  me -- "اعرض الترحيب من جديد" --> out1["الرئيسية"]
  me -- "عن نمق" --> out2["عن نمق"]
  me -- "المصادر والتراخيص" --> out3["المصادر والتراخيص"]
  me -- "سياسة الخصوصية" --> out4["سياسة الخصوصية"]
  me -- "زمن الفتح" --> out5["زمن الفتح"]
  me -- "الأحكام في «تحفة الأطفال»" --> out6["تحفة الأطفال"]
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `MoveList` | ‹›: ‹› | [المصحف](read.md) | [components/MoveList.tsx:25](../../mobile/src/components/MoveList.tsx#L25) |
| `SettingsList` | اعرض الترحيب من جديد | [الرئيسية](home.md) | [components/Settings.tsx:88](../../mobile/src/components/Settings.tsx#L88) |
| `LINKS` | عن نمق | [عن نمق](about.md) | [components/Settings.tsx:80](../../mobile/src/components/Settings.tsx#L80) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/Settings.tsx:81](../../mobile/src/components/Settings.tsx#L81) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/Settings.tsx:82](../../mobile/src/components/Settings.tsx#L82) |
|  | زمن الفتح | [زمن الفتح](startup.md) | [components/Settings.tsx:83](../../mobile/src/components/Settings.tsx#L83) |
| `TajweedSetting` | الأحكام في «تحفة الأطفال» | [تحفة الأطفال](tuhfa.md) | [components/Settings.tsx:137](../../mobile/src/components/Settings.tsx#L137) |
| `SettingsScreen` | (back) | [الرئيسية](home.md) | [screens/settings.tsx:18](../../mobile/src/screens/settings.tsx#L18) |

## Sheets

None of its own.
