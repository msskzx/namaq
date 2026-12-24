# الأدوات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/tools.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الأدوات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -- "مدونتي" --> out0["مدونتي"]
  me -- "المكتبة" --> out1["المكتبة"]
  me -- "الأذكار" --> out2["القبلة والأذكار"]
  me -- "…" --> out3["الرئيسية"]
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TOOLS` | مدونتي | [مدونتي](library.md) | [screens/tools.tsx:13](../../mobile/src/screens/tools.tsx#L13) |
|  | المكتبة | [المكتبة](books.md) | [screens/tools.tsx:14](../../mobile/src/screens/tools.tsx#L14) |
|  | الأذكار | [القبلة والأذكار](utilities.md) | [screens/tools.tsx:17](../../mobile/src/screens/tools.tsx#L17) |
|  | القبلة والصلاة | [القبلة والأذكار](utilities.md) | [screens/tools.tsx:18](../../mobile/src/screens/tools.tsx#L18) |
| `ToolsScreen` | (back) | [الرئيسية](home.md) | [screens/tools.tsx:29](../../mobile/src/screens/tools.tsx#L29) |

## Sheets

None of its own.
