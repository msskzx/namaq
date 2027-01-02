# الصلة بين السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/order.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الصلة بين السور"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["جواب السؤال"]) --> me
  in2(["سؤال من البحث"]) --> me
  in3(["عادت إليك"]) --> me
  in4(["العلم"]) --> me
  in5(["مدونتي"]) --> me
  in6(["نظم السور"]) --> me
  me -.-> sheet0{{"HelpSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [مدونتي](library.md)
- [نظم السور](nazm.md)

## What it opens

Nothing of its own: only the bars every screen has.

## Sheets

- `HelpSheet`
