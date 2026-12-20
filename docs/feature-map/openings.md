# فواتح السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/openings.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["فواتح السور"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["القرآن"]) --> me
  in4(["صفحة الآية"]) --> me
  me -- "…" --> out0["صفحة الآية"]
  me -- "…" --> out1["المصحف عند آية"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [صفحة الآية](ayah.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OathScholarChips` | ‹›:1 | [صفحة الآية](ayah.md) | [components/OathScholars.tsx:20](../../mobile/src/components/OathScholars.tsx#L20) |
| `OpeningRows` | ‹›:1 | [المصحف عند آية](mushaf.md) | [components/OpeningRows.tsx:68](../../mobile/src/components/OpeningRows.tsx#L68) |

## Sheets

None of its own.
