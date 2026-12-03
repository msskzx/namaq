# متشابهات القرآن

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/branches.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["متشابهات القرآن"]
  style me stroke-width:3px
  in0(["مدونتي"]) --> me
  in1(["الرئيسية"]) --> me
  in2(["الاختبارات"]) --> me
  in3(["غرفة الاختبار الجماعي"]) --> me
  in4(["الاختبار"]) --> me
  in5(["البحث"]) --> me
  in6(["القرآن"]) --> me
  in7(["صفحة الآية"]) --> me
  me -.-> sheet0{{"HelpSheet"}}
  me -.-> sheet1{{"SurahPickSheet"}}
```

## Ways in

- [مدونتي](library.md)
- [الرئيسية](home.md)
- [الاختبارات](quizzes.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [صفحة الآية](ayah.md)

## What it opens

Nothing of its own: only the bars every screen has.

## Sheets

- `HelpSheet`
- `SurahPickSheet`
