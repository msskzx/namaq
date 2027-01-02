# الأدوات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/tools.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الأدوات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  me -- "الأذكار" --> out0["القبلة والأذكار"]
  me -- "المكتبة" --> out1["المكتبة"]
  me -- "مدونتي" --> out2["مدونتي"]
  me -- "…" --> out3["الرئيسية"]
```

## Ways in

- [الرئيسية](home.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `TOOLS` | الأذكار | [القبلة والأذكار](utilities.md) | [screens/tools.tsx:14](../../mobile/src/screens/tools.tsx#L14) |
|  | القبلة والصلاة | [القبلة والأذكار](utilities.md) | [screens/tools.tsx:15](../../mobile/src/screens/tools.tsx#L15) |
|  | المكتبة | [المكتبة](books.md) | [screens/tools.tsx:16](../../mobile/src/screens/tools.tsx#L16) |
|  | مدونتي | [مدونتي](library.md) | [screens/tools.tsx:17](../../mobile/src/screens/tools.tsx#L17) |
| `ToolsScreen` | (back) | [الرئيسية](home.md) | [screens/tools.tsx:27](../../mobile/src/screens/tools.tsx#L27) |

## Sheets

None of its own.
