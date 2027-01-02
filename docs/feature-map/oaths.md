# القَسَم في القرآن

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/oaths.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["القَسَم في القرآن"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["القرآن"]) --> me
  me -- "افتح ‹› في المصحف" --> out0["المصحف عند آية"]
  me -- "إخوة يوسف وغيرهم" --> out1["نوع من القَسَم"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OathCard` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/OathCard.tsx:29](../../mobile/src/components/OathCard.tsx#L29) |
| `DOORS` | (open) | [نوع من القَسَم](oath-part.md) | [screens/oaths.tsx:21](../../mobile/src/screens/oaths.tsx#L21) |
| `BY_DOORS` | (open) | [نوع من القَسَم](oath-part.md) | [screens/oaths.tsx:28](../../mobile/src/screens/oaths.tsx#L28) |
| `OTHERS_DOOR` | إخوة يوسف وغيرهم | [نوع من القَسَم](oath-part.md) | [screens/oaths.tsx:29](../../mobile/src/screens/oaths.tsx#L29) |

## Sheets

None of its own.
