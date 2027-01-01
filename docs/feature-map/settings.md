# الإعدادات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/settings.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الإعدادات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -- "…" --> out0["المصحف"]
  me -- "…" --> out1["الرئيسية"]
  me -- "…" --> out2["القرآن"]
  me -- "عن نمق" --> out3["عن نمق"]
  me -- "المصادر والتراخيص" --> out4["المصادر والتراخيص"]
  me -- "سياسة الخصوصية" --> out5["سياسة الخصوصية"]
  me -- "زمن الفتح" --> out6["زمن الفتح"]
  me -.-> sheet0{{"AskSheet"}}
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `MoveList` | ‹›: ‹› | [المصحف](read.md) | [components/MoveList.tsx:26](../../mobile/src/components/MoveList.tsx#L26) |
| `SettingsList` | (replay) | [الرئيسية](home.md) | [components/Settings.tsx:86](../../mobile/src/components/Settings.tsx#L86) |
|  | (guide) | [القرآن](quran.md) | [components/Settings.tsx:87](../../mobile/src/components/Settings.tsx#L87) |
| `LINKS` | عن نمق | [عن نمق](about.md) | [components/Settings.tsx:78](../../mobile/src/components/Settings.tsx#L78) |
|  | المصادر والتراخيص | [المصادر والتراخيص](attributions.md) | [components/Settings.tsx:79](../../mobile/src/components/Settings.tsx#L79) |
|  | سياسة الخصوصية | [سياسة الخصوصية](privacy.md) | [components/Settings.tsx:80](../../mobile/src/components/Settings.tsx#L80) |
|  | زمن الفتح | [زمن الفتح](startup.md) | [components/Settings.tsx:81](../../mobile/src/components/Settings.tsx#L81) |
| `SettingsScreen` | (back) | [الرئيسية](home.md) | [screens/settings.tsx:18](../../mobile/src/screens/settings.tsx#L18) |

## Sheets

- `AskSheet`
