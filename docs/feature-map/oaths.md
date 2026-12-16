# الأقسام

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/oaths.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الأقسام"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["القرآن"]) --> me
  in4(["صفحة الآية"]) --> me
  me -- "افتح ‹› في المصحف" --> out0["المصحف عند آية"]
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
| `OathCard` | (onPress) | [المصحف عند آية](mushaf.md) | [screens/oaths.tsx:48](../../mobile/src/screens/oaths.tsx#L48) |
|  | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/oaths.tsx:53](../../mobile/src/screens/oaths.tsx#L53) |

## Sheets

None of its own.
