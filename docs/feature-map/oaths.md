# الأقسام

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/oaths.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الأقسام"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  me -- "افتح ‹› في المصحف" --> out0["المصحف عند آية"]
  me -- "…" --> out1["نوع من الأقسام"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OathCard` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/OathCard.tsx:28](../../mobile/src/components/OathCard.tsx#L28) |
| `DOORS` | (open) | [نوع من الأقسام](oath-part.md) | [screens/oaths.tsx:22](../../mobile/src/screens/oaths.tsx#L22) |
| `PartRow` | ‹›، مثل ‹› | [نوع من الأقسام](oath-part.md) | [screens/oaths.tsx:33](../../mobile/src/screens/oaths.tsx#L33) |

## Sheets

None of its own.
