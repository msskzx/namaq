# فواتح السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/openings.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["فواتح السور"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["القرآن"]) --> me
  me -- "…" --> out0["قسم من الآية"]
  me -- "…" --> out1["نوع من فواتح السور"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OathScholarChips` | ‹›:1 | [قسم من الآية](ayah-part.md) | [components/OathScholars.tsx:21](../../mobile/src/components/OathScholars.tsx#L21) |
| `DOORS` | (open) | [نوع من فواتح السور](opening-kind.md) | [screens/openings.tsx:21](../../mobile/src/screens/openings.tsx#L21) |

## Sheets

None of its own.
