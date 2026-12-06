# الذكر

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/dhikr.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الذكر"]
  style me stroke-width:3px
  in0(["الأدوات والأذكار"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["عادت إليك"]) --> me
  in3(["العلم"]) --> me
  in4(["مدونتي"]) --> me
  in5(["البحث"]) --> me
  in6(["القرآن"]) --> me
  me -- "…" --> out0["الأدوات والأذكار"]
```

## Ways in

- [الأدوات والأذكار](utilities.md)
- [الرئيسية](home.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DhikrScreen` | (back) | [الأدوات والأذكار](utilities.md) | [screens/dhikr.tsx:52](../../mobile/src/screens/dhikr.tsx#L52) |

## Sheets

None of its own.
