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
- [المشهد](scene.md)
- [آيات في الشخص](person-ayat.md)
- [حديث الصحيح](hadith-sahih.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:165](../../mobile/src/components/battles/BattleParts.tsx#L165) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:14](../../mobile/src/components/scenes/SceneLinkCard.tsx#L14) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:82](../../mobile/src/screens/ayah.tsx#L82) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:89](../../mobile/src/screens/ayah.tsx#L89) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:117](../../mobile/src/screens/ayah.tsx#L117) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:119](../../mobile/src/screens/ayah.tsx#L119) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:125](../../mobile/src/screens/ayah.tsx#L125) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:126](../../mobile/src/screens/ayah.tsx#L126) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:169](../../mobile/src/screens/ayah.tsx#L169) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:190](../../mobile/src/screens/ayah.tsx#L190) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:203](../../mobile/src/screens/ayah.tsx#L203) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:205](../../mobile/src/screens/ayah.tsx#L205) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:216](../../mobile/src/screens/ayah.tsx#L216) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:224](../../mobile/src/screens/ayah.tsx#L224) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:237](../../mobile/src/screens/ayah.tsx#L237) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:247](../../mobile/src/screens/ayah.tsx#L247) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:265](../../mobile/src/screens/ayah.tsx#L265) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:285](../../mobile/src/screens/ayah.tsx#L285) |
| `OathPart` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:297](../../mobile/src/screens/ayah.tsx#L297) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:322](../../mobile/src/screens/ayah.tsx#L322) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:341](../../mobile/src/screens/ayah.tsx#L341) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:341](../../mobile/src/screens/ayah.tsx#L341) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:357](../../mobile/src/screens/ayah.tsx#L357) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayah.tsx:371](../../mobile/src/screens/ayah.tsx#L371) |

## Sheets

- `NoteSheet`
- `TopicSheet`
