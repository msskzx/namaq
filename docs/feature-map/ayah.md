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
| `Hadith` | افتح الحديث كاملًا: ‹› | [حديث الصحيح](hadith-sahih.md) | [components/scenes/RahmanPage.tsx:117](../../mobile/src/components/scenes/RahmanPage.tsx#L117) |
| `SceneLinkCard` | افتح مشهد ‹› | [المشهد](scene.md) | [components/scenes/SceneLinkCard.tsx:15](../../mobile/src/components/scenes/SceneLinkCard.tsx#L15) |
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:86](../../mobile/src/screens/ayah.tsx#L86) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:93](../../mobile/src/screens/ayah.tsx#L93) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:121](../../mobile/src/screens/ayah.tsx#L121) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:123](../../mobile/src/screens/ayah.tsx#L123) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:129](../../mobile/src/screens/ayah.tsx#L129) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:130](../../mobile/src/screens/ayah.tsx#L130) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:173](../../mobile/src/screens/ayah.tsx#L173) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:194](../../mobile/src/screens/ayah.tsx#L194) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:207](../../mobile/src/screens/ayah.tsx#L207) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:209](../../mobile/src/screens/ayah.tsx#L209) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:220](../../mobile/src/screens/ayah.tsx#L220) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:228](../../mobile/src/screens/ayah.tsx#L228) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:241](../../mobile/src/screens/ayah.tsx#L241) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:251](../../mobile/src/screens/ayah.tsx#L251) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:269](../../mobile/src/screens/ayah.tsx#L269) |
|  | (open) | [صفحة الموضع](place.md) | [screens/ayah.tsx:287](../../mobile/src/screens/ayah.tsx#L287) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:302](../../mobile/src/screens/ayah.tsx#L302) |
| `OathPart` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:314](../../mobile/src/screens/ayah.tsx#L314) |
| `ProphetPart` | افتح مشهد الآية في ‹› | [المشهد](scene.md) | [screens/ayah.tsx:339](../../mobile/src/screens/ayah.tsx#L339) |
|  | ‹› كاملة | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:340](../../mobile/src/screens/ayah.tsx#L340) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:357](../../mobile/src/screens/ayah.tsx#L357) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:357](../../mobile/src/screens/ayah.tsx#L357) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:373](../../mobile/src/screens/ayah.tsx#L373) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayah.tsx:387](../../mobile/src/screens/ayah.tsx#L387) |

## Sheets

- `NoteSheet`
- `TopicSheet`
