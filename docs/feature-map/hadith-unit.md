# رواية الصحيح

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/hadith-unit.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["رواية الصحيح"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["حديث الأربعين"]) --> me
  me -- "…" --> out0["الحديث"]
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [حديث الأربعين](hadith-forty.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `HadithUnitScreen` | (back) | [الحديث](hadith.md) | [screens/hadithUnit.tsx:62](../../mobile/src/screens/hadithUnit.tsx#L62) |
|  | (open) | [رواية الصحيح](hadith-unit.md) | [screens/hadithUnit.tsx:66](../../mobile/src/screens/hadithUnit.tsx#L66) |

## Sheets

None of its own.
