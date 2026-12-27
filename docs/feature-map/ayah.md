# صفحة الآية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayah.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الآية"]
  style me stroke-width:3px
  me -.-> sheet0{{"MoreMenu"}}
  me -.-> sheet1{{"NoteSheet"}}
  me -.-> sheet2{{"TopicSheet"}}
```

## Ways in

- [آيات السورة](ayat-surah.md)
- [الآيات](ayat.md)
- [المصطلح](term.md)
- [مدونتي](library.md)
- [الرئيسية](home.md)
- [جواب السؤال](quiz-answer.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [فواتح السور](openings.md)
- [المصحف عند آية](mushaf.md)
- [المصحف](read.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [آيات في الشخص](person-ayat.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:14](../../mobile/src/components/scenes/SceneLinkCard.tsx#L14) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:90](../../mobile/src/screens/ayah.tsx#L90) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:97](../../mobile/src/screens/ayah.tsx#L97) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:126](../../mobile/src/screens/ayah.tsx#L126) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:128](../../mobile/src/screens/ayah.tsx#L128) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:134](../../mobile/src/screens/ayah.tsx#L134) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:135](../../mobile/src/screens/ayah.tsx#L135) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:177](../../mobile/src/screens/ayah.tsx#L177) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:198](../../mobile/src/screens/ayah.tsx#L198) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:211](../../mobile/src/screens/ayah.tsx#L211) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:213](../../mobile/src/screens/ayah.tsx#L213) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:224](../../mobile/src/screens/ayah.tsx#L224) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:232](../../mobile/src/screens/ayah.tsx#L232) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:245](../../mobile/src/screens/ayah.tsx#L245) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:255](../../mobile/src/screens/ayah.tsx#L255) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:273](../../mobile/src/screens/ayah.tsx#L273) |
|  | (open) | [صفحة الموضع](place.md) | [screens/ayah.tsx:289](../../mobile/src/screens/ayah.tsx#L289) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:304](../../mobile/src/screens/ayah.tsx#L304) |
| `OathPart` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:316](../../mobile/src/screens/ayah.tsx#L316) |
| `ProphetPart` | افتح مشهد الآية في ‹› | [المشهد](scene.md) | [screens/ayah.tsx:341](../../mobile/src/screens/ayah.tsx#L341) |
|  | ‹› كاملة | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:342](../../mobile/src/screens/ayah.tsx#L342) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:359](../../mobile/src/screens/ayah.tsx#L359) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:359](../../mobile/src/screens/ayah.tsx#L359) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:375](../../mobile/src/screens/ayah.tsx#L375) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayah.tsx:389](../../mobile/src/screens/ayah.tsx#L389) |

## Sheets

- `MoreMenu`
- `NoteSheet`
- `TopicSheet`
