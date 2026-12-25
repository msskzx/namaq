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
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:89](../../mobile/src/screens/ayah.tsx#L89) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:96](../../mobile/src/screens/ayah.tsx#L96) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:125](../../mobile/src/screens/ayah.tsx#L125) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:127](../../mobile/src/screens/ayah.tsx#L127) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:133](../../mobile/src/screens/ayah.tsx#L133) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:134](../../mobile/src/screens/ayah.tsx#L134) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:176](../../mobile/src/screens/ayah.tsx#L176) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:197](../../mobile/src/screens/ayah.tsx#L197) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:210](../../mobile/src/screens/ayah.tsx#L210) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:212](../../mobile/src/screens/ayah.tsx#L212) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:223](../../mobile/src/screens/ayah.tsx#L223) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:231](../../mobile/src/screens/ayah.tsx#L231) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:244](../../mobile/src/screens/ayah.tsx#L244) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:254](../../mobile/src/screens/ayah.tsx#L254) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:272](../../mobile/src/screens/ayah.tsx#L272) |
|  | (open) | [صفحة الموضع](place.md) | [screens/ayah.tsx:288](../../mobile/src/screens/ayah.tsx#L288) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:303](../../mobile/src/screens/ayah.tsx#L303) |
| `OathPart` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:315](../../mobile/src/screens/ayah.tsx#L315) |
| `ProphetPart` | افتح مشهد الآية في ‹› | [المشهد](scene.md) | [screens/ayah.tsx:340](../../mobile/src/screens/ayah.tsx#L340) |
|  | ‹› كاملة | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:341](../../mobile/src/screens/ayah.tsx#L341) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:358](../../mobile/src/screens/ayah.tsx#L358) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:358](../../mobile/src/screens/ayah.tsx#L358) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:374](../../mobile/src/screens/ayah.tsx#L374) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayah.tsx:388](../../mobile/src/screens/ayah.tsx#L388) |

## Sheets

- `NoteSheet`
- `TopicSheet`
