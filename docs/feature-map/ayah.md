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
- [صفحة الموضع](place.md)

## What it opens

| Part of the screen | Label | Opens | Code |
| --- | --- | --- | --- |
| `People` | (onPress) | [الترجمة](person.md) | [components/battles/BattleParts.tsx:165](../../mobile/src/components/battles/BattleParts.tsx#L165) |
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:116](../../mobile/src/components/scenes/RahmanPage.tsx#L116) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:15](../../mobile/src/components/scenes/SceneLinkCard.tsx#L15) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:83](../../mobile/src/screens/ayah.tsx#L83) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:90](../../mobile/src/screens/ayah.tsx#L90) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:118](../../mobile/src/screens/ayah.tsx#L118) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:120](../../mobile/src/screens/ayah.tsx#L120) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:126](../../mobile/src/screens/ayah.tsx#L126) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:127](../../mobile/src/screens/ayah.tsx#L127) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:170](../../mobile/src/screens/ayah.tsx#L170) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:191](../../mobile/src/screens/ayah.tsx#L191) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:204](../../mobile/src/screens/ayah.tsx#L204) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:206](../../mobile/src/screens/ayah.tsx#L206) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:217](../../mobile/src/screens/ayah.tsx#L217) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:225](../../mobile/src/screens/ayah.tsx#L225) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:238](../../mobile/src/screens/ayah.tsx#L238) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:248](../../mobile/src/screens/ayah.tsx#L248) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:266](../../mobile/src/screens/ayah.tsx#L266) |
|  | (open) | [صفحة الموضع](place.md) | [screens/ayah.tsx:284](../../mobile/src/screens/ayah.tsx#L284) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:299](../../mobile/src/screens/ayah.tsx#L299) |
| `OathPart` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:311](../../mobile/src/screens/ayah.tsx#L311) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:336](../../mobile/src/screens/ayah.tsx#L336) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:355](../../mobile/src/screens/ayah.tsx#L355) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:355](../../mobile/src/screens/ayah.tsx#L355) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:371](../../mobile/src/screens/ayah.tsx#L371) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayah.tsx:385](../../mobile/src/screens/ayah.tsx#L385) |

## Sheets

- `NoteSheet`
- `TopicSheet`
