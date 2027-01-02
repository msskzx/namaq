# نوع من القَسَم

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/oath-part.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["نوع من القَسَم"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["القرآن"]) --> me
  in4(["صفحة الآية"]) --> me
  in5(["قسم من الآية"]) --> me
  in6(["القَسَم في القرآن"]) --> me
  me -- "افتح ‹› في المصحف" --> out0["المصحف عند آية"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [صفحة الآية](ayah.md)
- [قسم من الآية](ayah-part.md)
- [القَسَم في القرآن](oaths.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `OathCard` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [components/OathCard.tsx:29](../../mobile/src/components/OathCard.tsx#L29) |

## Sheets

None of its own.
