# الاختبارات

`mobile/src/app/(tabs)/(quizzes)/quizzes.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["الاختبارات"]
  style me stroke-width:3px
  in0(["الرئيسية"]) --> me
  in1(["مدونتي"]) --> me
  me -.-> sheet0{{"LifeSheet"}}
  me -.-> sheet1{{"SurahSheet"}}
  me -.-> sheet2{{"TieSheet"}}
```

## Ways in

- The tab bar's «الاختبارات».
- [الرئيسية](home.md)
- [مدونتي](library.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:326](../../mobile/src/components/HomeFeed.tsx#L326) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:327](../../mobile/src/components/HomeFeed.tsx#L327) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:327](../../mobile/src/components/HomeFeed.tsx#L327) |
| `ReciteAction` | تسميع | [المصحف](read.md) | [components/HomeFeed.tsx:364](../../mobile/src/components/HomeFeed.tsx#L364) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:445](../../mobile/src/components/HomeFeed.tsx#L445) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:446](../../mobile/src/components/HomeFeed.tsx#L446) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:107](../../mobile/src/components/LifeTimeline.tsx#L107) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:107](../../mobile/src/components/LifeTimeline.tsx#L107) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:146](../../mobile/src/components/LifeTimeline.tsx#L146) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:146](../../mobile/src/components/LifeTimeline.tsx#L146) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:122](../../mobile/src/components/QuizCompare.tsx#L122) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:179](../../mobile/src/components/QuizLook.tsx#L179) |
| `TreeActions` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:181](../../mobile/src/components/QuizTree.tsx#L181) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:39](../../mobile/src/components/SahihSaying.tsx#L39) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:115](../../mobile/src/components/battles/BattleParts.tsx#L115) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:98](../../mobile/src/components/stories/StoryParts.tsx#L98) |
| `Box` | (onPress) | [الترجمة](person.md) | [screens/nasab.tsx:35](../../mobile/src/screens/nasab.tsx#L35) |
| `PersonHero` | قارن نسبه بغيره | [النسب](nasab.md) | [screens/person.tsx:244](../../mobile/src/screens/person.tsx#L244) |
|  | (onPress) | [كل التراجم](people.md) | [screens/person.tsx:269](../../mobile/src/screens/person.tsx#L269) |
| `PersonPage` | (showBattle) | [الغزوة](battle.md) | [screens/person.tsx:288](../../mobile/src/screens/person.tsx#L288) |
|  | قارن حياته بغيره | [حياتهم جنبًا إلى جنب](life.md) | [screens/person.tsx:321](../../mobile/src/screens/person.tsx#L321) |
|  | (onPin) | [الغزوة](battle.md) | [screens/person.tsx:332](../../mobile/src/screens/person.tsx#L332) |
|  | (onPress) | [الغزوة](battle.md) | [screens/person.tsx:334](../../mobile/src/screens/person.tsx#L334) |
|  | تنقّل في صلاته | [الصلات](ties.md) | [screens/person.tsx:343](../../mobile/src/screens/person.tsx#L343) |
|  | بينه وبين… | [بين عدة أشخاص](between.md) | [screens/person.tsx:344](../../mobile/src/screens/person.tsx#L344) |
| `AyahPageLink` | (onPress) | [صفحة الآية](ayah.md) | [screens/person.tsx:409](../../mobile/src/screens/person.tsx#L409) |
| `QuizzesScreen` | (five) | [الاختبار](quiz-play.md) | [screens/quizzes.tsx:77](../../mobile/src/screens/quizzes.tsx#L77) |
|  | اختبار مخصص | [اختبار مخصص](quiz-solo.md) | [screens/quizzes.tsx:93](../../mobile/src/screens/quizzes.tsx#L93) |
|  | اختبار جماعي | [اختبار جماعي](quiz-party.md) | [screens/quizzes.tsx:94](../../mobile/src/screens/quizzes.tsx#L94) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [screens/story.tsx:66](../../mobile/src/screens/story.tsx#L66) |

## Sheets

- `LifeSheet`
- `SurahSheet`
- `TieSheet`
