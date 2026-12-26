# القراءات

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/qiraat.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["القراءات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  in2(["البحث"]) --> me
  in3(["القرآن"]) --> me
  in4(["صفحة الآية"]) --> me
  me -.-> sheet0{{"SurahPickSheet"}}
```

## Ways in

- [الرئيسية](home.md)
- [مدونتي](library.md)
- [البحث](search.md)
- [القرآن](quran.md)
- [صفحة الآية](ayah.md)

## What it opens

Nothing of its own: only the bars every screen has.

## Sheets

- `SurahPickSheet`
