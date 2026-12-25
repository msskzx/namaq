# صفحة الآية

`mobile/src/app/(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/ayah.tsx` · [the whole map](../feature-map.md)

```mermaid
flowchart RL
  me["صفحة الآية"]
  style me stroke-width:3px
  me -.-> sheet0{{"NoteSheet"}}
  me -.-> sheet1{{"TopicSheet"}}
```

## Ways in

- [آيات السورة](ayat-surah.md)
- [الآيات](ayat.md)
- [المصطلح](term.md)
- [مدونتي](library.md)
- [الرئيسية](home.md)
- [سؤال من البحث](quiz-found.md)
- [عادت إليك](quiz-missed.md)
- [العلم](quiz-science.md)
- [فواتح السور](openings.md)
- [المصحف عند آية](mushaf.md)
- [المصحف](read.md)
- [الغزوات والمعارك](atlas.md)
- [صفحة الموضع](place.md)
- [المشهد](scene.md)
- [آيات في الشخص](person-ayat.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:167](../../mobile/src/components/battles/BattleParts.tsx#L167) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:15](../../mobile/src/components/scenes/SceneLinkCard.tsx#L15) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:87](../../mobile/src/screens/ayah.tsx#L87) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:94](../../mobile/src/screens/ayah.tsx#L94) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:122](../../mobile/src/screens/ayah.tsx#L122) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:124](../../mobile/src/screens/ayah.tsx#L124) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:130](../../mobile/src/screens/ayah.tsx#L130) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:131](../../mobile/src/screens/ayah.tsx#L131) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:174](../../mobile/src/screens/ayah.tsx#L174) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:195](../../mobile/src/screens/ayah.tsx#L195) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:208](../../mobile/src/screens/ayah.tsx#L208) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:210](../../mobile/src/screens/ayah.tsx#L210) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:221](../../mobile/src/screens/ayah.tsx#L221) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:229](../../mobile/src/screens/ayah.tsx#L229) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:242](../../mobile/src/screens/ayah.tsx#L242) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:252](../../mobile/src/screens/ayah.tsx#L252) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:270](../../mobile/src/screens/ayah.tsx#L270) |
|  | (open) | [صفحة الموضع](place.md) | [screens/ayah.tsx:286](../../mobile/src/screens/ayah.tsx#L286) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:301](../../mobile/src/screens/ayah.tsx#L301) |
| `OathPart` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:313](../../mobile/src/screens/ayah.tsx#L313) |
| `ProphetPart` | افتح مشهد الآية في ‹› | [المشهد](scene.md) | [screens/ayah.tsx:338](../../mobile/src/screens/ayah.tsx#L338) |
|  | ‹› كاملة | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:339](../../mobile/src/screens/ayah.tsx#L339) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:356](../../mobile/src/screens/ayah.tsx#L356) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:356](../../mobile/src/screens/ayah.tsx#L356) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:372](../../mobile/src/screens/ayah.tsx#L372) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayah.tsx:386](../../mobile/src/screens/ayah.tsx#L386) |

## Sheets

- `NoteSheet`
- `TopicSheet`
