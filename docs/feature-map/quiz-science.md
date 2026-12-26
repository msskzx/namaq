# العلم

`mobile/src/app/(tabs)/(quizzes)/quiz/science.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["العلم"]
  style me stroke-width:3px
  in0(["الاختبارات"]) --> me
  me -.-> sheet0{{"AskSheet"}}
  me -.-> sheet1{{"LifeSheet"}}
  me -.-> sheet2{{"MoreMenu"}}
  me -.-> sheet3{{"NameSheet"}}
  me -.-> sheet4{{"PassageMenu"}}
  me -.-> sheet5{{"PersonSheet"}}
  me -.-> sheet6{{"SurahSheet"}}
  me -.-> sheet7{{"TieSheet"}}
  me -.-> sheet8{{"VideoSheet"}}
```

## Ways in

- [الاختبارات](quizzes.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `Ending` | (onPress) | [باب من قصص السيرة](story-chapter.md) | [components/BattleView.tsx:134](../../mobile/src/components/BattleView.tsx#L134) |
| `BattleView` | صفحة الموضع | [صفحة الموضع](place.md) | [components/BattleView.tsx:160](../../mobile/src/components/BattleView.tsx#L160) |
|  | افتح السنة ‹› على الخريطة | [الغزوات والمعارك](atlas.md) | [components/BattleView.tsx:161](../../mobile/src/components/BattleView.tsx#L161) |
| `BookWording` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:63](../../mobile/src/components/FortyHadith.tsx#L63) |
|  | (onOpen) | [حديث الصحيح](hadith-sahih.md) | [components/FortyHadith.tsx:67](../../mobile/src/components/FortyHadith.tsx#L67) |
| `ForgottenPost` | افتح صفحة الآية | [صفحة الآية](ayah.md) | [components/HomeFeed.tsx:435](../../mobile/src/components/HomeFeed.tsx#L435) |
|  | افتح ما نسيته | [مدونتي](library.md) | [components/HomeFeed.tsx:436](../../mobile/src/components/HomeFeed.tsx#L436) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:436](../../mobile/src/components/HomeFeed.tsx#L436) |
| `QuizPost` | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:561](../../mobile/src/components/HomeFeed.tsx#L561) |
|  | افتح الاختبارات | [الاختبارات](quizzes.md) | [components/HomeFeed.tsx:589](../../mobile/src/components/HomeFeed.tsx#L589) |
|  | افتح الجواب كاملًا | [جواب السؤال](quiz-answer.md) | [components/HomeFeed.tsx:595](../../mobile/src/components/HomeFeed.tsx#L595) |
|  | افتح ما يشرح الجواب | [الترجمة](person.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [متشابهات القرآن](branches.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [مقارنة السور](compare.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [الغزوات والمعارك](atlas.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [قصة النبي](prophets-slug.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [كل التراجم](people.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [النسب](nasab.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [المصطلح](term.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [حديث الأربعين](hadith-forty.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [كتاب الحديث](hadith-book.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [أبواب الكتاب](hadith-kitab.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [الحديث](hadith.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [القصة](story.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [الغزوة](battle.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [المصحف عند آية](mushaf.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [تحفة الأطفال](tuhfa.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [مصطلحات الحديث](hadith-terms.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [منظومة البيقوني](bayquniyya.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [مادة المعجم](lexicon-entry.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [الذكر](dhikr.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
|  | افتح ما يشرح الجواب | [ترتيب السور](order.md) | [components/HomeFeed.tsx:596](../../mobile/src/components/HomeFeed.tsx#L596) |
| `Item` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:90](../../mobile/src/components/LifeTimeline.tsx#L90) |
| `LifeSheet` | (onPress) | [الغزوة](battle.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
|  | (onPress) | [القصة](story.md) | [components/LifeTimeline.tsx:130](../../mobile/src/components/LifeTimeline.tsx#L130) |
| `Box` | (onPress) | [الترجمة](person.md) | [components/NasabTree.tsx:57](../../mobile/src/components/NasabTree.tsx#L57) |
| `Looks` | افتح المادة كاملة في ‹› | [مادة المعجم](lexicon-entry.md) | [components/PersonView.tsx:174](../../mobile/src/components/PersonView.tsx#L174) |
| `PersonHero` | شجرة نسبه، وقارنه بغيره | [النسب](nasab.md) | [components/PersonView.tsx:315](../../mobile/src/components/PersonView.tsx#L315) |
| `PersonLife` | (showBattle) | [الغزوة](battle.md) | [components/PersonView.tsx:340](../../mobile/src/components/PersonView.tsx#L340) |
| `PersonPage` | افتح ترجمته | [الكتاب](book.md) | [components/PersonView.tsx:379](../../mobile/src/components/PersonView.tsx#L379) |
|  | افتح مناقبه | [المناقب](virtues.md) | [components/PersonView.tsx:380](../../mobile/src/components/PersonView.tsx#L380) |
|  | (openAyat) | [آيات في الشخص](person-ayat.md) | [components/PersonView.tsx:381](../../mobile/src/components/PersonView.tsx#L381) |
|  | افتح حياته | [حياتهم معًا](life.md) | [components/PersonView.tsx:420](../../mobile/src/components/PersonView.tsx#L420) |
|  | افتح صلاته | [الصلات](ties.md) | [components/PersonView.tsx:435](../../mobile/src/components/PersonView.tsx#L435) |
| `Places` | (open) | [الغزوة](battle.md) | [components/PersonView.tsx:490](../../mobile/src/components/PersonView.tsx#L490) |
|  | (open) | [صفحة الموضع](place.md) | [components/PersonView.tsx:490](../../mobile/src/components/PersonView.tsx#L490) |
|  | ‹› (على خلاف) | [صفحة الموضع](place.md) | [components/PersonView.tsx:496](../../mobile/src/components/PersonView.tsx#L496) |
|  | (onPress) | [الغزوة](battle.md) | [components/PersonView.tsx:498](../../mobile/src/components/PersonView.tsx#L498) |
| `CompareFeedback` | افتح في مقارنة السور | [مقارنة السور](compare.md) | [components/QuizCompare.tsx:116](../../mobile/src/components/QuizCompare.tsx#L116) |
| `LookViewOf` | (onPerson) | [الترجمة](person.md) | [components/QuizLook.tsx:194](../../mobile/src/components/QuizLook.tsx#L194) |
| `QuizFeedback` | افتح في متشابهات القرآن | [متشابهات القرآن](branches.md) | [components/QuizTree.tsx:191](../../mobile/src/components/QuizTree.tsx#L191) |
| `SahihBab` | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
|  | (onPress) | [أبواب الكتاب](hadith-kitab.md) | [components/Sahih.tsx:67](../../mobile/src/components/Sahih.tsx#L67) |
| `SahihSaying` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/SahihSaying.tsx:49](../../mobile/src/components/SahihSaying.tsx#L49) |
| `StoryView` | (watch) | [مشاهدة الحديث](watch.md) | [components/StoryView.tsx:35](../../mobile/src/components/StoryView.tsx#L35) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:46](../../mobile/src/components/StoryView.tsx#L46) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:93](../../mobile/src/components/StoryView.tsx#L93) |
| `HadithOpen` | افتح ‹› | [حديث الصحيح](hadith-sahih.md) | [components/StoryView.tsx:104](../../mobile/src/components/StoryView.tsx#L104) |
| `TermChips` | أمثلته في مصطلحات البلاغة | [المصطلح](term.md) | [components/TermSheet.tsx:34](../../mobile/src/components/TermSheet.tsx#L34) |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Names` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:183](../../mobile/src/components/battles/BattleParts.tsx#L183) |
| `StoryLinkRow` | (onPress) | [القصة](story.md) | [components/stories/StoryParts.tsx:105](../../mobile/src/components/stories/StoryParts.tsx#L105) |
| `NameSheet` | (holders) | [كل التراجم](people.md) | [components/tarajim/NameChips.tsx:24](../../mobile/src/components/tarajim/NameChips.tsx#L24) |
| `PersonCard` | (way) | [الترجمة](person.md) | [components/tarajim/PersonCards.tsx:35](../../mobile/src/components/tarajim/PersonCards.tsx#L35) |
| `ScienceScreen` | (five) | [الاختبار](quiz-play.md) | [screens/quiz/science.tsx:49](../../mobile/src/screens/quiz/science.tsx#L49) |
|  | (back) | [الاختبارات](quizzes.md) | [screens/quiz/science.tsx:52](../../mobile/src/screens/quiz/science.tsx#L52) |

## Sheets

- `AskSheet`
- `LifeSheet`
- `MoreMenu`
- `NameSheet`
- `PassageMenu`
- `PersonSheet`
- `SurahSheet`
- `TieSheet`
- `VideoSheet`
