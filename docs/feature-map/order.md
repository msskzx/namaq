# ترتيب السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/order.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["ترتيب السور"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["الاختبارات"]) --> me
  in2(["مدونتي"]) --> me
  in3(["القرآن"]) --> me
  me -.-> sheet0{{"HelpSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [مدونتي](library.md)
- [القرآن](quran.md)

## What it opens

Nothing of its own: only the bars every screen has.

## Sheets

- `HelpSheet`
