# الذكر

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/dhikr.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الذكر"]
  style me stroke-width:3px
  in0(["الأدوات والأذكار"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["الاختبارات"]) --> me
  in3(["مدونتي"]) --> me
  in4(["البحث"]) --> me
  in5(["القرآن"]) --> me
  me -- "…" --> out0["الأدوات والأذكار"]
```

## Ways in

- [الأدوات والأذكار](utilities.md)
- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DhikrScreen` | (back) | [الأدوات والأذكار](utilities.md) | [screens/dhikr.tsx:64](../../mobile/src/screens/dhikr.tsx#L64) |

## Sheets

None of its own.
