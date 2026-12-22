# مقارنة السور

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/compare.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["مقارنة السور"]
  style me stroke-width:3px
  me -.-> sheet0{{"CompareSheet"}}
  me -.-> sheet1{{"HelpSheet"}}
  me -.-> sheet2{{"VideoSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [قصص الأنبياء](prophets.md)
- [قصة النبي](prophets-slug.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [غرفة الاختبار الجماعي](quiz-party-code.md)
- [الاختبار](quiz-play.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [صفحة الآية](ayah.md)

## What it opens

Nothing of its own: only the bars every screen has.

## Sheets

- `CompareSheet`
- `HelpSheet`
- `VideoSheet`
