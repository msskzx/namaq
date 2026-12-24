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
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:84](../../mobile/src/screens/ayah.tsx#L84) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:91](../../mobile/src/screens/ayah.tsx#L91) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:119](../../mobile/src/screens/ayah.tsx#L119) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:121](../../mobile/src/screens/ayah.tsx#L121) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:127](../../mobile/src/screens/ayah.tsx#L127) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:128](../../mobile/src/screens/ayah.tsx#L128) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:171](../../mobile/src/screens/ayah.tsx#L171) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:192](../../mobile/src/screens/ayah.tsx#L192) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:205](../../mobile/src/screens/ayah.tsx#L205) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:207](../../mobile/src/screens/ayah.tsx#L207) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:218](../../mobile/src/screens/ayah.tsx#L218) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:226](../../mobile/src/screens/ayah.tsx#L226) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:239](../../mobile/src/screens/ayah.tsx#L239) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:249](../../mobile/src/screens/ayah.tsx#L249) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:267](../../mobile/src/screens/ayah.tsx#L267) |
|  | (open) | [صفحة الموضع](place.md) | [screens/ayah.tsx:285](../../mobile/src/screens/ayah.tsx#L285) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:300](../../mobile/src/screens/ayah.tsx#L300) |
| `OathPart` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:312](../../mobile/src/screens/ayah.tsx#L312) |
| `ProphetPart` | (go) | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:337](../../mobile/src/screens/ayah.tsx#L337) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:356](../../mobile/src/screens/ayah.tsx#L356) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:356](../../mobile/src/screens/ayah.tsx#L356) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:372](../../mobile/src/screens/ayah.tsx#L372) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayah.tsx:386](../../mobile/src/screens/ayah.tsx#L386) |

## Sheets

- `NoteSheet`
- `TopicSheet`
