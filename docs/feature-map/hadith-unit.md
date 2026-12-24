# رواية الصحيح

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/hadith-unit.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["رواية الصحيح"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["حديث الأربعين"]) --> me
  me -- "…" --> out0["الحديث"]
  me -.-> sheet0{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [حديث الأربعين](hadith-forty.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HadithUnitScreen` | (back) | [الحديث](hadith.md) | [screens/hadithUnit.tsx:67](../../mobile/src/screens/hadithUnit.tsx#L67) |
|  | (open) | [رواية الصحيح](hadith-unit.md) | [screens/hadithUnit.tsx:72](../../mobile/src/screens/hadithUnit.tsx#L72) |

## Sheets

- `VideoSheet`
