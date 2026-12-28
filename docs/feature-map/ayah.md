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
| `AyahScreen` | (back) | [الرئيسية](home.md) | [screens/ayah.tsx:91](../../mobile/src/screens/ayah.tsx#L91) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:98](../../mobile/src/screens/ayah.tsx#L98) |
| `AyahPage` | افتح ‹› في المصحف | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:127](../../mobile/src/screens/ayah.tsx#L127) |
|  | سمّع من هذه الآية | [المصحف](read.md) | [screens/ayah.tsx:129](../../mobile/src/screens/ayah.tsx#L129) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:135](../../mobile/src/screens/ayah.tsx#L135) |
|  | (onPress) | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:136](../../mobile/src/screens/ayah.tsx#L136) |
| `TreesPart` | افتح متشابهات الآية | [متشابهات القرآن](branches.md) | [screens/ayah.tsx:179](../../mobile/src/screens/ayah.tsx#L179) |
| `SectionPart` | التفسير في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:200](../../mobile/src/screens/ayah.tsx#L200) |
|  | القراءات في صفحتها | [القراءات](qiraat.md) | [screens/ayah.tsx:213](../../mobile/src/screens/ayah.tsx#L213) |
|  | (onOpen) | [القراءات](qiraat.md) | [screens/ayah.tsx:215](../../mobile/src/screens/ayah.tsx#L215) |
|  | كل مقارنات ‹›، ‹› | [مقارنة السور](compare.md) | [screens/ayah.tsx:226](../../mobile/src/screens/ayah.tsx#L226) |
|  | افتح «‹›» في فواتح السور | [فواتح السور](openings.md) | [screens/ayah.tsx:234](../../mobile/src/screens/ayah.tsx#L234) |
|  | افتح ‹› | [القصة](story.md) | [screens/ayah.tsx:247](../../mobile/src/screens/ayah.tsx#L247) |
|  | (onPress) | [حديث الصحيح](hadith-sahih.md) | [screens/ayah.tsx:257](../../mobile/src/screens/ayah.tsx#L257) |
|  | افتح ‹› | [الترجمة](person.md) | [screens/ayah.tsx:275](../../mobile/src/screens/ayah.tsx#L275) |
|  | (open) | [صفحة الموضع](place.md) | [screens/ayah.tsx:291](../../mobile/src/screens/ayah.tsx#L291) |
|  | ‹›:‹› | [المصحف عند آية](mushaf.md) | [screens/ayah.tsx:306](../../mobile/src/screens/ayah.tsx#L306) |
| `OathPart` | افتح ‹› في الأقسام | [الأقسام](oaths.md) | [screens/ayah.tsx:318](../../mobile/src/screens/ayah.tsx#L318) |
| `ProphetPart` | افتح مشهد الآية في ‹› | [المشهد](scene.md) | [screens/ayah.tsx:343](../../mobile/src/screens/ayah.tsx#L343) |
|  | ‹› كاملة | [قصة النبي](prophets-slug.md) | [screens/ayah.tsx:344](../../mobile/src/screens/ayah.tsx#L344) |
| `BalaghaPart` | الكشاف في الكتاب | [المصطلح](term.md) | [screens/ayah.tsx:361](../../mobile/src/screens/ayah.tsx#L361) |
|  | الكشاف في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:361](../../mobile/src/screens/ayah.tsx#L361) |
| `IrabPart` | العكبري في الكتاب | [الكتاب](book.md) | [screens/ayah.tsx:377](../../mobile/src/screens/ayah.tsx#L377) |
| `WordsPart` | (open) | [الكلمة](word.md) | [screens/ayah.tsx:391](../../mobile/src/screens/ayah.tsx#L391) |

## Sheets

- `MoreMenu`
- `NoteSheet`
- `TopicSheet`
