# الذكر

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/dhikr.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الذكر"]
  style me stroke-width:3px
  in0(["الأدوات والأذكار"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["سؤال من البحث"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["العلم"]) --> me
  in5(["مدونتي"]) --> me
  in6(["البحث"]) --> me
  in7(["القرآن"]) --> me
  me -- "…" --> out0["الأدوات والأذكار"]
```

## Ways in

- [الأدوات والأذكار](utilities.md)
- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `DhikrScreen` | (back) | [الأدوات والأذكار](utilities.md) | [screens/dhikr.tsx:53](../../mobile/src/screens/dhikr.tsx#L53) |

## Sheets

None of its own.
