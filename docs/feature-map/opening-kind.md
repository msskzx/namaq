# نوع من فواتح السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/opening-kind.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["نوع من فواتح السور"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["القرآن"]) --> me
  in4(["صفحة الآية"]) --> me
  in5(["فواتح السور"]) --> me
  me -- "…" --> out0["قسم من الآية"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [صفحة الآية](ayah.md)
- [فواتح السور](openings.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OathScholarChips` | ‹›:1 | [قسم من الآية](ayah-part.md) | [components/OathScholars.tsx:21](../../mobile/src/components/OathScholars.tsx#L21) |
| `OpeningKindScreen` | (onPress) | [نوع من فواتح السور](opening-kind.md) | [screens/openingKind.tsx:37](../../mobile/src/screens/openingKind.tsx#L37) |

## Sheets

None of its own.
