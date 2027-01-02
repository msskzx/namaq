# نظم السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/nazm.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["نظم السور"]
  style me stroke-width:3px
  in0(["القرآن"]) --> me
  me -- "ترتيب السور" --> out0["ترتيب السور"]
  me -- "الصلة بين السور" --> out1["الصلة بين السور"]
```

## Ways in

- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DOORS` | ترتيب السور | [ترتيب السور](order-views.md) | [screens/nazm.tsx:11](../../mobile/src/screens/nazm.tsx#L11) |
|  | الصلة بين السور | [الصلة بين السور](order.md) | [screens/nazm.tsx:12](../../mobile/src/screens/nazm.tsx#L12) |

## Sheets

None of its own.
