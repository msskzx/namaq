# ترتيب السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/order.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["ترتيب السور"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["سؤال من البحث"]) --> me
  in2(["عادت إليك"]) --> me
  in3(["العلم"]) --> me
  in4(["مدونتي"]) --> me
  me -.-> sheet0{{"HelpSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)

## What it opens

Nothing of its own: only the bars every screen has.

## Sheets

- `HelpSheet`
