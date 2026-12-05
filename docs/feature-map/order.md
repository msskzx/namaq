# ترتيب السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/order.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["ترتيب السور"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["عادت إليك"]) --> me
  in2(["العلم"]) --> me
  in3(["مدونتي"]) --> me
  in4(["القرآن"]) --> me
  me -.-> sheet0{{"HelpSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [القرآن](quran.md)

## What it opens

Nothing of its own: only the bars every screen has.

## Sheets

- `HelpSheet`
