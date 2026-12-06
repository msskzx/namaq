# الأقسام

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/oaths.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الأقسام"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["صفحة الآية"]) --> me
  in3(["القرآن"]) --> me
  me -- "افتح ‹› في المصحف" --> out0["المصحف عند آية"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [صفحة الآية](ayah.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OathCard` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/oaths.tsx:60](../../mobile/src/screens/oaths.tsx#L60) |

## Sheets

None of its own.
